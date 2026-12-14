// Form intake for the free class, the book reader popup, and the calculator gate.
// Deploy: supabase functions deploy lead --no-verify-jwt
import { addBrevoContact } from "../_shared/brevo.ts";
import { clean, cors, db, EMAIL_RE, hashIp, json } from "../_shared/http.ts";
import { sendSequenceEmail } from "../_shared/sequence.ts";

const TAGS: Record<string, string[]> = {
  "class-optin": ["mfm free book optin", "mfm free class optin"],
  "book-reader": ["mfm book reader", "mfm free class optin"],
  "calculator": ["mfm-calculator"],
};

const REDIRECT: Record<string, string> = {
  "class-optin": "/class-ready",
  "book-reader": "/class-ready",
  "calculator": "/calculator?ready=1",
};

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Please complete the form." }, 400, origin);
  }

  // Honeypot. Pretend it worked so a bot does not retry.
  if (clean(body.website)) {
    return json({ ok: true, redirect: REDIRECT["class-optin"] }, 200, origin);
  }

  const form = clean(body.form, 40);
  if (!TAGS[form]) return json({ ok: false, error: "Unknown form." }, 400, origin);

  const first = clean(body.first_name, 80);
  const last = clean(body.last_name, 80);
  const email = clean(body.email, 200).toLowerCase();
  const phone = clean(body.phone, 40);
  const consent = body.consent === true;
  const page = clean(body.page, 500);
  const utm = body.utm && typeof body.utm === "object" ? body.utm : {};

  if (!first) return json({ ok: false, error: "Please enter your first name." }, 400, origin);
  if ((form === "class-optin" || form === "book-reader") && !last) {
    return json({ ok: false, error: "Please enter your last name." }, 400, origin);
  }
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: "Please enter a valid email." }, 400, origin);
  if ((form === "class-optin" || form === "book-reader") && !consent) {
    return json({ ok: false, error: "Please check the box to agree to emails." }, 400, origin);
  }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const ipHash = await hashIp(ip);
  const client = db();

  await client.from("lead_attempts").insert({ ip_hash: ipHash });
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await client.from("lead_attempts").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  if ((count ?? 0) > 8) return json({ ok: false, error: "Please wait a few minutes and try again." }, 429, origin);

  const { data: existing } = await client.from("leads").select("*").eq("email", email).maybeSingle();
  const tags = Array.from(new Set([...(existing?.tags ?? []), ...TAGS[form]]));
  const now = new Date().toISOString();
  let sequenceKey = existing?.sequence_key ?? null;
  let sequenceStage = existing?.sequence_stage ?? 0;
  let sequenceStarted = existing?.sequence_started_at ?? null;
  const startsSequence = form === "class-optin" || form === "book-reader";
  if (startsSequence && !sequenceKey) {
    sequenceKey = form === "class-optin" ? "1A" : "1B";
    sequenceStage = 0;
    sequenceStarted = now;
  }

  const record = {
    email,
    first_name: first || existing?.first_name || null,
    last_name: last || existing?.last_name || null,
    phone: phone || existing?.phone || null,
    consent: consent || existing?.consent || false,
    source: existing?.source || form,
    page: page || existing?.page || null,
    utm,
    tags,
    sequence_key: sequenceKey,
    sequence_stage: sequenceStage,
    sequence_started_at: sequenceStarted,
    ip_hash: ipHash,
    updated_at: now,
  };

  let lead = existing;
  if (existing) {
    const { data, error } = await client.from("leads").update(record).eq("id", existing.id).select("*").single();
    if (error) {
      console.error("lead update failed");
      return json({ ok: false, error: "Something went wrong. Please try again." }, 500, origin);
    }
    lead = data;
  } else {
    const { data, error } = await client.from("leads").insert(record).select("*").single();
    if (error) {
      console.error("lead insert failed");
      return json({ ok: false, error: "Something went wrong. Please try again." }, 500, origin);
    }
    lead = data;
  }

  await addBrevoContact(email, first, last, tags);

  if (lead?.sequence_key && lead.sequence_stage === 0 && startsSequence) {
    await sendSequenceEmail(client, lead, lead.sequence_key);
  }

  return json({ ok: true, redirect: REDIRECT[form] }, 200, origin);
});
