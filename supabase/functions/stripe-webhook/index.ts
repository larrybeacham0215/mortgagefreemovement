// Records a paid MFM Checkout session and emails the buyer their private page link.
// Stripe Dashboard > Developers > Webhooks > endpoint:
//   https://myanlehtftniumeemlhr.supabase.co/functions/v1/stripe-webhook
// Events: checkout.session.completed, charge.refunded,
// charge.dispute.created, charge.dispute.updated, charge.dispute.closed.
// Full refund revokes that order's items only; a dispute suspends them until
// won/closed in our favor; partial refunds keep access and flag Larry.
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
import { markPurchased, recordAbandonedCheckout } from "../_shared/abandoned-cart.ts";

const ADMIN_EMAIL = "larrybeacham@gmail.com";

const ok = (body: Record<string, unknown>) =>
  new Response(JSON.stringify({ received: true, ...body }), { headers: { "Content-Type": "application/json" } });

function fmtUsd(cents: number | null | undefined): string {
  const n = typeof cents === "number" && Number.isFinite(cents) ? cents : 0;
  return "$" + (n / 100).toFixed(2);
}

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
  if (event.type === "charge.refunded" || String(event.type || "").startsWith("charge.dispute.")) {
    try {
      return await handlePaymentEvent(event);
    } catch (e) {
      console.error("payment event failed", event.type, String(e).slice(0, 300));
      return new Response(JSON.stringify({ received: false, error: String(e).slice(0, 300) }),
        { status: 500, headers: { "Content-Type": "application/json" } });
    }
  }
  // Abandoned checkout: an unpaid session expired (about 24 hours after it started).
  if (event.type === "checkout.session.expired") {
    const s = event.data?.object || {};
    const m = s.metadata || {};
    if (m.app !== "mfm" || m.kind !== "remote_mpa_course") return ok({ ignored: "expired, not course" });
    if (s.payment_status === "paid") return ok({ ignored: "expired but paid" });
    try {
      const result = await recordAbandonedCheckout({
        email: String(s.customer_details?.email || s.customer_email || m.email || ""),
        first_name: String(m.first_name || ""),
        full_name: String(s.customer_details?.name || ""),
        ad: String(m.ad || ""), utm_source: String(m.utm_source || ""), utm_campaign: String(m.utm_campaign || ""),
        stripe_session_id: String(s.id || ""),
        expired: true,
        livemode: event.livemode === true,
      });
      return ok({ abandoned_checkout: result });
    } catch (e) {
      console.error("abandoned checkout expiry failed", String(e).slice(0, 200));
      return ok({ abandoned_checkout: "error" });
    }
  }
  // Async payment methods can complete unpaid and pay later.
  if (event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data?.object || {};
    const m = s.metadata || {};
    if (m.app === "mfm" && m.kind === "remote_mpa_course") {
      try {
        await markPurchased([String(s.customer_details?.email || s.customer_email || m.email || ""), String(m.email || "")], String(s.id || ""));
      } catch (e) { console.error("abandoned checkout async suppress failed", String(e).slice(0, 200)); }
    }
    return ok({ ignored: event.type });
  }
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
  // Paid course checkout: stop any abandoned checkout emails for this buyer
  // (also covers a buyer who paid under a different email than the form email).
  if (kind === "remote_mpa_course") {
    try {
      await markPurchased([email, String(meta.email || "")], sessionId);
    } catch (e) {
      console.error("abandoned checkout suppress failed", String(e).slice(0, 200));
    }
  }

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
  // Per-ad attribution from the checkout session (set by create-course-checkout).
  const adTag = typeof meta.ad === "string" ? meta.ad.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 80) : "";
  if (adTag) (row as Record<string, unknown>).ad = adTag;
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
      const buyer = await sendEmail(email, "You're in, " + (first || "there") + ": one quick form and we start building your site",
        `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.55;color:#1a2533;max-width:600px;margin:0 auto"><div style="background:#0d1b2e;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0"><strong>Mortgage Free <span style="color:#f5a300">Movement</span></strong></div><div style="border:1px solid #dde5ef;border-top:0;border-radius:0 0 12px 12px;padding:22px"><h1 style="font-size:26px;line-height:1.2;margin:0 0 14px;color:#0d1b2e">You're in, let's build your site</h1><p>Hi ${esc(first || "there")},</p>` +
        `<p style="background:#f7efe6;border:1px solid #d8b08c;border-radius:8px;padding:12px 14px;color:#1a2533"><strong>We are here to help.</strong> If any screen looks different, don't google it or try to troubleshoot. Just reply with a screenshot, or reply to set up a 10-minute live screen-share, and we'll take care of it with you.</p><p>Thank you! Your Done-For-You setup is paid (order <strong>${esc(orderNumber)}</strong>).</p>` +
        `<p>Sign in with this email and complete the intake form. Then use the walkthroughs on your setup checklist to invite our build team. You only need to hand off access. We will build, test, and deliver your site.</p>` +
        `<p><a href="${intakeUrl}" style="background:#f5a300;color:#1a1200;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:10px;display:inline-block">Complete my intake form</a></p>` +
        `<p>Never send us your passwords. Account access is by invite only, and you own every account.</p>` +
        `<p>Larry Beacham<br>Mortgage Free Movement<br>hello@mortgagefreemovement.com</p></div></div>`);
      if (!buyer.ok) failures.push("agency intake email: " + (buyer.error || "send failed"));
      // Admin sale alert wrapped in try/catch so it can never fail buyer fulfillment.
      try {
        const paidStr = fmtUsd(session.amount_total ?? 6700);
        await sendEmail(ADMIN_EMAIL, "New Done-For-You order (" + paidStr + "): " + orderNumber,
          `<div style="font-family:Arial,sans-serif;font-size:15px"><h2>New Done-For-You Order (${esc(paidStr)})</h2><p><strong>Buyer:</strong> ${esc(first || "(no first name)")} &lt;${esc(email)}&gt;<br><strong>Order:</strong> ${esc(orderNumber)}<br><strong>Mode:</strong> ${event.livemode === true ? "Live" : "Test"}<br><strong>Stripe Session:</strong> ${esc(sessionId)}</p><p>Waiting on their completed intake form.</p><p><a href="https://join.mortgagefreemovement.com/agency-admin.html">Open the order queue</a></p></div>`);
      } catch (alertErr) {
        console.error("agency admin alert failed", String(alertErr).slice(0, 200));
      }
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
      // Admin sale alert wrapped in try/catch so an alert failure never blocks buyer delivery or webhook 200.
      try {
        const paidStr = fmtUsd(session.amount_total ?? 10000);
        await sendEmail(ADMIN_EMAIL, "New Remote MPS Course Sale (" + paidStr + "): " + (first || email),
          `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1a2533"><h2>New Remote MPS Course Sale (${esc(paidStr)})</h2><p><strong>Buyer:</strong> ${esc(first || "(no first name)")} &lt;${esc(email)}&gt;<br><strong>Amount:</strong> ${esc(paidStr)}<br><strong>Mode:</strong> ${event.livemode === true ? "Live" : "Test"}<br><strong>Welcome email sent:</strong> ${r.ok ? "Yes" : "No (" + esc(r.error || "error") + ")"}<br><strong>Set-password link generated:</strong> ${setPasswordUrl ? "Yes" : "No (fallback instructions sent)"}<br><strong>Stripe Session:</strong> ${esc(sessionId)}</p></div>`);
      } catch (alertErr) {
        console.error("course admin alert failed", String(alertErr).slice(0, 200));
      }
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

