// Creates a Stripe Checkout session for Remote MPS Certification Training + Launch Kit ($100 one-time).
// Uses the existing app_config Stripe plumbing (STRIPE_SECRET_KEY / STRIPE_ENABLED).
// If STRIPE_TEST_SECRET_KEY is later added to app_config, {mode:"test"} creates a
// test-mode session instead; without it, test mode is refused (no live charge is
// ever made by this function itself — payment happens on Stripe's hosted page).
// {dry_run:true} returns the session parameters without contacting Stripe.
import { clean, cors, EMAIL_RE, json } from "../_shared/http.ts";
import { cfg } from "../_shared/config.ts";

const JOIN = "https://join.mortgagefreemovement.com";
const PRICE_CENTS = 10000;
const PRODUCT = "Remote MPS Certification Training + Launch Kit";
// Gamified-funnel spin coupons, validated server-side only. No coupon = $100.
const COUPONS: Record<string, number> = { DEBRA10: 1000, DEBRA15: 1500, DEBRA20: 2000 };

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

  const coupon = clean(body.coupon, 20).toUpperCase();
  const discount = COUPONS[coupon] || 0;
  const amountCents = PRICE_CENTS - discount;
  const testMode = body.mode === "test";
  const key = testMode ? await cfg("STRIPE_TEST_SECRET_KEY") : await cfg("STRIPE_SECRET_KEY");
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
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(amountCents),
    ...(discount ? { "metadata[coupon]": coupon, "metadata[discount_cents]": String(discount) } : {}),
    "line_items[0][price_data][product_data][name]": PRODUCT,
    "line_items[0][price_data][product_data][description]": "One-time enrollment. Orientation + Modules 1-9, completion checklist, and course login by email.",
  };

  if (body.dry_run === true) {
    return json({
      ok: true, dry_run: true, product: PRODUCT, amount_cents: amountCents, coupon: discount ? coupon : null, discount_cents: discount, currency: "usd",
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
    },
    body: new URLSearchParams(params),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    console.error("stripe checkout error", res.status);
    return json({ ok: false, error: "Checkout could not start. Please try again." }, 502, origin);
  }
  return json({ ok: true, url: data.url, stripe_mode: testMode ? "test" : "live" }, 200, origin);
});
