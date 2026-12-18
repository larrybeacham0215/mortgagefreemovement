// Creates a Stripe Checkout session for the $4.99 ebook and the optional audiobook.
// Refuses unless STRIPE_ENABLED is the word true.
import { clean, cors, EMAIL_RE, json, refreshSiteUrl } from "../_shared/http.ts";
import { createCheckout, paymentsOn, priceCents } from "../_shared/stripe.ts";

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);
  if (!(await paymentsOn())) return json({ ok: false, error: "Payments are switched off." }, 403, origin);
  const SITE_URL = await refreshSiteUrl();

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Missing order." }, 400, origin);
  }
  const first = clean(body.first_name, 80);
  const email = clean(body.email, 200).toLowerCase();
  const audiobook = body.audiobook === true;
  if (!first) return json({ ok: false, error: "Please enter your first name." }, 400, origin);
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: "Please enter a valid email." }, 400, origin);

  const ebook = await priceCents("EBOOK_PRICE_CENTS", 499);
  const audio = await priceCents("AUDIOBOOK_PRICE_CENTS", 1200);
  const params: Record<string, string> = {
    mode: "payment",
    customer_creation: "always",
    customer_email: email,
    success_url: SITE_URL + "/upsell/?session_id={CHECKOUT_SESSION_ID}",
    cancel_url: SITE_URL + "/checkout/",
    "payment_intent_data[setup_future_usage]": "off_session",
    "payment_intent_data[description]": "Mortgage Free Movement: The FLIP Method - eBook" + (audiobook ? " + The FLIP Method - Audiobook" : ""),
    "payment_intent_data[metadata][app]": "mfm",
    "metadata[app]": "mfm",
    "metadata[kind]": "ebook",
    "metadata[audiobook]": audiobook ? "1" : "0",
    "metadata[email]": email,
    "metadata[first_name]": first,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(ebook),
    "line_items[0][price_data][product_data][name]": "The FLIP Method - eBook",
  };
  if (audiobook) {
    params["line_items[1][quantity]"] = "1";
    params["line_items[1][price_data][currency]"] = "usd";
    params["line_items[1][price_data][unit_amount]"] = String(audio);
    params["line_items[1][price_data][product_data][name]"] = "The FLIP Method - Audiobook";
  }
  try {
    const session = await createCheckout(params);
    if (!session.url) return json({ ok: false, error: "Checkout could not start." }, 502, origin);
    return json({ ok: true, url: session.url }, 200, origin);
  } catch {
    return json({ ok: false, error: "Checkout could not start. Please try again." }, 502, origin);
  }
});