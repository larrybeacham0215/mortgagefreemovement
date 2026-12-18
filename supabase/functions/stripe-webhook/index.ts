// Records a paid MFM Checkout session and emails the buyer their private page link.
// Stripe Dashboard > Developers > Webhooks > endpoint:
//   https://myanlehtftniumeemlhr.supabase.co/functions/v1/stripe-webhook
// Event: checkout.session.completed
// Mortgage Free Movement has its own Stripe account; its webhook secret is
// STRIPE_WEBHOOK_SECRET_MFM. The legacy shared-account secret is also accepted
// during the transition so in-flight old-account sessions still fulfill.
// Only sessions with metadata.app = "mfm" are handled.
import { sendRemoteMpsCourse } from "../_shared/deliver.ts";
import { db, esc, refreshSiteUrl } from "../_shared/http.ts";
import { addBrevoContact, sendEmail } from "../_shared/brevo.ts";
import { deliveryEmail, resolveRyuLink } from "../_shared/book-nurture.ts";
import { cfg } from "../_shared/config.ts";
import { buyerToken } from "../_shared/buyers.ts";
import { verifyStripeSignature } from "../_shared/stripe.ts";

const ok = (body: Record<string, unknown>) =>
  new Response(JSON.stringify({ received: true, ...body }), { headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const raw = await req.text();
  const header = req.headers.get("stripe-signature") || "";
  const secrets = [await cfg("STRIPE_WEBHOOK_SECRET_MFM"), await cfg("STRIPE_WEBHOOK_SECRET")].filter(Boolean);
  let verified = false;
  for (const secret of secrets) {
    if (await verifyStripeSignature(raw, header, secret)) { verified = true; break; }
  }
  if (!verified) {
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
  const kind = meta.kind === "agency_setup" ? "agency_setup" : meta.kind === "remote_mpa_course" ? "remote_mpa_course" : meta.kind === "course" ? "course" : meta.kind === "audiobook" ? "audiobook" : "ebook";
  const audiobook = meta.audiobook === "1";
  const items = kind === "agency_setup" ? ["agency_setup"] : kind === "remote_mpa_course" ? ["remote_mpa_course"] : kind === "course" ? ["course"] : kind === "audiobook" ? ["audiobook"] : ["ebook", ...(audiobook ? ["audiobook"] : [])];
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
      const buyer = await sendEmail(email, "You're in, " + (first || "there") + " — one quick form and we start building your site",
        `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.55;color:#1a2533;max-width:600px;margin:0 auto"><div style="background:#0d1b2e;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0"><strong>Mortgage Free <span style="color:#f5a300">Movement</span></strong></div><div style="border:1px solid #dde5ef;border-top:0;border-radius:0 0 12px 12px;padding:22px"><h1 style="font-size:26px;line-height:1.2;margin:0 0 14px;color:#0d1b2e">You're in — let's build your site</h1><p>Hi ${esc(first || "there")},</p>` +
        `<p>Thank you! Your Done-For-You setup is paid (order <strong>${esc(orderNumber)}</strong>).</p>` +
        `<p><strong>One step left:</strong> sign in with this email and complete the intake form so we have everything needed to build your site.</p>` +
        `<p><a href="${intakeUrl}" style="background:#f5a300;color:#1a1200;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:10px;display:inline-block">Complete my intake form</a></p>` +
        `<p>Never send us your passwords — account access is by invite only, and you own every account.</p>` +
        `<p>Larry Beacham<br>Mortgage Free Movement<br>hello@mortgagefreemovement.com</p></div></div>`);
      if (!buyer.ok) failures.push("agency intake email: " + (buyer.error || "send failed"));
      await sendEmail("larrybeacham@gmail.com", "New $67 Done-For-You order — waiting on intake (" + orderNumber + ")",
        `<div style="font-family:Arial,sans-serif;font-size:15px"><h2>New $67 Done-For-You order</h2><p>${esc(email)} paid for Done-For-You setup, order ${esc(orderNumber)}. Waiting on their completed order form.</p><p><a href="https://join.mortgagefreemovement.com/agency-admin.html">Open the order queue</a></p></div>`);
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
    } else {
      // Book / audiobook / companion-course buyer: ONE Day 1 delivery email
      // containing exactly what they bought, then enroll in the 30-day
      // nurture series (Days 2-30 sent daily by book-nurture via pg_cron).
      // Every email carries this buyer's RYU link: order metadata wins,
      // then tenant app_config RYU_HOMEOWNER_LINK, then Larry's default.
      const ryuLink = await resolveRyuLink(meta.ryu_link || meta.ryuLink);
      const { data: prior } = await client.from("email_sequence_enrollments")
        .select("items, unsubscribe_token, status").eq("email", email).maybeSingle();
      const mergedItems = [...new Set([...(prior?.items ?? []), ...items])];
      const { data: enrollment, error: enrollError } = await client.from("email_sequence_enrollments")
        .upsert({
          email, first_name: first || null, items: mergedItems, ryu_link: ryuLink,
          access_token: token,
          // Never restart or resurrect a series on an upsell/second order.
          ...(prior ? {} : { status: "active", next_day: 2, next_send_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString() }),
          updated_at: new Date().toISOString(),
        }, { onConflict: "email" })
        .select("unsubscribe_token").maybeSingle();
      if (enrollError) failures.push("nurture enrollment failed");
      const unsubToken = enrollment?.unsubscribe_token || prior?.unsubscribe_token;
      const fnBase = (Deno.env.get("SUPABASE_URL") || "https://myanlehtftniumeemlhr.supabase.co").replace(/\/$/, "");
      const unsub = unsubToken
        ? `${fnBase}/functions/v1/book-nurture?unsubscribe=${unsubToken}`
        : undefined;
      const delivery = deliveryEmail({ firstName: first, token, items, ryuLink, unsubscribeUrl: unsub });
      const r = await sendEmail(email, delivery.subject, delivery.html,
        unsub ? { "List-Unsubscribe": `<${unsub}>` } : undefined);
      if (!r.ok) failures.push("delivery: " + (r.error || "send failed"));
      // Mirror into Brevo (book-buyers list + RYU_LINK attribute) so the
      // Brevo automation/templates carry the same per-buyer link.
      await addBrevoContact(email, first, "", ["book-buyer", ...items], undefined, undefined,
        { RYU_LINK: ryuLink, BOOK_ITEMS: mergedItems.join(","), ACCESS_URL: `https://mortgagefreemovement.com/access/?t=${token}` }).catch(() => null);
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
    // Land directly on the course page with token_hash (verified there after
    // the customer taps Continue). The generated action_link bounces through
    // /auth/v1/verify and relies on fragment tokens surviving the redirect,
    // which dropped customers on the plain sign-in form.
    const hashed = String(data?.hashed_token || data?.properties?.hashed_token || "");
    if (!hashed) return "";
    const u = new URL("https://join.mortgagefreemovement.com/course/");
    u.searchParams.set("auth_type", "recovery");
    u.searchParams.set("token_hash", hashed);
    return u.toString();
  } catch {
    return "";
  }
}
