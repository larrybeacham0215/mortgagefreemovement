// Server-validated video completion tracking (anti-skip, refund proof).
// Heartbeats credit only contiguous position advance consistent with
// real elapsed time between heartbeats (max 1.6x + 3s slack).
//
// Lesson videos (lesson-*) are per-member: the member is derived from the
// signed-in user's access token, never from a client-supplied email or
// visitor id, so nobody can write or read another member's progress and a
// fresh member always starts at 0%. "status" is read-only — it never
// creates or credits a row. Sales videos (step-one/step-two) keep the
// anonymous visitor-id flow.
import { clean, cors, db, json, UA } from "../_shared/http.ts";
// True lesson durations (seconds), probed from the hosted files. The
// client-supplied duration is ignored for these so percent/completion
// cannot be inflated by claiming a shorter video.
const LESSON_DURATIONS: Record<string, number> = {"step-one": 578.4, "step-two": 1647.2, "lesson-0-2": 280.6, "lesson-0-3": 54.0, "lesson-0-4": 70.7, "lesson-0-5": 50.8, "lesson-0-6": 58.0, "lesson-0-7": 64.3, "lesson-0-8": 106.8, "lesson-1-1": 106.6, "lesson-1-2": 56.0, "lesson-1-3": 67.4, "lesson-1-4": 58.0, "lesson-1-5": 45.2, "lesson-2-1": 106.6, "lesson-2-2": 47.8, "lesson-2-3": 46.8, "lesson-2-4": 43.6, "lesson-3-1": 60.7, "lesson-3-ryu": 115.8, "lesson-3-10": 91.3, "lesson-3-13": 93.2, "lesson-3-14": 128.8, "lesson-3-2": 90.5, "lesson-3-muse-intro": 187.0, "lesson-3-3": 130.3, "lesson-3-4": 121.6, "lesson-3-5": 285.8, "lesson-3-email": 166.0, "lesson-3-7": 96.8, "lesson-3-8": 89.7, "lesson-3-9": 70.2, "lesson-4-1": 141.2, "lesson-4-2": 203.9, "lesson-4-3": 108.3, "lesson-4-4": 193.8, "lesson-4-5": 67.7, "lesson-4-6": 59.2, "lesson-4-7": 119.3, "lesson-4-8": 99.3, "lesson-5-1": 102.9, "lesson-5-2": 75.3, "lesson-5-3": 61.0, "lesson-5-4": 76.7, "lesson-5-5": 62.8, "lesson-5-6": 56.7, "lesson-6-1": 97.8, "lesson-6-2": 51.5, "lesson-6-3": 75.0, "lesson-6-4": 67.6, "lesson-6-5": 62.2, "lesson-6-6": 61.2, "lesson-7-1": 105.6, "lesson-7-2": 72.4, "lesson-7-3": 69.0, "lesson-7-4": 71.1, "lesson-7-5": 71.2, "lesson-7-6": 70.5, "lesson-7-7": 70.4, "lesson-7-8": 64.1, "lesson-7-9": 67.5, "lesson-7-10": 66.2, "lesson-8-1": 95.5, "lesson-8-2": 48.0, "lesson-8-3": 53.5, "lesson-8-4": 54.7, "lesson-8-5": 55.3, "lesson-9-1": 96.2, "lesson-9-2": 64.2, "lesson-9-3": 42.8, "lesson-9-4": 41.2, "lesson-9-5": 46.4, "lesson-orientation-agency": 410.2, "lesson-orientation-ryu": 337.1, "lesson-orientation-welcome": 280.8};
Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false }, 405, origin);
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return json({ ok: false }, 400, origin); }
  const videoId = clean(b.video_id || b.video, 60);
  const action = clean(b.action, 20) || "heartbeat";
  if (!/^(step-one|step-two|lesson-[a-z0-9-]+)$/.test(videoId)) return json({ ok: false }, 400, origin);

  let visitor = clean(b.visitor_id, 100);
  let email = clean(b.email, 200).toLowerCase();
  if (videoId.startsWith("lesson-")) {
    // Derive the member from their session token; ignore any identity the
    // client claims. The anon/publishable key is not a user token and the
    // /auth/v1/user lookup rejects it.
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return json({ ok: false, error: "Please sign in." }, 401, origin);
    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const userRes = await fetch(url + "/auth/v1/user", {
      headers: { apikey: anon, Authorization: "Bearer " + token, "User-Agent": UA },
    });
    if (!userRes.ok) return json({ ok: false, error: "Please sign in." }, 401, origin);
    const user = await userRes.json().catch(() => ({}));
    email = String(user.email || "").toLowerCase();
    if (!email) return json({ ok: false, error: "Please sign in." }, 401, origin);
    visitor = email;
  }
  if (!visitor) return json({ ok: false }, 400, origin);

  const duration = Math.max(0, Number(b.duration || b.duration_seconds) || 0);
  const position = Math.max(0, Number(b.position) || 0);
  const client = db();
  const { data: row } = await client.from("video_progress").select("*")
    .eq("visitor_id", visitor).eq("video_id", videoId).maybeSingle();
  const dur = LESSON_DURATIONS[videoId] || duration || Number(row?.duration_seconds) || 0;

  if (action === "status") {
    // Read-only: report exactly what this member has actually watched.
    const maxContig = Number(row?.max_contiguous_seconds) || 0;
    const watchedSecs = Math.max(Number(row?.watched_seconds) || 0, maxContig);
    const percent = dur ? Math.min(100, Math.floor(watchedSecs / dur * 100)) : 0;
    return json({
      ok: true, percent, max_contiguous_seconds: maxContig,
      completed: percent >= 95, watched_seconds: Number(row?.watched_seconds) || 0,
    }, 200, origin);
  }

  const now = new Date();
  // Watched-segment union: seeking is free for review, but only actual
  // playback segments earn credit. A seek sends "baseline" (new position,
  // no credit), so jumped-over time can never count. Completion requires
  // >=95% of the video genuinely watched across segments.
  type Seg = [number, number];
  let segments: Seg[] = Array.isArray(row?.segments)
    ? (row.segments as unknown[]).filter((x): x is Seg => Array.isArray(x) && x.length === 2)
        .map((x) => [Math.max(0, Number(x[0]) || 0), Math.max(0, Number(x[1]) || 0)] as Seg)
        .filter((x) => x[1] > x[0])
    : [];
  const legacyContig = Number(row?.max_contiguous_seconds) || 0;
  if (!segments.length && legacyContig > 0) segments = [[0, legacyContig]];
  let seekBlocked = Number(row?.seek_blocked_count) || 0;
  if (action === "heartbeat" && row?.last_heartbeat_at) {
    const elapsed = (now.getTime() - new Date(row.last_heartbeat_at).getTime()) / 1000;
    const lastPos = Number(row.last_position) || 0;
    const advance = position - lastPos;
    if (advance > 0 && advance <= elapsed * 1.6 + 3) {
      segments.push([lastPos, dur ? Math.min(position, dur) : position]);
    } else if (advance > elapsed * 1.6 + 3) {
      seekBlocked += 1; // jumped without a baseline: no credit for the gap
    }
  }
  // Merge overlaps; watched = union length; maxContig = covered from 0.
  segments.sort((a, b) => a[0] - b[0]);
  const merged: Seg[] = [];
  for (const seg of segments) {
    const last = merged[merged.length - 1];
    if (last && seg[0] <= last[1] + 0.5) last[1] = Math.max(last[1], seg[1]);
    else merged.push([seg[0], seg[1]]);
  }
  let watched = merged.reduce((sum, x) => sum + (x[1] - x[0]), 0);
  let maxContig = merged.length && merged[0][0] <= 1 ? merged[0][1] : 0;
  if (dur) { watched = Math.min(watched, dur); maxContig = Math.min(maxContig, dur); }
  const percent = dur ? Math.min(100, Math.floor(watched / dur * 100)) : 0;
  const completed = percent >= 95;
  const payload: Record<string, unknown> = {
    visitor_id: visitor, video_id: videoId,
    duration_seconds: dur || null, watched_seconds: watched,
    max_contiguous_seconds: maxContig, percent, completed,
    segments: merged,
    last_position: dur ? Math.min(position, dur) : position,
    last_heartbeat_at: now.toISOString(),
    seek_blocked_count: seekBlocked, updated_at: now.toISOString(),
  };
  if (email) payload.email = email;
  const { error } = await client.from("video_progress").upsert(payload, { onConflict: "visitor_id,video_id" });
  if (error) { console.error(error); return json({ ok: false }, 500, origin); }
  return json({ ok: true, percent, max_contiguous_seconds: maxContig, completed, watched_seconds: watched }, 200, origin);
});
