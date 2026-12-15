// Records a paid MFM Checkout session and emails the buyer their private page link.
// Stripe Dashboard > Developers > Webhooks > endpoint:
//   https://myanlehtftniumeemlhr.supabase.co/functions/v1/stripe-webhook
// Event: checkout.session.completed
// The Stripe account is shared with other businesses, so only sessions with
// metadata.app = "mfm" are handled. Everything else is acknowledged and ignored.
import { sendAudiobook, sendCourse, sendEbook } from "../_shared/deliver.ts";
import { db } from "../_shared/http.ts";
import { cfg } from "../_shared/config.ts";
import { buyerToken } from "../_shared/buyers.ts";
import { verifyStripeSignature } from "../_shared/stripe.ts";

const ok = (body: Record<string, unknown>) =>
  new Response(JSON.stringify({ received: true, ...body }), { headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const secret = await cfg("STRIPE_WEBHOOK_SECRET");
  const raw = await req.text();
  const header = req.headers.get("stripe-signature") || "";
  if (!secret || !(await verifyStripeSignature(raw, header, secret))) {
    return new Response("bad signature", { status: 400 });
  }
  const event = JSON.parse(raw);
  if (event.type !== "checkout.session.completed") return ok({ ignored: event.type });

  const session = event.data?.object || {};
  const meta = session.metadata || {};
  if (meta.app !== "mfm") return ok({ ignored: "not mfm" });
  if (session.payment_status && session.payment_status !== "paid") return ok({ ignored: "not paid" });

  const sessionId = String(session.id || "");
  if (!sessionId) return new Response("missing session", { status: 400 });

  const client = db();
  const { data: existing } = await client.from("orders").select("id, delivery_sent_at").eq("stripe_session_id", sessionId).maybeSingle();
  if (existing?.delivery_sent_at) return ok({ duplicate: true });

  const email = String(session.customer_details?.email || session.customer_email || meta.email || "").toLowerCase();
  const first = String(meta.first_name || "");
  const kind = meta.kind === "course" ? "course" : "ebook";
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
    livemode: event.livemode === true,
    delivery_sent_at: new Date().toISOString(),
  };
  if (existing) await client.from("orders").update(row).eq("id", existing.id);
  else {
    const { error } = await client.from("orders").insert(row);
    if (error) console.error("order insert failed");
  }

  if (email) {
    const token = await buyerToken(client, email, first);
    if (kind === "course") await sendCourse(email, first, token);
    else {
      await sendEbook(email, first, token);
      if (audiobook) await sendAudiobook(email, first, token);
    }
  }
  return ok({ items });
});
