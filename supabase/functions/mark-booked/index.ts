// Stop the email sequence when a person books a call.
// The booking page is on Replace Your University, so this does not fire by
// itself. Call it when you know they booked:
//
//   curl -X POST "$SUPABASE_URL/functions/v1/mark-booked" \
//     -H "content-type: application/json" \
//     -H "x-mfm-secret: $MARK_BOOKED_SECRET" \
//     -d '{"email":"person@example.com"}'
//
// That sets booked_at and adds the tag discovery-booked. Later drip runs skip them.
// Deploy: supabase functions deploy mark-booked --no-verify-jwt
import { clean, cors, db, EMAIL_RE, json } from "../_shared/http.ts";
import { cfg } from "../_shared/config.ts";

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);

  const secret = await cfg("MARK_BOOKED_SECRET");
  const given = req.headers.get("x-mfm-secret") || "";
  if (!secret || given !== secret) return json({ ok: false, error: "Unauthorized." }, 401, origin);

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Missing email." }, 400, origin);
  }
  const email = clean(body.email, 200).toLowerCase();
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: "Enter a valid email." }, 400, origin);

  const client = db();
  const { data: lead } = await client.from("leads").select("id, tags").eq("email", email).maybeSingle();
  if (!lead) return json({ ok: false, error: "No lead with that email." }, 404, origin);

  const tags = Array.from(new Set([...(lead.tags ?? []), "discovery-booked"]));
  const { error } = await client.from("leads").update({
    booked_at: new Date().toISOString(),
    tags,
    updated_at: new Date().toISOString(),
  }).eq("id", lead.id);
  if (error) return json({ ok: false, error: "Could not update the lead." }, 500, origin);
  return json({ ok: true }, 200, origin);
});
