// $37 companion course after the ebook purchase.
// Charges the card saved by Checkout when Stripe attached one. If that
// charge cannot complete off-session, returns a second Checkout url.
// Refuses unless STRIPE_ENABLED is the word true.
import { sendCourse } from "../_shared/deliver.ts";
import { buyerToken, itemsFor } from "../_shared/buyers.ts";
import { clean, cors, db, json, refreshSiteUrl } from "../_shared/http.ts";
import { createCheckout, createPaymentIntent, getSession, paymentsOn, priceCents } from "../_shared/stripe.ts";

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
    return json({ ok: false, error: "Missing session." }, 400, origin);
  }
  const sessionId = clean(body.session_id, 120);
  if (!sessionId.startsWith("cs_")) return json({ ok: false, error: "Missing session." }, 400, origin);
  const thanks = "/order-thank-you/?session_id=" + encodeURIComponent(sessionId);

  let session;
  try {
    session = await getSession(sessionId);
  } catch {
    return json({ ok: false, error: "We could not find that order." }, 404, origin);
  }
  if (session.payment_status !== "paid" || session.metadata?.app !== "mfm") {
    return json({ ok: false, error: "That order is not paid yet." }, 400, origin);
  }

  const email = String(session.customer_details?.email || session.customer_email || session.metadata?.email || "").toLowerCase();
  const first = String(session.metadata?.first_name || "");
  const customer = typeof session.customer === "string" ? session.customer : "";
  const pi = session.payment_intent && typeof session.payment_intent === "object" ? session.payment_intent : null;
  const paymentMethod = pi && typeof pi.payment_method === "string" ? pi.payment_method : "";
  const client = db();

  if (email && (await itemsFor(client, email)).includes("course")) {
    return json({ ok: true, redirect: thanks }, 200, origin);
  }

  const amount = await priceCents("COURSE_PRICE_CENTS", 3700);

  if (customer && paymentMethod) {
    try {
      const intent = await createPaymentIntent({
        amount: String(amount),
        currency: "usd",
        customer,
        payment_method: paymentMethod,
        off_session: "true",
        confirm: "true",
        description: "Mortgage Free Movement: FLIP Method Companion Course",
        "metadata[app]": "mfm",
        "metadata[kind]": "course",
        "metadata[email]": email,
        "metadata[first_name]": first,
      });
      if (intent.status === "succeeded") {
        const { data: courseOrder } = await client.from("orders").insert({
          email,
          first_name: first || null,
          stripe_payment_intent: intent.id,
          stripe_customer_id: customer,
          payment_method_id: paymentMethod,
          items: ["course"],
          amount_cents: amount,
          status: "paid",
          livemode: intent.livemode === true,
        }).select("id").maybeSingle();
        // delivery_sent_at is set only after Brevo accepts the email.
        const sent = email ? await sendCourse(email, first, await buyerToken(client, email, first)) : { ok: false, error: "no buyer email" };
        if (courseOrder?.id) {
          await client.from("orders").update(sent.ok
            ? { delivery_sent_at: new Date().toISOString(), delivery_error: null }
            : { delivery_error: ("course: " + (sent.error || "send failed")).slice(0, 1000) }).eq("id", courseOrder.id);
        }
        if (!sent.ok) console.error("course delivery email failed", sent.error);
        return json({ ok: true, redirect: thanks }, 200, origin);
      }
    } catch {
      console.error("off-session course charge did not complete");
    }
  }

  try {
    const params: Record<string, string> = {
      mode: "payment",
      success_url: SITE_URL + "/order-thank-you/?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: SITE_URL + thanks,
      "metadata[app]": "mfm",
      "metadata[kind]": "course",
      "metadata[email]": email,
      "metadata[first_name]": first,
      "payment_intent_data[metadata][app]": "mfm",
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][unit_amount]": String(amount),
      "line_items[0][price_data][product_data][name]": "FLIP Method Companion Course (digital access)",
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
