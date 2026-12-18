// Done-For-You agency setup ($67 one-time): checkout, purchase gate, intake, admin queue.
// Purchase first, then the thank-you/intake page. Form is only presented to a
// signed-in course member with a paid agency order (verified via webhook-created
// row, or by retrieving the Stripe session server-side if the webhook lags).
// Never collect passwords: account access is by invite/collaborator only.
import { clean, cors, db, esc, json } from "../_shared/http.ts";
import { cfg } from "../_shared/config.ts";
import { sendEmail } from "../_shared/brevo.ts";
import { MFM_BRANDING, MFM_STRIPE_VERSION } from "../_shared/stripe-branding.ts";

const JOIN = "https://join.mortgagefreemovement.com";
const PRICE_CENTS = 6700;
const PRODUCT = "Done For You Agency Setup — Mortgage Free Movement";
const ADMIN_EMAIL = "larrybeacham@gmail.com";
const STATUSES = ["paid_awaiting_intake", "intake_submitted", "in_progress", "awaiting_customer", "in_review", "delivered", "cancelled"];

async function authUser(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const r = await fetch(url + "/auth/v1/user", { headers: { apikey: anon, Authorization: "Bearer " + token } });
  if (!r.ok) return null;
  const u = await r.json().catch(() => ({}));
  const email = String(u.email || "").toLowerCase();
  return email ? { id: u.id as string, email, meta: u.user_metadata || {} } : null;
}

function orderNumber() {
  return "DFY-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" +
    Math.random().toString(36).slice(2, 7).toUpperCase();
}

async function ownOrder(client: ReturnType<typeof db>, email: string) {
  const { data } = await client.from("agency_orders").select("*")
    .eq("email", email).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data;
}

function publicOrder(o: Record<string, unknown> | null) {
  if (!o) return null;
  return {
    order_number: o.order_number, status: o.status, amount_cents: o.amount_cents,
    paid_at: o.paid_at, intake_submitted_at: o.intake_submitted_at,
    intake: o.intake || null, delivered_at: o.delivered_at,
    delivered_site_url: o.delivered_site_url || null,
    completion_email_sent_at: o.completion_email_sent_at || null,
  };
}

// If the webhook has not landed yet, verify the Stripe session directly.
async function claimSession(client: ReturnType<typeof db>, user: { id: string; email: string }, sessionId: string) {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;
  const key = await cfg("STRIPE_SECRET_KEY");
  if (!key) return null;
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions/" + encodeURIComponent(sessionId), {
    headers: { Authorization: "Bearer " + key },
  });
  if (!r.ok) return null;
  const s = await r.json().catch(() => ({}));
  const meta = s.metadata || {};
  const email = String(s.customer_details?.email || s.customer_email || meta.email || "").toLowerCase();
  if (meta.app !== "mfm" || meta.kind !== "agency_setup" || s.payment_status !== "paid" || email !== user.email) return null;
  const existing = await ownOrder(client, user.email);
  if (existing && existing.stripe_session_id === sessionId) return existing;
  const row = {
    order_number: orderNumber(), email: user.email, user_id: user.id,
    first_name: clean(meta.first_name, 80) || null,
    stripe_session_id: sessionId,
    stripe_payment_intent: typeof s.payment_intent === "string" ? s.payment_intent : null,
    amount_cents: s.amount_total ?? PRICE_CENTS,
    status: "paid_awaiting_intake", paid_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await client.from("agency_orders").insert(row).select("*").maybeSingle();
  if (error) return await ownOrder(client, user.email);
  return data;
}

