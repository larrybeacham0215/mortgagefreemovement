// $37 companion course after the ebook purchase.
// Charges the card saved by Checkout when Stripe attached one. If that
// charge cannot complete off-session, returns a second Checkout url.
// Refuses unless STRIPE_ENABLED is the word true.
// Deploy: supabase functions deploy upsell --no-verify-jwt
import { sendCourse } from "../_shared/deliver.ts";
import { clean, cors, db, json } from "../_shared/http.ts";
import { createCheckout, createPaymentIntent, getSession, paymentsOn, priceCents } from "../_shared/stripe.ts";
import { SITE_URL } from "../_shared/http.ts";

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);
  if (!paymentsOn()) return json({ ok: false, error: "Payments are switched off." }, 403, origin);

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Missing session." }, 400, origin);
  }
  const sessionId = clean(body.session_id, 120);
  if (!sessionId.startsWith("cs_")) return json({ ok: false, error: "Missing session." }, 400, origin);

  let session;
  try {
    session = await getSession(sessionId);
  } catch {
    return json({ ok: false, error: "We could not find that order." }, 404, origin);
  }
  if (session.payment_status !== "paid") {
    return json({ ok: false, error: "That order is not paid yet." }, 400, origin);
  }

  const email = String(session.customer_email || session.customer_details?.email || session.metadata?.email || "").toLowerCase();
  const first = String(session.metadata?.first_name || "");
  const customer = typeof session.customer === "string" ? session.customer : "";
  const pi = session.payment_intent && typeof session.payment_intent === "object" ? session.payment_intent : null;
  const paymentMethod = pi && typeof pi.payment_method === "string" ? pi.payment_method : "";
  const client = db();

  if (email) {
    const { data: prior } = await client.from("orders").select("id").eq("email", email).contains("items", ["course"]).limit(1);
    if (prior && prior.length) {
      return json({ ok: true, redirect: "/order-thank-you/?course=1" }, 200, origin);
    }
  }

  const amount = priceCents("COURSE_PRICE_CENTS", 3700);

  if (customer && paymentMethod) {
    try {
      const intent = await createPaymentIntent({
        amount: String(amount),
        currency: "usd",
        customer,
        payment_method: paymentMethod,
        off_session: "true",
        confirm: "true",
        description: "FLIP Method Companion Course",
        "metadata[kind]": "course",
        "metadata[email]": email,
        "metadata[first_name]": first,
      });
      if (intent.status === "succeeded") {
        await client.from("orders").insert({
          email,
          first_name: first || null,
          stripe_payment_intent: intent.id,
          stripe_customer_id: customer,
          payment_method_id: paymentMethod,
          items: ["course"],
          amount_cents: amount,
          status: "paid",
          delivery_sent_at: new Date().toISOString(),
        });
        if (email) await sendCourse(email, first);
        return json({ ok: true, redirect: "/order-thank-you/?course=1" }, 200, origin);
      }
    } catch {
      console.error("off-session course charge did not complete");
    }
  }

  try {
    const params: Record<string, string> = {
      mode: "payment",
      success_url: SITE_URL + "/order-thank-you/?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: SITE_URL + "/order-thank-you/",
      "metadata[kind]": "course",
      "metadata[email]": email,
      "metadata[first_name]": first,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][unit_amount]": String(amount),
      "line_items[0][price_data][product_data][name]": "FLIP Method Companion Course",
    };
    if (customer) params.customer = customer;
    else if (email) params.customer_email = email;
    const next = await createCheckout(params);
    if (!next.url) return json({ ok: false, error: "The course checkout could not start." }, 502, origin);
    return json({ ok: true, url: next.url }, 200, origin);
  } catch {
    return json({ ok: false, error: "The course checkout could not start." }, 502, origin);
  }
});
