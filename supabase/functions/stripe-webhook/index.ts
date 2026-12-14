// Records a paid Checkout session and emails the files.
// Stripe Dashboard > Developers > Webhooks > endpoint:
//   https://PROJECT.supabase.co/functions/v1/stripe-webhook
// Event: checkout.session.completed
// Deploy: supabase functions deploy stripe-webhook --no-verify-jwt
import { sendAudiobook, sendCourse, sendEbook } from "../_shared/deliver.ts";
import { db } from "../_shared/http.ts";
import { verifyStripeSignature } from "../_shared/stripe.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET") || "";
  const raw = await req.text();
  const header = req.headers.get("stripe-signature") || "";
  if (!secret || !(await verifyStripeSignature(raw, header, secret))) {
    return new Response("bad signature", { status: 400 });
  }
  const event = JSON.parse(raw);
  if (event.type !== "checkout.session.completed") {
    return new Response(JSON.stringify({ received: true }), { headers: { "Content-Type": "application/json" } });
  }

  const session = event.data?.object || {};
  const sessionId = String(session.id || "");
  if (!sessionId) return new Response("missing session", { status: 400 });

  const client = db();
  const { data: existing } = await client.from("orders").select("id, delivery_sent_at").eq("stripe_session_id", sessionId).maybeSingle();
  if (existing?.delivery_sent_at) {
    return new Response(JSON.stringify({ received: true, duplicate: true }), { headers: { "Content-Type": "application/json" } });
  }

  const meta = session.metadata || {};
  const email = String(session.customer_email || session.customer_details?.email || meta.email || "").toLowerCase();
  const first = String(meta.first_name || "");
  const kind = String(meta.kind || "ebook");
  const audiobook = meta.audiobook === "1";
  const items = kind === "course" ? ["course"] : ["ebook", ...(audiobook ? ["audiobook"] : [])];
  const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : "";
  const customer = typeof session.customer === "string" ? session.customer : "";

  const row = {
    email,
    first_name: first || null,
    stripe_session_id: sessionId,
    stripe_payment_intent: paymentIntent || null,
    stripe_customer_id: customer || null,
    items,
    amount_cents: session.amount_total ?? null,
    status: "paid",
    delivery_sent_at: new Date().toISOString(),
  };

  if (existing) {
    await client.from("orders").update(row).eq("id", existing.id);
  } else {
    const { error } = await client.from("orders").insert(row);
    if (error) console.error("order insert failed");
  }

  if (email) {
    if (kind === "course") await sendCourse(email, first);
    else {
      await sendEbook(email, first);
      if (audiobook) await sendAudiobook(email, first);
    }
  }

  return new Response(JSON.stringify({ received: true }), { headers: { "Content-Type": "application/json" } });
});
