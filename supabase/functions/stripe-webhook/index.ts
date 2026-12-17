// Records a paid MFM Checkout session and emails the buyer their private page link.
// Stripe Dashboard > Developers > Webhooks > endpoint:
//   https://myanlehtftniumeemlhr.supabase.co/functions/v1/stripe-webhook
// Event: checkout.session.completed
// The Stripe account is shared with other businesses, so only sessions with
// metadata.app = "mfm" are handled. Everything else is acknowledged and ignored.
import { sendAudiobook, sendCourse, sendEbook, sendRemoteMpsCourse } from "../_shared/deliver.ts";
import { db, esc, refreshSiteUrl } from "../_shared/http.ts";
import { sendEmail } from "../_shared/brevo.ts";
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
  const { data: existing } = await client.from("orders").select("id, delivery_sent_at, status").eq("stripe_session_id", sessionId).maybeSingle();
  if (existing?.delivery_sent_at) return ok({ duplicate: true });
  // delivery_sent_at stays empty until Brevo accepts every email, so a Stripe
  // retry after a failed send is not treated as a duplicate.

  await refreshSiteUrl();

  const email = String(session.customer_details?.email || session.customer_email || meta.email || "").toLowerCase();
  const first = String(meta.first_name || "");
  const kind = meta.kind === "agency_setup" ? "agency_setup" : meta.kind === "remote_mpa_course" ? "remote_mpa_course" : meta.kind === "course" ? "course" : "ebook";
  const audiobook = meta.audiobook === "1";
  const items = kind === "agency_setup" ? ["agency_setup"] : kind === "remote_mpa_course" ? ["remote_mpa_course"] : kind === "course" ? ["course"] : ["ebook", ...(audiobook ? ["audiobook"] : [])];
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
    // A retry must not flip a refunded order back to paid.
    status: existing?.status && existing.status !== "paid" ? existing.status : "paid",
    livemode: event.livemode === true,
  };
  let orderId: string | null = existing?.id ?? null;
  if (existing) {
    const { error } = await client.from("orders").update(row).eq("id", existing.id);
    if (error) console.error("order update failed");
  } else {
    const { data: inserted, error } = await client.from("orders").insert(row).select("id").maybeSingle();
    if (error) console.error("order insert failed");
    orderId = inserted?.id ?? null;
  }

  const failures: string[] = [];
  if (email) {
    const token = await buyerToken(client, email, first);
    if (kind === "agency_setup") {
      // Create the order-to-be-filled, then send the buyer to the thank-you/intake page.
      const { data: existingAgency } = await client.from("agency_orders").select("order_number").eq("stripe_session_id", sessionId).maybeSingle();
      let orderNumber = existingAgency?.order_number || "";
      if (!orderNumber) {
        orderNumber = "DFY-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" +
          Math.random().toString(36).slice(2, 7).toUpperCase();
        const { error: agencyError } = await client.from("agency_orders").insert({
          order_number: orderNumber, email, first_name: first || null,
          stripe_session_id: sessionId, stripe_payment_intent: paymentIntent || null,
          amount_cents: session.amount_total ?? 6700, status: "paid_awaiting_intake",
          paid_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        });
        if (agencyError) failures.push("agency order create failed");
      }
      const intakeUrl = "https://join.mortgagefreemovement.com/agency-intake.html";
      const buyer = await sendEmail(email, "Thank you — complete your agency setup intake (" + orderNumber + ")",
        `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.55"><p>Hi ${esc(first || "there")},</p>` +
        `<p>Thank you! Your Done For You agency setup is paid (order <strong>${esc(orderNumber)}</strong>).</p>` +
        `<p><strong>One step left:</strong> sign in with this email and complete the intake form so we have everything needed to build your site.</p>` +
        `<p><a href="${intakeUrl}" style="background:#f5a300;color:#1a1200;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:10px;display:inline-block">Complete my intake form</a></p>` +
        `<p>Never send us your passwords — account access is by invite only, and you own every account.</p>` +
        `<p>Larry Beacham<br>Mortgage Free Movement</p></div>`);
      if (!buyer.ok) failures.push("agency intake email: " + (buyer.error || "send failed"));
      await sendEmail("larrybeacham@gmail.com", "Agency setup paid — awaiting intake (" + orderNumber + ")",
        `<div style="font-family:Arial,sans-serif;font-size:15px"><p>${esc(email)} paid $67 for Done For You agency setup, order ${esc(orderNumber)}. Intake pending.</p><p><a href="https://join.mortgagefreemovement.com/agency-admin.html">Open the order queue</a></p></div>`);
    } else if (kind === "remote_mpa_course") {
      // Grant course access keyed to the checkout email (idempotent on retry).
      const { data: priorAccess } = await client.from("course_access").select("status").eq("email", email).maybeSingle();
      if (priorAccess?.status !== "active") {
        const { error: grantError } = await client.from("course_access").upsert(
          { email, course: "remote-mpa-certification", status: event.livemode === true ? "active" : "test", source: "stripe", stripe_session_id: sessionId, granted_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { onConflict: "email" },
        );
        if (grantError) failures.push("course grant failed");
      }
      const setPasswordUrl = await ensureCourseAccount(email, first);
      const r = await sendRemoteMpsCourse(email, first, setPasswordUrl || undefined);
      if (!r.ok) failures.push("remote mpa course: " + (r.error || "send failed"));
    } else if (kind === "course") {
      const r = await sendCourse(email, first, token);
      if (!r.ok) failures.push("course: " + (r.error || "send failed"));
    } else {
      const r = await sendEbook(email, first, token);
      if (!r.ok) failures.push("ebook: " + (r.error || "send failed"));
      if (audiobook) {
        const a = await sendAudiobook(email, first, token);
        if (!a.ok) failures.push("audiobook: " + (a.error || "send failed"));
      }
    }
  } else {
    failures.push("no buyer email on the session");
  }

  if (failures.length) {
    const msg = failures.join(" | ").slice(0, 1000);
    console.error("delivery email failed", msg);
    if (orderId) await client.from("orders").update({ delivery_error: msg }).eq("id", orderId);
    // Non-2xx makes Stripe retry this event later.
    return new Response(JSON.stringify({ received: false, delivery: "failed" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
  if (orderId) await client.from("orders").update({ delivery_sent_at: new Date().toISOString(), delivery_error: null }).eq("id", orderId);
  return ok({ items });
});

// Best-effort: create a Supabase Auth account for the buyer and return a
// set-password (recovery) link. Returns "" on any failure; the welcome email
// then falls back to "create your account with your checkout email" steps,
// and course_access (keyed by email) still grants entry after sign-up.
async function ensureCourseAccount(email: string, firstName: string): Promise<string> {
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return "";
    const headers: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
    if (!key.startsWith("sb_")) headers["Authorization"] = "Bearer " + key;
    const password = crypto.randomUUID() + crypto.randomUUID();
    await fetch(url + "/auth/v1/admin/users", {
      method: "POST", headers,
      body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { first_name: firstName } }),
    }).catch(() => null);
    const res = await fetch(url + "/auth/v1/admin/generate_link", {
      method: "POST", headers,
      body: JSON.stringify({ type: "recovery", email, redirect_to: "https://join.mortgagefreemovement.com/course/" }),
    });
    if (!res.ok) return "";
    const data = await res.json().catch(() => ({}));
    const link = String(data?.action_link || data?.properties?.action_link || "");
    // Never email a link that redirects anywhere but the live course page
    // (e.g. localhost if Auth site_url/allowlist is ever misconfigured);
    // the welcome email then falls back to create-account steps.
    try {
      const redirect = new URL(link).searchParams.get("redirect_to") || "";
      if (!redirect.startsWith("https://join.mortgagefreemovement.com/course")) return "";
    } catch { return ""; }
    return link;
  } catch {
    return "";
  }
}
