// Records one visit from a tracked ad link (for example /tampa -> /?ad=cl-tampa)
// into public.ad_visits. Called by assets/ad-tracking.js on join.mortgagefreemovement.com.
// Writes with the service role; the table is private (RLS on, no public policies).
// Deploy: supabase functions deploy track-visit --no-verify-jwt
import { cors, db, json } from "../_shared/http.ts";

const AD_RE = /^[a-z0-9_-]{1,80}$/;
const BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|curl|wget|python-requests|monitor|uptime/i;

function tag(value: unknown): string {
  if (typeof value !== "string") return "";
  const v = value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 80);
  return AD_RE.test(v) ? v : "";
}
function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim().slice(0, max);
  return v || null;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);

  let body: Record<string, unknown> = {};
  try {
    const raw = await req.text();
    body = raw ? JSON.parse(raw) : {};
  } catch {
    return json({ ok: true, ignored: "bad body" }, 200, origin);
  }

  const ad = tag(body.ad);
  if (!ad) return json({ ok: true, ignored: "no ad" }, 200, origin);
  if (BOT_RE.test(req.headers.get("user-agent") || "")) return json({ ok: true, ignored: "bot" }, 200, origin);

  const visitor = text(body.visitor_id, 100);
  const { error } = await db().from("ad_visits").insert({
    ad,
    utm_source: tag(body.utm_source) || null,
    utm_campaign: tag(body.utm_campaign) || null,
    path: text(body.path, 300),
    referrer: text(body.referrer, 300),
    visitor_id: visitor && /^[a-zA-Z0-9_-]{1,100}$/.test(visitor) ? visitor : null,
  });
  if (error) {
    console.error("ad visit insert failed", error.code ?? "");
    return json({ ok: false }, 500, origin);
  }
  return json({ ok: true }, 200, origin);
});