// Handles charge.refunded and charge.dispute.{created,updated,closed}.
// Full refund revokes that order's items only; partial refunds keep access and
// flag Larry; disputes suspend access until closed in our favor ("won" or
// "warning_closed"). course_access.status only allows active, revoked, test
// and suspended, so a refund sets "revoked" and an open dispute "suspended".
// Every database write is checked; on failure the webhook returns 500 so
// Stripe retries the event instead of silently leaving access open.
type DbClient = ReturnType<typeof db>;

function idOf(v: unknown): string {
  if (typeof v === "string") return v;
  if (v && typeof v === "object" && typeof (v as Record<string, unknown>).id === "string") return String((v as Record<string, unknown>).id);
  return "";
}

function check(res: { error: { message?: string } | null }, what: string) {
  if (res?.error) throw new Error(what + " failed: " + String(res.error.message || "database error"));
}

const restoreStatus = (prev: unknown, fallback: string) =>
  typeof prev === "string" && ["active", "test"].includes(prev) ? prev : fallback;

// Course access follows ALL of the buyer's course orders, so refunding or
// disputing one order never removes access the buyer still holds through
// another paid course order. Owner grants are never changed here.
async function syncCourseAccess(client: DbClient, email: string, now: string): Promise<string> {
  if (!email) return "no email";
  const { data: ca, error: caErr } = await client.from("course_access").select("status, source, status_before_dispute").eq("email", email).maybeSingle();
  check({ error: caErr }, "course access lookup");
  if (!ca) return "no course access row";
  if (ca.source === "owner") return "kept (owner grant)";
  const { data: courseOrders, error: coErr } = await client.from("orders").select("status").eq("email", email).contains("items", ["remote_mpa_course"]);
  check({ error: coErr }, "course orders lookup");
  const statuses: string[] = (courseOrders ?? []).map((o: { status: string }) => o.status);
  const stillPaid = statuses.some((s) => ["paid", "partially_refunded"].includes(s));
  const stillDisputed = statuses.some((s) => s === "disputed");
  const current = String(ca.status || "");

  if (stillPaid) {
    if (current === "suspended") {
      check(await client.from("course_access").update({ status: restoreStatus(ca.status_before_dispute, "active"), updated_at: now }).eq("email", email), "course access restore");
      return "restored";
    }
    return "kept (" + current + ")";
  }
  if (stillDisputed) {
    if (["active", "test"].includes(current)) {
      check(await client.from("course_access").update({ status: "suspended", status_before_dispute: ca.status_before_dispute || current, updated_at: now }).eq("email", email), "course access suspend");
      return "suspended";
    }
    return "unchanged (" + current + ")";
  }
  // No paid and no open disputed course order left: refunded or dispute lost.
  if (current === "suspended") {
    check(await client.from("course_access").update({ status: "revoked", updated_at: now }).eq("email", email), "course access revoke");
    return "revoked";
  }
  if (["active", "test"].includes(current)) {
    check(await client.from("course_access").update({ status: "revoked", updated_at: now }).eq("email", email), "course access revoke");
    return "revoked";
  }
  return "unchanged (" + current + ")";
}

