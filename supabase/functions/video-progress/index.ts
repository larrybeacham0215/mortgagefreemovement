// Video completion tracker — server-verified heartbeats.
// Credit is only given for position advance consistent with wall-clock time
// since the previous heartbeat, so seeking/skipping to the end earns nothing.
// Segments are merged server-side; percent = unique watched / duration.
// Completed at >=95% unique watched AND max contiguous >=90% of duration.
import { clean, cors, db, EMAIL_RE, json } from "../_shared/http.ts";

const VIDEOS = new Set(["step-one", "step-two"]);
type Seg = [number, number];

function merge(segs: Seg[]): Seg[] {
  const sorted = segs.filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0]);
  const out: Seg[] = [];
  for (const [a, b] of sorted) {
    const last = out[out.length - 1];
    if (last && a <= last[1] + 2) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}
function stats(segs: Seg[], duration: number) {
  const merged = merge(segs);
  const watched = merged.reduce((t, [a, b]) => t + (b - a), 0);
  const contiguous = merged.length && merged[0][0] <= 5 ? merged[0][1] : 0;
  const percent = duration > 0 ? Math.min(100, Math.round((watched / duration) * 1000) / 10) : 0;
  const completed = duration > 0 && percent >= 95 && contiguous >= duration * 0.9;
  return { merged, watched, contiguous, percent, completed };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: "Bad request." }, 400, origin); }
  const visitor = clean(body.visitor_id, 80);
  const videoId = clean(body.video_id, 40);
  const action = clean(body.action, 20) || "heartbeat";
  const duration = Math.max(0, Math.min(7200, Number(body.duration) || 0));
  const position = Math.max(0, Math.min(7200, Number(body.position) || 0));
  const email = clean(body.email, 200).toLowerCase();
  if (!visitor || !VIDEOS.has(videoId)) return json({ ok: false, error: "visitor_id and valid video_id required." }, 400, origin);

  const client = db();
  const { data: row } = await client.from("video_progress").select("*")
    .eq("visitor_id", visitor).eq("video_id", videoId).maybeSingle();
  const now = new Date();
  let segs: Seg[] = Array.isArray(row?.segments) ? row.segments : [];
  const dur = duration || Number(row?.duration_seconds) || 0;
  let seekBlocked = Number(row?.seek_blocked_count) || 0;

  if (action === "heartbeat" && row?.last_heartbeat_at) {
    const elapsed = (now.getTime() - new Date(row.last_heartbeat_at).getTime()) / 1000;
    const prev = Number(row.last_position) || 0;
    const delta = position - prev;
    // Credit only plausible playback: forward, no faster than ~1.6x wall clock
    // (allows 1.5x playback + jitter), heartbeat gaps capped at 30s.
    if (delta > 0 && elapsed > 0 && elapsed <= 30 && delta <= elapsed * 1.6 + 1.5) {
      segs = [...segs, [prev, position]];
    } else if (delta > 10) {
      seekBlocked += 1; // jump forward: no credit, recorded as blocked/gamed attempt
    }
  }
  const st = stats(segs, dur);
  const rec: Record<string, unknown> = {
    visitor_id: visitor, video_id: videoId,
    duration_seconds: dur, watched_seconds: Math.round(st.watched * 10) / 10,
    max_contiguous_seconds: Math.round(st.contiguous * 10) / 10,
    percent: st.percent, completed: st.completed, segments: st.merged,
    last_position: action === "status" ? (Number(row?.last_position) || 0) : position,
    last_heartbeat_at: action === "status" ? row?.last_heartbeat_at ?? null : now.toISOString(),
    seek_blocked_count: seekBlocked, updated_at: now.toISOString(),
  };
  if (email && EMAIL_RE.test(email)) rec.email = email;
  // Link conversation/email from chat by same visitor_id when available.
  const { data: conv } = await client.from("chat_conversations").select("id,email")
    .eq("visitor_id", visitor).maybeSingle();
  if (conv?.id) rec.conversation_id = conv.id;
  if (!rec.email && conv?.email) rec.email = conv.email;

  const { data: saved, error } = await client.from("video_progress")
    .upsert(rec, { onConflict: "visitor_id,video_id" }).select("*").single();
  if (error) return json({ ok: false, error: "Progress unavailable." }, 500, origin);
  return json({ ok: true, video_id: videoId, percent: saved.percent,
    watched_seconds: saved.watched_seconds, duration_seconds: saved.duration_seconds,
    max_contiguous_seconds: saved.max_contiguous_seconds, completed: saved.completed,
    seek_blocked_count: saved.seek_blocked_count }, 200, origin);
});
