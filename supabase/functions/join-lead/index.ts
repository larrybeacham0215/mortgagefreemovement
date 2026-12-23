// Form intake for join.mortgagefreemovement.com (Remote MPS prospect funnel).
// Mirrors the calculator `lead` function pattern: rate limit, upsert into
// public.leads, add Brevo contact to the Mortgage Free Movement Leads list.
// Deploy: supabase functions deploy join-lead --no-verify-jwt
import { addBrevoContact, sendEmail } from "../_shared/brevo.ts";
import { clean, cors, db, EMAIL_RE, esc, hashIp, json, POSTAL_ADDRESS } from "../_shared/http.ts";

const TAGS = ["mfm-join", "remote-mps-prospect"];
const BREVO_LIST_ID = 6; // "Mortgage Free Movement Leads"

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
  if (clean(body.website) || clean(body.company_website)) {
    return json({ ok: true }, 200, origin);
  }

  const first = clean(body.first_name, 80);
  const last = clean(body.last_name, 80);
  const email = clean(body.email, 200).toLowerCase();
  const phone = clean(body.phone, 40);
  const consent = body.consent === true;
  const page = clean(body.page, 500) || "https://join.mortgagefreemovement.com/";
  const utm = body.utm && typeof body.utm === "object" ? body.utm : {};

  if (!first) return json({ ok: false, error: "Please enter your first name." }, 400, origin);
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: "Please enter a valid email." }, 400, origin);
  if (!consent) return json({ ok: false, error: "Please tick the consent box so we can email you." }, 400, origin);

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const ipHash = await hashIp(ip);
  const client = db();

  await client.from("lead_attempts").insert({ ip_hash: ipHash });
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await client.from("lead_attempts").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  if ((count ?? 0) > 8) return json({ ok: false, error: "Please wait a few minutes and try again." }, 429, origin);

  const { data: existing } = await client.from("leads").select("*").eq("email", email).maybeSingle();
  const tags = Array.from(new Set([...(existing?.tags ?? []), ...TAGS]));
  const now = new Date().toISOString();

  const record = {
    email,
    first_name: first || existing?.first_name || null,
    last_name: last || existing?.last_name || null,
    phone: phone || existing?.phone || null,
    consent: consent || existing?.consent || false,
    source: existing?.source || "join",
    page,
    utm,
    tags,
    sequence_key: existing?.sequence_key ?? null,
    sequence_stage: existing?.sequence_stage ?? 0,
    sequence_started_at: existing?.sequence_started_at ?? null,
    ip_hash: ipHash,
    updated_at: now,
  };

  if (existing) {
    const { error } = await client.from("leads").update(record).eq("id", existing.id);
    if (error) {
      console.error("join lead update failed");
      return json({ ok: false, error: "Something went wrong. Please try again." }, 500, origin);
    }
  } else {
    const { error } = await client.from("leads").insert(record);
    if (error) {
      console.error("join lead insert failed");
      return json({ ok: false, error: "Something went wrong. Please try again." }, 500, origin);
    }
  }

  // Brevo key lives in private app_config (same pattern as the drip function),
  // not in function env secrets.
  const { data: cfgRows } = await client.from("app_config").select("key, value").eq("key", "BREVO_API_KEY").maybeSingle();
  const brevoKey = (cfgRows?.value || "").trim() || undefined;
  if (!brevoKey) console.error("BREVO_API_KEY missing from app_config");
  await addBrevoContact(email, first, last, tags, BREVO_LIST_ID, brevoKey);

  if (!existing) {
    const html = `<p>Hi ${esc(first)},</p>
<p>You're in. Thanks for raising your hand at Mortgage Free Movement.</p>
<p>Step One and Step Two walk through the opportunity, how the training works, and what your next step looks like. Watch both in full:</p><p><a href="https://myanlehtftniumeemlhr.supabase.co/storage/v1/object/public/mfm-videos/step-one-mps-v17.mp4">Watch Step One</a><br><a href="https://myanlehtftniumeemlhr.supabase.co/storage/v1/object/public/mfm-videos/step-two-mps-v14-cc.mp4">Watch Step Two</a></p><p>Or watch them on the page at <a href="https://join.mortgagefreemovement.com/#inside">join.mortgagefreemovement.com</a>. When you have watched both, click the button on the page to purchase the training + launch kit — or open the live chat and ask Debra, with Mortgage Free Movement, your questions, then decide.</p>
<p>Talk soon,<br>Larry Beacham<br>Mortgage Free Movement</p>
<p style="color:#666;font-size:12px">${esc(POSTAL_ADDRESS)}<br>
Education only. Mortgage Free Movement is not a lender, broker, bank, debt-relief company, or credit-repair service, and does not give financial, legal or tax advice. Any income examples are illustrative only; results vary and depend on effort and market conditions. Nothing here guarantees income or a mortgage payoff timeline.</p>`;
    await sendEmail(email, "You're in — Step One & Step Two are next", html, undefined, brevoKey);
  }

  return json({ ok: true, duplicate: !!existing }, 200, origin);
});