const REQUIRED: [string, string][] = [
  ["full_name", "your full name"],
  ["contact_email", "a contact email"], ["phone", "a phone number"],
  ["support_email", "the support email shown to buyers"],
  ["postal_address", "your business mailing address"],
  ["domain_status", "your domain choice"],
  ["ryu_appointment_link", "your RYU appointment link"],
  ["stripe_status", "your Stripe status"], ["github_status", "your GitHub status"],
  ["supabase_status", "your Supabase status"], ["brevo_status", "your Brevo status"],
  ["acknowledge_no_passwords", "the no-passwords acknowledgment"],
  ["acknowledge_own_accounts", "the own-accounts acknowledgment"],
  ["acknowledge_replicated_setup", "the client-owned clone acknowledgment"],
  ["acknowledge_refund_policy", "the $67 refund-policy acknowledgment"],
  ["acknowledge_ryu_link_tested", "confirmation that you tested your exact RYU homeowner link"],
  ["forwarding_destination", "the existing inbox your support email should forward to"],
  ["existing_domain_email", "whether your domain already receives email"],
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validRyuLink(value: string) {
  try {
    const u = new URL(value);
    const host = u.hostname.toLowerCase();
    const ryuHost = host === "replaceyouruniversity.com" || host.endsWith(".replaceyouruniversity.com") ||
      host === "ryupartners.com" || host.endsWith(".ryupartners.com");
    const tracked = !!(u.searchParams.get("sourceId") || u.searchParams.get("linkId"));
    return u.protocol === "https:" && ryuHost && tracked;
  } catch { return false; }
}
function statusEmail(order: Record<string, unknown>, status: string, siteUrl: string, notes: string) {
  const intake = (order.intake && typeof order.intake === "object") ? order.intake as Record<string, string> : {};
  const first = esc(String(intake.full_name || order.first_name || "there").split(" ")[0] || "there");
  const num = esc(String(order.order_number || ""));
  const shell = (inner: string) => `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#1a2533;max-width:600px;margin:0 auto">
    <div style="background:#0d1b2e;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0"><strong>Mortgage Free <span style="color:#f5a300">Movement</span></strong></div>
    <div style="border:1px solid #dde5ef;border-top:0;border-radius:0 0 12px 12px;padding:22px">${inner}
    <p>Larry Beacham<br>Mortgage Free Movement<br>hello@mortgagefreemovement.com</p></div></div>`;
  if (status === "delivered") {
    return { subject: "Your Done For You site is ready — order " + String(order.order_number || ""),
      html: shell(`<p>Hi ${first},</p><p><strong>Your Done For You site is ready.</strong> Order <strong>${num}</strong> is complete and tested end to end.</p>
      <p style="margin:22px 0"><a href="${esc(siteUrl)}" style="background:#f5a300;color:#1a1200;text-decoration:none;font-weight:800;padding:14px 24px;border-radius:10px;display:inline-block">Open my live site</a></p>
      <p>Your live site: <a href="${esc(siteUrl)}">${esc(siteUrl)}</a></p>
      <p><strong>How your buyers receive their purchase:</strong> they pay through your Stripe account, then our system emails them a private access-page link. The ebook downloads as a PDF from that page; the audiobook can be played chapter by chapter or downloaded; companion-course lessons stream on the same private page with worksheets. Buyers only see what they paid for, and you never email files by hand.</p>
      <p>Your exact RYU homeowner link is connected in your finished book QR codes, site, checkout, thank-you page, and buyer emails, so homeowners track back to you.</p>
      ${notes ? `<p><strong>Handover note:</strong> ${esc(notes)}</p>` : ""}
      <p>Please open your site, click through it like a homeowner, and reply to this email or use live chat if anything looks wrong. You own every account and may remove our invite access at any time.</p>`) };
  }
  const copy: Record<string, [string, string]> = {
    in_progress: ["Your agency setup is in progress", "We have started building your site on your own accounts. Please allow up to <strong>2 business days</strong> from when your intake, account invites, verified RYU link, and Stripe activation were all complete. We will email you the moment it is ready."],
    awaiting_customer: ["We need one thing to keep your agency setup moving", "Your build is paused while we wait on something only you can complete — usually an account invite, Stripe verification, or an approval. Please check your recent email from us and reply if you are unsure what is needed. The 2-business-day completion window resumes once we have it."],
    in_review: ["Your agency setup is in final review", "Your site is built and in final end-to-end testing. Nothing goes live and no DNS changes are made without your approval. We will email you as soon as it is ready."],
    intake_submitted: ["Your agency setup order is in the queue", "We have your intake. Watch for the exact account-invite steps, and complete any Stripe verification only you can do. Once intake, invites, verified RYU link, and Stripe activation are complete, allow up to <strong>2 business days</strong> for completion. You will receive an email when your site is ready."],
  };
  const c = copy[status];
  if (!c) return null;
  return { subject: c[0] + " — order " + String(order.order_number || ""),
    html: shell(`<p>Hi ${first},</p><p>${c[1]}</p><p>Order: <strong>${num}</strong>. Never send us passwords — account access is by invite only.</p>`) };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* empty */ }
  const action = clean(body.action, 40) || "status";

  if (action === "dry_run") {
    return json({ ok: true, dry_run: true, product: PRODUCT, amount_cents: PRICE_CENTS, currency: "usd",
      success_url: JOIN + "/agency-intake.html?session_id={CHECKOUT_SESSION_ID}",
      payments_enabled: (await cfg("STRIPE_ENABLED")) === "true" }, 200, origin);
  }

  const user = await authUser(req);
  if (!user) return json({ ok: false, error: "Please sign in with your course account.", code: "sign_in" }, 401, origin);
  const client = db();
  const { data: access } = await client.from("course_access").select("status").eq("email", user.email).maybeSingle();
  const isAdmin = user.email === ADMIN_EMAIL;
  if (!isAdmin && (!access || !["active", "test"].includes(access.status))) {
    return json({ ok: false, error: "Agency setup is for enrolled MPSs. Sign in with your enrollment email.", code: "no_access" }, 403, origin);
  }

  if (action === "status") {
    let order = await ownOrder(client, user.email);
    const sid = clean(body.session_id, 120);
    if ((!order || order.status === "cancelled") && sid) order = await claimSession(client, user, sid);
    return json({ ok: true, email: user.email, is_admin: isAdmin, order: publicOrder(order) }, 200, origin);
  }

  if (action === "create_checkout") {
    const existing = await ownOrder(client, user.email);
    if (existing && existing.status !== "cancelled") {
      return json({ ok: true, already_purchased: true, order: publicOrder(existing),
        url: JOIN + "/agency-intake.html" }, 200, origin);
    }
    if ((await cfg("STRIPE_ENABLED")) !== "true") return json({ ok: false, error: "Payments are switched off." }, 403, origin);
    const key = await cfg("STRIPE_SECRET_KEY");
    if (!key) return json({ ok: false, error: "Checkout is not configured yet." }, 503, origin);
    const first = clean(user.meta.first_name, 80);
    const params: Record<string, string> = {
      mode: "payment", customer_creation: "always", customer_email: user.email,
      success_url: JOIN + "/agency-intake.html?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: JOIN + "/agency-checkout.html",
      "payment_intent_data[description]": PRODUCT,
      "payment_intent_data[metadata][app]": "mfm",
      "payment_intent_data[metadata][kind]": "agency_setup",
      "metadata[app]": "mfm", "metadata[kind]": "agency_setup",
      "metadata[email]": user.email, "metadata[first_name]": first,
      "custom_text[submit][message]": "Refund policy: once your site has been built, the $67 Done-For-You fee is non-refundable, because custom setup work has been performed specifically for your business and accounts, and that completed work cannot be returned or resold.",
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][unit_amount]": String(PRICE_CENTS),
      "line_items[0][price_data][product_data][name]": PRODUCT,
      "line_items[0][price_data][product_data][description]":
        "Optional one-time setup on your own accounts, tested end to end before handover. After payment you will complete a short intake form. No income or sales are guaranteed.",
      ...MFM_BRANDING,
    };
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/x-www-form-urlencoded", "Stripe-Version": MFM_STRIPE_VERSION },
      body: new URLSearchParams(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) return json({ ok: false, error: "Checkout could not start. Please try again." }, 502, origin);
    return json({ ok: true, url: data.url }, 200, origin);
  }

  if (action === "submit_intake") {
    let order = await ownOrder(client, user.email);
    const sid = clean(body.session_id, 120);
    if ((!order || order.status === "cancelled") && sid) order = await claimSession(client, user, sid);
    if (!order || order.status === "cancelled") {
      return json({ ok: false, error: "We could not find a paid agency-setup order for this account. Purchase first, then complete this form.", code: "not_purchased" }, 403, origin);
    }
    const raw = (body.intake && typeof body.intake === "object") ? body.intake as Record<string, unknown> : {};
    const intake: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (!k.startsWith("acknowledge_") && /password|secret|token|seed|private.?key/i.test(k)) continue; // never store credentials (acknowledgment flags are not credentials)
      intake[k.slice(0, 60)] = clean(v, 2000);
    }
    for (const [field, label] of REQUIRED) {
      if (!intake[field] || intake[field] === "false") {
        return json({ ok: false, error: "Please provide " + label + ".", field }, 400, origin);
      }
    }
    if (intake.domain_status !== "free_github" && !intake.domain) {
      return json({ ok: false, error: "Please provide your domain, or choose the free GitHub Pages address.", field: "domain" }, 400, origin);
    }
    if (!validRyuLink(intake.ryu_appointment_link)) {
      return json({ ok: false, error: "Paste your exact tracked RYU homeowner link — it must be an https replaceyouruniversity.com or ryupartners.com link with its tracking (sourceId/linkId) still attached. Do not shorten or edit it.", field: "ryu_appointment_link" }, 400, origin);
    }
    for (const f of ["contact_email", "support_email", "forwarding_destination"]) {
      if (!EMAIL_RE.test(intake[f] || "")) return json({ ok: false, error: "Please provide a valid email for " + f.replace(/_/g, " ") + ".", field: f }, 400, origin);
    }
    if (intake.domain && !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(intake.domain.trim())) {
      return json({ ok: false, error: "Please provide the domain only, like yournamebooks.com — no https:// and no page path.", field: "domain" }, 400, origin);
    }
    const accountIds: [string, string, string][] = [
      ["stripe_status", "stripe_email", "your Stripe account email"],
      ["github_status", "github_username", "your GitHub username"],
      ["supabase_status", "supabase_email", "your Supabase account email"],
      ["brevo_status", "brevo_email", "your Brevo account email"],
    ];
    for (const [statusField, idField, label] of accountIds) {
      if (!/not created/i.test(intake[statusField] || "") && !intake[idField]) {
        return json({ ok: false, error: "Please provide " + label + " so we can send the right invite.", field: idField }, 400, origin);
      }
    }
    if (intake.domain_status === "free_github" && !intake.github_username) {
      return json({ ok: false, error: "The free address lives in your GitHub account — create it first and provide your GitHub username.", field: "github_username" }, 400, origin);
    }
    const now = new Date().toISOString();
    const { data: updated, error } = await client.from("agency_orders").update({
      intake, intake_submitted_at: now,
      status: order.status === "paid_awaiting_intake" ? "intake_submitted" : order.status,
      user_id: user.id, updated_at: now,
    }).eq("id", order.id).select("*").maybeSingle();
    if (error || !updated) return json({ ok: false, error: "Could not save your intake. Please try again." }, 500, origin);

    const summary = Object.entries(intake).map(([k, v]) =>
      `<tr><td style="padding:4px 10px 4px 0"><strong>${esc(k)}</strong></td><td style="padding:4px 0">${esc(v)}</td></tr>`).join("");
    const adminHtml = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">
      <h2>New agency setup order ${esc(updated.order_number)}</h2>
      <p>${esc(intake.full_name)} (${esc(user.email)}) paid $67 and submitted intake. It is now in the order queue.</p>
      <p><a href="${JOIN}/agency-admin.html">Open the agency order queue</a></p>
      <table>${summary}</table>
      <p>No passwords were collected. Account access is by invite/collaborator only.</p></div>`;
    const buyerHtml = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">
      <p>Hi ${esc(intake.full_name.split(" ")[0] || "there")},</p>
      <p>Thank you — your Done For You agency setup order <strong>${esc(updated.order_number)}</strong> is in the queue and we have your details.</p>
      <p>Next: watch for an email from us with the exact account invites we need (GitHub, Supabase, Brevo, Stripe, and DNS/delegate access if you chose your own domain). <strong>Never send us your passwords</strong> — access is by invite only, and you keep ownership of every account.</p>
      <p><strong>Timeline:</strong> once your intake, account invites, verified RYU link, and Stripe activation are all complete, please allow up to <strong>2 business days</strong> for us to finish your order. You will receive an email when your site is ready, with your live link and next steps. Nothing goes live and no DNS changes without your approval.</p>
      <p>Larry Beacham<br>Mortgage Free Movement</p></div>`;
    const [a, b] = await Promise.all([
      sendEmail(ADMIN_EMAIL, "New agency setup order " + updated.order_number + " — intake submitted", adminHtml),
      sendEmail(user.email, "Your agency setup order " + updated.order_number + " is in the queue", buyerHtml),
    ]);
    return json({ ok: true, order: publicOrder(updated), emails: { admin: a.ok, buyer: b.ok } }, 200, origin);
  }

  if (action === "admin_list" || action === "admin_update") {
    if (!isAdmin) return json({ ok: false, error: "Admin only." }, 403, origin);
    if (action === "admin_list") {
      const { data } = await client.from("agency_orders").select("*")
        .order("created_at", { ascending: true }).limit(200);
      return json({ ok: true, orders: data || [] }, 200, origin);
    }
    const id = clean(body.id, 60);
    const status = clean(body.status, 40);
    if (!id || !STATUSES.includes(status)) return json({ ok: false, error: "Pick a valid status." }, 400, origin);
    const { data: before } = await client.from("agency_orders").select("*").eq("id", id).maybeSingle();
    if (!before) return json({ ok: false, error: "Order not found." }, 404, origin);
    const siteUrl = clean(body.delivered_site_url, 500) || String(before.delivered_site_url || "");
    const handover = clean(body.handover_notes, 2000);
    if (status === "delivered") {
      try { const u = new URL(siteUrl); if (u.protocol !== "https:") throw new Error("https"); }
      catch { return json({ ok: false, error: "Enter the customer's live https site URL before marking delivered — the ready email links to it.", field: "delivered_site_url" }, 400, origin); }
    }
    const patch: Record<string, unknown> = { status, updated_at: new Date().toISOString(),
      admin_notes: clean(body.admin_notes, 4000) || null };
    if (siteUrl) patch.delivered_site_url = siteUrl;
    if (status === "delivered" && !before.delivered_at) patch.delivered_at = new Date().toISOString();
    const { data, error } = await client.from("agency_orders").update(patch).eq("id", id).select("*").maybeSingle();
    if (error || !data) return json({ ok: false, error: "Could not update that order." }, 500, origin);
    // Customer status/ready email: on status change, or explicit resend.
    const resend = body.resend_email === true;
    let emailResult: { ok: boolean; skipped?: string; messageId?: string } = { ok: false, skipped: "no_change" };
    const alreadySent = status === "delivered" && !!before.completion_email_sent_at;
    if ((status !== before.status || resend) && !(alreadySent && !resend)) {
      const mail = statusEmail(data, status, siteUrl, handover);
      if (mail) {
        const sent = await sendEmail(String(data.email), mail.subject, mail.html);
        emailResult = { ok: sent.ok, messageId: sent.messageId };
        if (sent.ok && status === "delivered") {
          await client.from("agency_orders").update({ completion_email_sent_at: new Date().toISOString(),
            completion_email_message_id: sent.messageId || null }).eq("id", id);
        }
      } else emailResult = { ok: false, skipped: "no_template" };
    }
    return json({ ok: true, order: data, email: emailResult }, 200, origin);
  }

  return json({ ok: false, error: "Unknown action." }, 400, origin);
});
