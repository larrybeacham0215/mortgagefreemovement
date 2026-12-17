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
const LESSON_DURATIONS: Record<string, number> = {"lesson-orientation-ryu": 385.8, "lesson-0-1": 92.3, "lesson-0-2": 298.8, "lesson-0-3": 47.7, "lesson-0-4": 72.6, "lesson-0-5": 52.3, "lesson-0-6": 62.2, "lesson-0-7": 109.3, "lesson-0-8": 83.2, "lesson-1-1": 41.2, "lesson-1-2": 35.2, "lesson-1-3": 40.8, "lesson-1-4": 46.0, "lesson-1-5": 39.5, "lesson-2-1": 31.9, "lesson-2-2": 31.5, "lesson-2-3": 32.4, "lesson-2-4": 32.9, "lesson-3-1": 68.2, "lesson-3-10": 104.5, "lesson-3-11": 86.1, "lesson-3-12": 104.6, "lesson-3-13": 98.6, "lesson-3-14": 104.7, "lesson-3-15": 44.3, "lesson-3-16": 44.2, "lesson-3-17": 50.4, "lesson-3-2": 79.1, "lesson-3-3": 120.5, "lesson-3-4": 103.2, "lesson-3-5": 99.4, "lesson-3-6": 107.3, "lesson-3-7": 68.7, "lesson-3-8": 95.1, "lesson-3-9": 73.6, "lesson-4-1": 35.2, "lesson-4-2": 32.8, "lesson-4-3": 35.6, "lesson-4-4": 31.7, "lesson-4-5": 34.4, "lesson-4-6": 43.8, "lesson-4-7": 81.0, "lesson-4-8": 79.1, "lesson-5-1": 33.9, "lesson-5-2": 37.9, "lesson-5-3": 32.4, "lesson-5-4": 38.9, "lesson-5-5": 40.1, "lesson-5-6": 43.7, "lesson-6-1": 47.7, "lesson-6-2": 51.7, "lesson-6-3": 36.7, "lesson-6-4": 46.6, "lesson-6-5": 32.5, "lesson-6-6": 37.6, "lesson-7-1": 33.9, "lesson-7-2": 39.8, "lesson-7-3": 36.1, "lesson-7-4": 54.7, "lesson-7-5": 41.5, "lesson-7-6": 50.8, "lesson-7-7": 45.4, "lesson-7-8": 22.6, "lesson-8-1": 57.4, "lesson-8-2": 50.3, "lesson-8-3": 46.0, "lesson-8-4": 42.3, "lesson-8-5": 51.6, "lesson-9-1": 53.7, "lesson-9-2": 35.7, "lesson-9-3": 45.5, "lesson-9-4": 40.8, "lesson-9-5": 30.9};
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
    const percent = dur ? Math.min(100, Math.floor(maxContig / dur * 100)) : 0;
    return json({
      ok: true, percent, max_contiguous_seconds: maxContig,
      completed: percent >= 95, watched_seconds: Number(row?.watched_seconds) || 0,
    }, 200, origin);
  }

  const now = new Date();
  let maxContig = Number(row?.max_contiguous_seconds) || 0;
  let watched = Number(row?.watched_seconds) || 0;
  let seekBlocked = Number(row?.seek_blocked_count) || 0;
  if (action === "heartbeat" && row?.last_heartbeat_at) {
    const elapsed = (now.getTime() - new Date(row.last_heartbeat_at).getTime()) / 1000;
    const lastPos = Number(row.last_position) || 0;
    const advance = position - lastPos;
    // Credit only plausible contiguous advance from last credited position.
    if (advance > 0 && advance <= elapsed * 1.6 + 3 && lastPos <= maxContig + 6) {
      let creditedTo = Math.min(position, maxContig + advance + 1);
      if (dur) creditedTo = Math.min(creditedTo, dur);
      if (creditedTo > maxContig) { watched += creditedTo - maxContig; maxContig = creditedTo; }
    } else if (advance > elapsed * 1.6 + 3) {
      seekBlocked += 1;
    }
  }
  if (dur) { maxContig = Math.min(maxContig, dur); watched = Math.min(watched, dur); }
  const percent = dur ? Math.min(100, Math.floor(maxContig / dur * 100)) : 0;
  const completed = percent >= 95;
  const payload: Record<string, unknown> = {
    visitor_id: visitor, video_id: videoId,
    duration_seconds: dur || null, watched_seconds: watched,
    max_contiguous_seconds: maxContig, percent, completed,
    last_position: Math.min(position, maxContig + 6),
    last_heartbeat_at: now.toISOString(),
    seek_blocked_count: seekBlocked, updated_at: now.toISOString(),
  };
  if (email) payload.email = email;
  const { error } = await client.from("video_progress").upsert(payload, { onConflict: "visitor_id,video_id" });
  if (error) { console.error(error); return json({ ok: false }, 500, origin); }
  return json({ ok: true, percent, max_contiguous_seconds: maxContig, completed, watched_seconds: watched }, 200, origin);
});
