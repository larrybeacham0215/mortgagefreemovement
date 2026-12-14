// Deploy: supabase functions deploy unsubscribe --no-verify-jwt
import { clean, cors, db, json } from "../_shared/http.ts";

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Missing token." }, 400, origin);
  }
  const token = clean(body.token, 80);
  if (!/^[0-9a-f-]{36}$/i.test(token)) return json({ ok: false, error: "Missing token." }, 400, origin);

  const client = db();
  const { data, error } = await client.from("leads").update({
    unsubscribed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("unsubscribe_token", token).select("id");
  if (error || !data || data.length === 0) return json({ ok: false, error: "Not found." }, 404, origin);
  return json({ ok: true }, 200, origin);
});