async function handlePaymentEvent(event: Record<string, unknown>): Promise<Response> {
  const type = String(event.type || "");
  const obj = ((event.data as Record<string, unknown>)?.object || {}) as Record<string, unknown>;
  const paymentIntent = idOf(obj.payment_intent);
  if (!paymentIntent) return ok({ ignored: "no payment_intent", type });

  const client = db();
  const now = new Date().toISOString();
  const { data: orders, error: orderErr } = await client
    .from("orders")
    .select("id, email, first_name, items, amount_cents, status, status_before_dispute, dispute_id, stripe_session_id")
    .eq("stripe_payment_intent", paymentIntent)
    .order("created_at", { ascending: true })
    .limit(1);
  check({ error: orderErr }, "order lookup");
  const order = orders?.[0];

  if (!order) return ok({ ignored: "order not found", type, payment_intent: paymentIntent });
  const items: string[] = Array.isArray(order.items) ? order.items : [];
  const email = String(order.email || "");

  if (type === "charge.refunded") {
    const amountTotal = typeof obj.amount === "number" ? obj.amount : (order.amount_cents ?? 0);
    const amountRefunded = typeof obj.amount_refunded === "number" ? obj.amount_refunded : 0;
    const fullRefund = obj.refunded === true || (amountTotal > 0 && amountRefunded >= amountTotal);
    const nextStatus = fullRefund ? "refunded" : "partially_refunded";

    check(await client.from("orders").update({
      refunded_amount_cents: amountRefunded,
      status: nextStatus,
      payment_event_at: now,
    }).eq("id", order.id), "order refund update");

    let courseAction = "not a course order";
    if (fullRefund && items.includes("remote_mpa_course")) {
      courseAction = await syncCourseAccess(client, email, now);
    }
    if (items.includes("agency_setup")) {
      check(await client.from("agency_orders")
        .update(fullRefund
          ? { status: "cancelled", refunded_amount_cents: amountRefunded, updated_at: now }
          : { refunded_amount_cents: amountRefunded, updated_at: now })
        .eq("stripe_payment_intent", paymentIntent), "agency order refund update");
    }

    try {
      await sendEmail(
        ADMIN_EMAIL,
        (fullRefund ? "Full refund processed: " : "Partial refund processed: ") + (order.email || paymentIntent),
        "<div style=\"font-family:Arial,sans-serif;font-size:15px\"><h2>" + (fullRefund ? "Full Refund" : "Partial Refund") + "</h2><p><strong>Buyer:</strong> " + esc(order.email || "-") + "<br><strong>Items:</strong> " + esc(items.join(", ") || "-") + "<br><strong>Refunded:</strong> " + esc(fmtUsd(amountRefunded)) + " of " + esc(fmtUsd(amountTotal)) + "<br><strong>Access action:</strong> " + (fullRefund ? "Revoked for this order" : "Kept active (partial refund)") + (items.includes("remote_mpa_course") ? "<br><strong>Course access:</strong> " + esc(courseAction) : "") + "</p></div>",
      );
    } catch (e) {
      console.error("refund alert failed", String(e).slice(0, 200));
    }
    return ok({ handled: type, full_refund: fullRefund, order_id: order.id, course_access: courseAction });
  }

  // Dispute events: charge.dispute.created, charge.dispute.updated, charge.dispute.closed
  const disputeId = String(obj.id || "");
  const disputeStatus = String(obj.status || "");
  const closedInOurFavor = disputeStatus === "won" || disputeStatus === "warning_closed";
  const isClosed = type === "charge.dispute.closed" || closedInOurFavor || disputeStatus === "lost";

  if (isClosed) {
    const won = closedInOurFavor;
    const nextOrderStatus = won ? (order.status_before_dispute || "paid") : "dispute_lost";
    check(await client.from("orders").update({
      status: nextOrderStatus,
      dispute_id: disputeId || null,
      dispute_status: disputeStatus || null,
      payment_event_at: now,
    }).eq("id", order.id), "order dispute close update");

    let courseAction = "not a course order";
    if (items.includes("remote_mpa_course")) {
      courseAction = await syncCourseAccess(client, email, now);
    }
    if (items.includes("agency_setup")) {
      const { data: ao } = await client.from("agency_orders").select("status_before_dispute").eq("stripe_payment_intent", paymentIntent).maybeSingle();
      check(await client.from("agency_orders").update({
        status: won ? (ao?.status_before_dispute || "paid_awaiting_intake") : "cancelled",
        dispute_id: disputeId || null,
        dispute_status: disputeStatus || null,
        updated_at: now,
      }).eq("stripe_payment_intent", paymentIntent), "agency dispute close update");
    }

    try {
      await sendEmail(
        ADMIN_EMAIL,
        "Stripe dispute closed (" + disputeStatus + "): " + (order.email || paymentIntent),
        "<div style=\"font-family:Arial,sans-serif;font-size:15px\"><h2>Stripe Dispute Closed (" + esc(disputeStatus) + ")</h2><p><strong>Buyer:</strong> " + esc(order.email || "-") + "<br><strong>Items:</strong> " + esc(items.join(", ") || "-") + "<br><strong>Dispute ID:</strong> " + esc(disputeId) + "<br><strong>Access action:</strong> " + (won ? "Restored" : "Revoked") + (items.includes("remote_mpa_course") ? "<br><strong>Course access:</strong> " + esc(courseAction) : "") + "</p></div>",
      );
    } catch (e) {
      console.error("dispute closed alert failed", String(e).slice(0, 200));
    }
    return ok({ handled: type, dispute_status: disputeStatus, order_id: order.id, course_access: courseAction });
  }

  // charge.dispute.created or charge.dispute.updated while still open.
  // A late "updated" must not reopen a dispute that already closed as lost or a refunded order.
  if (["dispute_lost", "refunded"].includes(order.status)) {
    return ok({ ignored: "order already closed", type, order_status: order.status });
  }
  check(await client.from("orders").update({
    status_before_dispute: order.status === "disputed" ? (order.status_before_dispute || "paid") : (order.status || "paid"),
    status: "disputed",
    dispute_id: disputeId || null,
    dispute_status: disputeStatus || null,
    payment_event_at: now,
  }).eq("id", order.id), "order dispute update");

  let courseAction = "not a course order";
  if (items.includes("remote_mpa_course")) {
    courseAction = await syncCourseAccess(client, email, now);
  }
  if (items.includes("agency_setup")) {
    const { data: ao } = await client.from("agency_orders").select("status, status_before_dispute").eq("stripe_payment_intent", paymentIntent).maybeSingle();
    if (ao && ao.status !== "cancelled") {
      // "cancelled" blocks the intake form; the prior status is restored if the dispute is won.
      check(await client.from("agency_orders").update({
        status_before_dispute: ao.status_before_dispute || ao.status || "paid_awaiting_intake",
        status: "cancelled",
        dispute_id: disputeId || null,
        dispute_status: disputeStatus || null,
        updated_at: now,
      }).eq("stripe_payment_intent", paymentIntent), "agency dispute update");
    }
  }

  try {
    await sendEmail(
      ADMIN_EMAIL,
      "Stripe dispute opened (" + disputeStatus + "): " + (order.email || paymentIntent),
      "<div style=\"font-family:Arial,sans-serif;font-size:15px\"><h2>Stripe Dispute Alert (" + esc(type) + ")</h2><p><strong>Buyer:</strong> " + esc(order.email || "-") + "<br><strong>Items:</strong> " + esc(items.join(", ") || "-") + "<br><strong>Dispute ID:</strong> " + esc(disputeId) + "<br><strong>Status:</strong> " + esc(disputeStatus) + "<br><strong>Access action:</strong> Suspended pending resolution</p></div>",
    );
  } catch (e) {
    console.error("dispute alert failed", String(e).slice(0, 200));
  }
  return ok({ handled: type, dispute_status: disputeStatus, order_id: order.id, course_access: courseAction });
}
