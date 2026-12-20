// Creates a Stripe Checkout session for Remote MPS Certification Training + Launch Kit ($100 one-time).
// Uses the dedicated Mortgage Free Movement Stripe account (STRIPE_SECRET_KEY_MFM).
// If STRIPE_TEST_SECRET_KEY is later added to app_config, {mode:"test"} creates a
// test-mode session instead; without it, test mode is refused (no live charge is
// ever made by this function itself — payment happens on Stripe's hosted page).
// {dry_run:true} returns the session parameters without contacting Stripe.
import { clean, cors, EMAIL_RE, json } from "../_shared/http.ts";
import { cfg } from "../_shared/config.ts";
import { MFM_BRANDING, MFM_STRIPE_VERSION } from "../_shared/stripe-branding.ts";
import { stripeSecretKey } from "../_shared/stripe.ts";
import { recordAbandonedCheckout } from "../_shared/abandoned-cart.ts";

const JOIN = "https://join.mortgagefreemovement.com";
const PRICE_CENTS = 10000;
const PRODUCT = "Remote MPS Certification Training + Launch Kit";

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: "Please complete the form." }, 400, origin); }
  const first = clean(body.first_name, 80);
  const email = clean(body.email, 200).toLowerCase();
  if (!first) return json({ ok: false, error: "Please enter your first name." }, 400, origin);
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: "Please enter a valid email." }, 400, origin);

  // Per-ad attribution (optional). Saved by assets/ad-tracking.js in the visitor's browser.
  const adTag = (v: unknown) => typeof v === "string" ? v.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 80) : "";
  const ad = adTag(body.ad);
  const utmSource = adTag(body.utm_source);
  const utmCampaign = adTag(body.utm_campaign);

  const amountCents = PRICE_CENTS;
  const testMode = body.mode === "test";
  const key = testMode ? await cfg("STRIPE_TEST_SECRET_KEY") : await stripeSecretKey();
  const params: Record<string, string> = {
    mode: "payment",
    customer_creation: "always",
    customer_email: email,
    success_url: JOIN + "/checkout-success.html?session_id={CHECKOUT_SESSION_ID}",
    cancel_url: JOIN + "/checkout-cancel.html",
    "payment_intent_data[description]": PRODUCT + " — Mortgage Free Movement",
    "payment_intent_data[metadata][app]": "mfm",
    "payment_intent_data[metadata][kind]": "remote_mpa_course",
    "metadata[app]": "mfm",
    "metadata[kind]": "remote_mpa_course",
    "metadata[email]": email,
    "metadata[first_name]": first,
    ...(ad ? { "metadata[ad]": ad, "payment_intent_data[metadata][ad]": ad, client_reference_id: ad } : {}),
    ...(utmSource ? { "metadata[utm_source]": utmSource } : {}),
    ...(utmCampaign ? { "metadata[utm_campaign]": utmCampaign } : {}),
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(amountCents),
    "line_items[0][price_data][product_data][name]": PRODUCT,
    "line_items[0][price_data][product_data][description]": "One-time enrollment. Orientation + Modules 1-8, completion checklists, and course login by email.",
    ...MFM_BRANDING,
  };

  if (body.dry_run === true) {
    return json({
      ok: true, dry_run: true, product: PRODUCT, amount_cents: amountCents, currency: "usd",
      stripe_mode: testMode ? "test" : (key.startsWith("sk_live") ? "live" : key.startsWith("sk_test") ? "test" : "unconfigured"),
      test_key_configured: !!(await cfg("STRIPE_TEST_SECRET_KEY")),
      payments_enabled: (await cfg("STRIPE_ENABLED")) === "true",
      success_url: params.success_url, cancel_url: params.cancel_url,
      metadata_kind: "remote_mpa_course",
    }, 200, origin);
  }

  if (!testMode && (await cfg("STRIPE_ENABLED")) !== "true") {
    return json({ ok: false, error: "Payments are switched off." }, 403, origin);
  }
  if (!key) {
    return json({ ok: false, error: testMode ? "Stripe test mode is not configured yet." : "Checkout is not configured yet." }, 503, origin);
  }
  if (testMode && !key.startsWith("sk_test")) {
    return json({ ok: false, error: "Stripe test mode is not configured yet." }, 503, origin);
  }

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/x-www-form-urlencoded",
      "Stripe-Version": MFM_STRIPE_VERSION,
    },
    body: new URLSearchParams(params),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    console.error("stripe checkout error", res.status);
    return json({ ok: false, error: "Checkout could not start. Please try again." }, 502, origin);
  }
  // Abandoned checkout capture. The checkout form already collected first name
  // and email, so every started checkout can be followed up if it is not paid.
  // Best-effort: never delays or breaks the redirect to Stripe.
  try {
    const visitorId = typeof body.visitor_id === "string" ? body.visitor_id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 100) : "";
    await recordAbandonedCheckout({
      email, first_name: first, ad, utm_source: utmSource, utm_campaign: utmCampaign,
      visitor_id: visitorId, stripe_session_id: String(data.id || ""), checkout_url: String(data.url || ""),
      livemode: data.livemode !== false,
    });
  } catch (e) {
    console.error("abandoned checkout capture failed", String(e).slice(0, 200));
  }
  return json({ ok: true, url: data.url, stripe_mode: testMode ? "test" : "live" }, 200, origin);
});
