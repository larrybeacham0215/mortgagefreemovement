// Done-For-You agency setup ($67 one-time): checkout, purchase gate, intake, admin queue.
// Purchase first, then the thank-you/intake page. Form is only presented to a
// signed-in course member with a paid agency order (verified via webhook-created
// row, or by retrieving the Stripe session server-side if the webhook lags).
// Never collect passwords: account access is by invite/collaborator only.
import { clean, cors, db, esc, json } from "../_shared/http.ts";
import { cfg } from "../_shared/config.ts";
import { sendEmail } from "../_shared/brevo.ts";
import { MFM_BRANDING, MFM_STRIPE_VERSION } from "../_shared/stripe-branding.ts";
import { stripeSecretKey } from "../_shared/stripe.ts";

const JOIN = "https://join.mortgagefreemovement.com";
const PRICE_CENTS = 6700;
const PRODUCT = "Done For You Agency Setup - Mortgage Free Movement";
const ADMIN_EMAIL = "larrybeacham@gmail.com";
const STATUSES = ["paid_awaiting_intake", "awaiting_accounts", "intake_submitted", "ready_to_build", "in_progress", "awaiting_customer", "in_review", "delivered", "cancelled"];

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
  const key = await stripeSecretKey();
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
    return { subject: "🎉 Your site is live, " + String(intake.full_name || order.first_name || "there").split(" ")[0] + ", come take a look",
      html: shell(`<h1 style="font-size:26px;line-height:1.2;margin:0 0 14px;color:#0d1b2e">Your site is ready, ${first}! 🎉</h1><p>Great news, your Done-For-You site is built, tested end to end, and ready for you. Order <strong>${num}</strong> is complete.</p>
      <p style="margin:22px 0"><a href="${esc(siteUrl)}" style="background:#f5a300;color:#1a1200;text-decoration:none;font-weight:800;padding:14px 24px;border-radius:10px;display:inline-block">Open my live site</a></p>
      <p>Your live site: <a href="${esc(siteUrl)}">${esc(siteUrl)}</a></p>
      <p><strong>How your buyers receive their purchase:</strong> they pay through your Stripe account, then our system emails them a private access-page link. The ebook downloads as a PDF from that page; the audiobook can be played chapter by chapter or downloaded; companion-course lessons stream on the same private page with worksheets. Buyers only see what they paid for, and you never email files by hand.</p>
      <p>Your exact RYU homeowner link is connected in your finished book QR codes, site, checkout, thank-you page, and buyer emails, so homeowners track back to you.</p>
      ${notes ? `<p><strong>Handover note:</strong> ${esc(notes)}</p>` : ""}
      <p>Please open your site, click through it like a homeowner, and reply to this email or use live chat if anything looks wrong. You own every account and may remove our invite access at any time.</p>`) };
  }
  const copy: Record<string, [string, string, string]> = {
    in_progress: ["Good news, we're building your site now", "We're building your site now", "We have started building your site on your own accounts. Please allow up to <strong>2 business days</strong> from when your intake, account invites, verified RYU link, and Stripe activation were all complete. We will email you the moment it is ready."],
    awaiting_customer: ["Quick pause, we need one thing from you to keep building", "We need one thing from you", "We need one more item from you to continue. Please check our most recent email from hello@mortgagefreemovement.com, which lists only the remaining verified items and includes visual instructions. The 2-business-day completion window resumes once we have it."],
    in_review: ["Almost there, your site is in final testing", "Almost there, final testing", "Your site is built and in final end-to-end testing. Nothing goes live and no DNS changes are made without your approval. We will email you as soon as it is ready."],
    intake_submitted: ["Got it, your form is in and your build is in line", "Your form is in, you're in line", "We have your intake. Watch for the exact account-invite steps, and complete any Stripe verification only you can do. Once intake, invites, verified RYU link, and Stripe activation are complete, allow up to <strong>2 business days</strong> for completion. You will receive an email when your site is ready."],
  };
  const c = copy[status];
  if (!c) return null;
  return { subject: c[0],
    html: shell(`<h1 style="font-size:26px;line-height:1.2;margin:0 0 14px;color:#0d1b2e">${c[1]}</h1><p>Hi ${first},</p><p style="background:#f7efe6;border:1px solid #d8b08c;border-radius:8px;padding:12px 14px;color:#1a2533"><strong>We are here to help.</strong> If any screen looks different, don't google it or try to troubleshoot. Just reply with a screenshot, or reply to set up a 10-minute live screen-share, and we'll take care of it with you.</p><p>${c[2]}</p><p>Order: <strong>${num}</strong>. Never send us passwords. Account access is by invite only.</p>`) };
}

// ===== 2-step guided onboarding (added 2026-12-18) =====
// Step 1 "Lock in your build" saves the details the buyer already knows.
// Step 2 checklist saves each account as they go (status awaiting_accounts).
// "All 4 done" flips the order to ready_to_build and alerts Larry.
// Everything lives in the existing agency_orders.intake jsonb: no schema change.
const BUILDER_EMAIL = "hello@mortgagefreemovement.com";
const BUILDER_GITHUB = "larrybeacham0215";
const FLOW_STATUSES = ["awaiting_accounts", "ready_to_build"];
const LOCKED_STATUSES = ["in_progress", "awaiting_customer", "in_review", "delivered"];
const ACCOUNT_KEYS = ["github", "supabase", "brevo", "stripe"] as const;
const ACCOUNT_LABELS: Record<string, string> = { github: "GitHub", supabase: "Supabase", brevo: "Brevo", stripe: "Stripe" };
const READY_STATE: Record<string, string> = { github: "done_invited", supabase: "done_invited", brevo: "done_invited", stripe: "activated_invited" };
const CHECKLIST_STATES: Record<string, string[]> = {
  github: ["not_started", "need_help", "done_invited"],
  supabase: ["not_started", "need_help", "done_invited"],
  brevo: ["not_started", "need_help", "done_invited"],
  stripe: ["not_started", "verification_pending", "need_help", "activated_invited"],
};
const STATE_TEXT: Record<string, string> = {
  not_started: "Not started", need_help: "Created, need help inviting", done_invited: "Done and invited",
  verification_pending: "Created, verification pending", activated_invited: "Activated and invited",
};
const STEP1_FIELDS = ["full_name", "business_name", "legal_name", "contact_email", "phone", "postal_address",
  "ryu_appointment_link", "acknowledge_ryu_link_tested", "domain_status", "domain", "registrar", "support_email",
  "forwarding_destination", "existing_domain_email", "acknowledge_no_passwords", "acknowledge_own_accounts",
  "acknowledge_replicated_setup", "acknowledge_refund_policy", "acknowledge_approvals", "acknowledge_no_guarantee"];
const ACKS = ["acknowledge_no_passwords", "acknowledge_own_accounts", "acknowledge_replicated_setup", "acknowledge_refund_policy"];

function intakeOf(o: Record<string, unknown> | null): Record<string, string> {
  return (o && o.intake && typeof o.intake === "object") ? { ...(o.intake as Record<string, string>) } : {};
}
function yes(v: unknown) { return v === "yes" || v === "true" || v === true; }
function accountReady(intake: Record<string, string>, k: string) {
  const id = k === "github" ? intake.github_username : intake[k + "_email"];
  return intake[k + "_checklist"] === READY_STATE[k] && !!id;
}
function checklistSummary(intake: Record<string, string>) {
  const ready = ACCOUNT_KEYS.filter((k) => accountReady(intake, k));
  return { ready_count: ready.length, missing: ACCOUNT_KEYS.filter((k) => !accountReady(intake, k)).map((k) => ACCOUNT_LABELS[k]) };
}
function emailShell(inner: string) {
  return '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#1a2533;max-width:600px;margin:0 auto">' +
    '<div style="background:#0d1b2e;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0"><strong>Mortgage Free <span style="color:#f5a300">Movement</span></strong></div>' +
    '<div style="border:1px solid #dde5ef;border-top:0;border-radius:0 0 12px 12px;padding:22px">' + inner +
    '<p>Larry Beacham<br>Mortgage Free Movement<br>hello@mortgagefreemovement.com</p></div></div>';
}
function detailsTable(intake: Record<string, string>) {
  const order = ["full_name", "business_name", "contact_email", "phone", "postal_address", "ryu_appointment_link",
    "domain_status", "domain", "registrar", "support_email", "forwarding_destination", "existing_domain_email",
    "github_username", "github_checklist", "supabase_email", "supabase_checklist", "brevo_email", "brevo_checklist",
    "stripe_email", "stripe_checklist", "help_notes", "notes"];
  const keys = [...order.filter((k) => intake[k]), ...Object.keys(intake).filter((k) => !order.includes(k) && intake[k] && !k.startsWith("acknowledge_") && !k.endsWith("_at") && k !== "flow_version")];
  return "<table>" + keys.map((k) => '<tr><td style="padding:4px 10px 4px 0;vertical-align:top"><strong>' + esc(k.replace(/_/g, " ")) +
    '</strong></td><td style="padding:4px 0">' + esc(STATE_TEXT[intake[k]] && k.endsWith("_checklist") ? STATE_TEXT[intake[k]] : intake[k]) + "</td></tr>").join("") + "</table>";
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
    const key = await stripeSecretKey();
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
      return json({ ok: false, error: "Paste your exact tracked RYU homeowner link, it must be an https replaceyouruniversity.com or ryupartners.com link with its tracking (sourceId/linkId) still attached. Do not shorten or edit it.", field: "ryu_appointment_link" }, 400, origin);
    }
    for (const f of ["contact_email", "support_email", "forwarding_destination"]) {
      if (!EMAIL_RE.test(intake[f] || "")) return json({ ok: false, error: "Please provide a valid email for " + f.replace(/_/g, " ") + ".", field: f }, 400, origin);
    }
    if (intake.domain && !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(intake.domain.trim())) {
      return json({ ok: false, error: "Please provide the domain only, like yournamebooks.com (no https:// and no page path).", field: "domain" }, 400, origin);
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
      return json({ ok: false, error: "The free address lives in your GitHub account. Create it first and provide your GitHub username.", field: "github_username" }, 400, origin);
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
      <h2>Intake received, ${esc(intake.full_name)}'s $67 site build is ready to start</h2>
      <p>${esc(intake.full_name)} (${esc(user.email)}) paid $67 and completed the order form. Order ${esc(updated.order_number)} is in the queue.</p>
      <p><a href="${JOIN}/agency-admin.html">Open the agency order queue</a></p>
      <table>${summary}</table>
      <p>No passwords were collected. Account access is by invite/collaborator only.</p></div>`;
    const buyerHtml = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#1a2533;max-width:600px;margin:0 auto">
      <div style="background:#0d1b2e;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0"><strong>Mortgage Free <span style="color:#f5a300">Movement</span></strong></div>
      <div style="border:1px solid #dde5ef;border-top:0;border-radius:0 0 12px 12px;padding:22px">
      <h1 style="font-size:26px;line-height:1.2;margin:0 0 14px;color:#0d1b2e">Your form is in, you're in line</h1>
      <p>Hi ${esc(intake.full_name.split(" ")[0] || "there")},</p><p style="background:#f7efe6;border:1px solid #d8b08c;border-radius:8px;padding:12px 14px;color:#1a2533"><strong>We are here to help.</strong> If any screen looks different, don't google it or try to troubleshoot. Just reply with a screenshot, or reply to set up a 10-minute live screen-share, and we'll take care of it with you.</p>
      <p>Thank you, we have your details, and your Done-For-You site build (order <strong>${esc(updated.order_number)}</strong>) is officially in line.</p>
      <p>Next: watch for an email from us with the exact account invites we need (GitHub, Supabase, Brevo, Stripe, and DNS/delegate access if you chose your own domain). <strong>Never send us your passwords</strong>, access is by invite only, and you keep ownership of every account.</p>
      <p><strong>Timeline:</strong> once your intake, account invites, verified RYU link, and Stripe activation are all complete, please allow up to <strong>2 business days</strong> for us to finish your order. You will receive an email when your site is ready, with your live link and next steps. Nothing goes live and no DNS changes without your approval.</p>
      <p>Larry Beacham<br>Mortgage Free Movement<br>hello@mortgagefreemovement.com</p></div></div>`;
    const [a, b] = await Promise.all([
      sendEmail(ADMIN_EMAIL, "Intake received, " + intake.full_name + "'s $67 site build is ready to start (" + updated.order_number + ")", adminHtml),
      sendEmail(user.email, "Got it, " + (intake.full_name.split(" ")[0] || "there") + ", your form is in and your build is in line", buyerHtml),
    ]);
    return json({ ok: true, order: publicOrder(updated), emails: { admin: a.ok, buyer: b.ok } }, 200, origin);
  }

  if (action === "save_step1" || action === "save_checklist" || action === "ready_to_build" || action === "resend_checklist_link") {
    let order = await ownOrder(client, user.email);
    const sid = clean(body.session_id, 120);
    if ((!order || order.status === "cancelled") && sid) order = await claimSession(client, user, sid);
    if (!order || order.status === "cancelled") {
      return json({ ok: false, error: "We could not find a paid Done-For-You order for this account. Purchase first, then complete these steps.", code: "not_purchased" }, 403, origin);
    }
    const prev = intakeOf(order);
    const raw = (body.intake && typeof body.intake === "object") ? body.intake as Record<string, unknown> : {};
    const now = new Date().toISOString();
    const intakeUrl = JOIN + "/agency-intake.html";

    if (action === "resend_checklist_link") {
      if (!prev.step1_saved_at) return json({ ok: false, error: "Save Step 1 first." }, 400, origin);
      const first = esc(String(prev.full_name || order.first_name || "there").split(" ")[0] || "there");
      const sent = await sendEmail(String(prev.contact_email || user.email), "Your Setup Checklist Link: order " + order.order_number,
        emailShell('<p>Hi ' + first + ',</p><p style="background:#f7efe6;border:1px solid #d8b08c;border-radius:8px;padding:12px 14px;color:#1a2533"><strong>We are here to help.</strong> If any screen looks different, don&#39;t google it or try to troubleshoot. Just reply with a screenshot, or reply to set up a 10-minute live screen-share, and we&#39;ll take care of it with you.</p><p>Here is your setup checklist link for Done-For-You order <strong>' + esc(order.order_number) + '</strong>. Open it on any device, sign in with your course email, and pick up right where you left off.</p>' +
          '<p style="margin:22px 0"><a href="' + intakeUrl + '" style="background:#f5a300;color:#1a1200;text-decoration:none;font-weight:800;padding:14px 24px;border-radius:10px;display:inline-block">Open my setup checklist</a></p>' +
          '<p>Never send us passwords. Account access is by invite only.</p>'));
      return json({ ok: true, email: sent.ok, order: publicOrder(order) }, 200, origin);
    }

    if (action === "save_step1") {
      const intake = { ...prev };
      for (const k of STEP1_FIELDS) {
        if (!(k in raw)) continue;
        if (k.startsWith("acknowledge_")) intake[k] = yes(raw[k]) ? "yes" : "false";
        else intake[k] = clean(raw[k], 2000);
      }
      // The simplified Step 1 no longer asks a hosting question: a missing choice means "no website name yet".
      if (!intake.domain_status) intake.domain_status = prev.domain_status || "free_github";
      if ("domain_ideas" in raw) intake.domain_ideas = clean(raw.domain_ideas, 500);
      if (intake.ryu_appointment_link) {
        let link = intake.ryu_appointment_link.trim().replace(/^[<"']+|[>"'.,]+$/g, "");
        if (link && !/^https?:\/\//i.test(link)) link = "https://" + link.replace(/^\/+/, "");
        intake.ryu_appointment_link = link.replace(/^http:\/\//i, "https://");
      }
      const need: [string, string][] = [["full_name", "your full name"], ["contact_email", "your contact email"],
        ["phone", "your phone number"], ["postal_address", "your mailing address"],
        ["ryu_appointment_link", "your RYU homeowner link (if you do not have one yet, use the RYU Partner sign-up button on the page)"]];
      for (const [f, label] of need) if (!intake[f]) return json({ ok: false, error: "Please provide " + label + ".", field: f }, 400, origin);
      if (!EMAIL_RE.test(intake.contact_email)) return json({ ok: false, error: "Please provide a valid contact email.", field: "contact_email" }, 400, origin);
      if (!["own_domain", "free_github", "register_domain"].includes(intake.domain_status)) {
        return json({ ok: false, error: "Please choose your domain option.", field: "domain_status" }, 400, origin);
      }
      if (!validRyuLink(intake.ryu_appointment_link)) {
        return json({ ok: false, error: "Paste your exact tracked RYU homeowner link. It must be an https replaceyouruniversity.com or ryupartners.com link with its tracking (sourceId/linkId) still attached. Do not shorten or edit it.", field: "ryu_appointment_link" }, 400, origin);
      }
      if (!yes(intake.acknowledge_ryu_link_tested)) {
        return json({ ok: false, error: "Please test your RYU link and tick the box confirming it opened with your tracking intact.", field: "acknowledge_ryu_link_tested" }, 400, origin);
      }
      if (intake.domain_status === "own_domain") {
        if (!intake.domain) return json({ ok: false, error: "Please provide your domain name.", field: "domain" }, 400, origin);
        intake.domain = intake.domain.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
        if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(intake.domain)) {
          return json({ ok: false, error: "Please provide the domain only, like yournamebooks.com, with no https:// and no page path.", field: "domain" }, 400, origin);
        }
        if (!intake.support_email) intake.support_email = intake.contact_email;
        if (!intake.forwarding_destination) intake.forwarding_destination = intake.contact_email;
        for (const f of ["support_email", "forwarding_destination"]) {
          if (!EMAIL_RE.test(intake[f] || "")) return json({ ok: false, error: "Please provide a valid email for " + f.replace(/_/g, " ") + ".", field: f }, 400, origin);
        }
        // No longer asked on the simplified Step 1. Default to "unsure" so we check before touching DNS.
        if (!intake.existing_domain_email) intake.existing_domain_email = "unsure";
      } else {
        // Free GitHub address or buying later: buyer-facing support email and forwarding default to the contact email.
        intake.support_email = intake.contact_email;
        intake.forwarding_destination = intake.contact_email;
        intake.existing_domain_email = intake.domain_status === "free_github" ? "free_github" : "no";
        if (intake.domain_status === "free_github") intake.domain = "";
      }
      for (const a of ACKS) if (!yes(intake[a])) return json({ ok: false, error: "Please tick all four acknowledgments.", field: a }, 400, origin);
      intake.flow_version = "2";
      const firstSave = !prev.step1_saved_at;
      intake.step1_saved_at = prev.step1_saved_at || now;
      intake.step1_updated_at = now;
      let status = String(order.status);
      if (status === "paid_awaiting_intake") status = "awaiting_accounts";
      const { data: updated, error } = await client.from("agency_orders").update({ intake, status, user_id: user.id, updated_at: now })
        .eq("id", order.id).select("*").maybeSingle();
      if (error || !updated) return json({ ok: false, error: "Could not save your details. Please try again." }, 500, origin);
      let emailed = false;
      if (firstSave || !prev.checklist_link_emailed_at) {
        const first = esc(String(intake.full_name || "there").split(" ")[0] || "there");
        const sent = await sendEmail(String(intake.contact_email || user.email), "Your Setup Checklist Link: order " + updated.order_number,
          emailShell('<p>Hi ' + first + ',</p><p style="background:#f7efe6;border:1px solid #d8b08c;border-radius:8px;padding:12px 14px;color:#1a2533"><strong>We are here to help.</strong> If any screen looks different, don&#39;t google it or try to troubleshoot. Just reply with a screenshot, or reply to set up a 10-minute live screen-share, and we&#39;ll take care of it with you.</p><p>Your details for Done-For-You order <strong>' + esc(updated.order_number) + '</strong> are saved. Nice work.</p>' +
            '<p><strong>Next: your 4-account checklist</strong> (GitHub, Supabase, Brevo, Stripe). Each card shows how to create the account and invite our build team. Your progress saves as you go, so you can stop and continue later, on your phone or a laptop.</p>' +
            '<p style="margin:22px 0"><a href="' + intakeUrl + '" style="background:#f5a300;color:#1a1200;text-decoration:none;font-weight:800;padding:14px 24px;border-radius:10px;display:inline-block">Open my setup checklist</a></p>' +
            '<p>Your 2-business-day build starts once all 4 accounts are created and our build team is invited. Never send us passwords. Account access is by invite only.</p>'));
        emailed = sent.ok;
        if (sent.ok) {
          intake.checklist_link_emailed_at = now;
          await client.from("agency_orders").update({ intake }).eq("id", order.id);
        }
      }
      return json({ ok: true, order: publicOrder({ ...updated, intake }), checklist: checklistSummary(intake), email_sent: emailed }, 200, origin);
    }

    // save_checklist and ready_to_build share the checklist merge.
    if (!prev.step1_saved_at && !order.intake_submitted_at) {
      return json({ ok: false, error: "Please save Step 1 (your details) first.", field: "step1" }, 400, origin);
    }
    const intake = { ...prev };
    for (const k of ACCOUNT_KEYS) {
      const st = k + "_checklist";
      const idf = k === "github" ? "github_username" : k + "_email";
      if (st in raw) {
        const v = clean(raw[st], 40);
        if (v && !CHECKLIST_STATES[k].includes(v)) return json({ ok: false, error: "Pick a valid status for " + ACCOUNT_LABELS[k] + ".", field: st }, 400, origin);
        intake[st] = v || "not_started";
      }
      if (idf in raw) {
        let v = clean(raw[idf], 200);
        if (k === "github") v = v.replace(/^@/, "").replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/.*$/, "");
        if (k === "github" && v && !/^[a-z0-9](?:[a-z0-9-]{0,38})$/i.test(v)) {
          return json({ ok: false, error: "Please enter your GitHub username only, like your-business-name.", field: idf }, 400, origin);
        }
        if (k !== "github" && v && !EMAIL_RE.test(v)) {
          return json({ ok: false, error: "Please enter the email you used for your " + ACCOUNT_LABELS[k] + " account.", field: idf }, 400, origin);
        }
        intake[idf] = v;
      }
    }
    if ("help_notes" in raw) intake.help_notes = clean(raw.help_notes, 2000);
    intake.flow_version = intake.flow_version || "2";
    intake.checklist_updated_at = now;
    const summary = checklistSummary(intake);

    if (action === "save_checklist") {
      let status = String(order.status);
      if (status === "paid_awaiting_intake" || status === "intake_submitted") status = "awaiting_accounts";
      const { data: updated, error } = await client.from("agency_orders").update({ intake, status, updated_at: now })
        .eq("id", order.id).select("*").maybeSingle();
      if (error || !updated) return json({ ok: false, error: "Could not save your progress. Please try again." }, 500, origin);
      return json({ ok: true, order: publicOrder(updated), checklist: summary }, 200, origin);
    }

    // ready_to_build
    if (summary.ready_count < 4) {
      const { data: saved } = await client.from("agency_orders").update({ intake, updated_at: now }).eq("id", order.id).select("*").maybeSingle();
      return json({ ok: false, error: "Almost there. Still to finish: " + summary.missing.join(", ") + ". Mark each one done and invited, with its username or account email.",
        checklist: summary, order: publicOrder(saved || order) }, 400, origin);
    }
    if (intake.domain_status === "free_github" && !intake.github_username) {
      return json({ ok: false, error: "The free address lives in your GitHub account, so please add your GitHub username.", field: "github_username" }, 400, origin);
    }
    const alreadyReady = order.status === "ready_to_build" || !!prev.ready_to_build_at;
    intake.ready_to_build_at = prev.ready_to_build_at || now;
    // Keep legacy account-status fields filled so the admin queue and older views read naturally.
    intake.github_status = intake.github_status || "Account created";
    intake.supabase_status = intake.supabase_status || "Account created";
    intake.brevo_status = intake.brevo_status || "Account created";
    intake.stripe_status = intake.stripe_status || "Activated, can take payments";
    let status = String(order.status);
    if (!LOCKED_STATUSES.includes(status)) status = "ready_to_build";
    const { data: updated, error } = await client.from("agency_orders").update({ intake, status,
      intake_submitted_at: order.intake_submitted_at || now, user_id: user.id, updated_at: now })
      .eq("id", order.id).select("*").maybeSingle();
    if (error || !updated) return json({ ok: false, error: "Could not submit. Please try again." }, 500, origin);
    let emails = { admin: false, buyer: false };
    if (!alreadyReady) {
      const first = esc(String(intake.full_name || order.first_name || "there").split(" ")[0] || "there");
      const adminHtml = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">' +
        '<h2>Done-For-You Order Ready to Build: ' + esc(updated.order_number) + '</h2>' +
        '<p>' + esc(intake.full_name || "") + ' (' + esc(user.email) + ') finished Step 1 and marked all 4 accounts done and invited. The 2-business-day build clock starts now.</p>' +
        '<p><strong>Check the invites arrived:</strong> GitHub collaborator <strong>' + esc(BUILDER_GITHUB) + '</strong>; Supabase, Stripe Administrator and Brevo regular team user (Settings > Users, not Agency/client invite) invites to <strong>' + esc(BUILDER_EMAIL) + '</strong>.</p>' +
        detailsTable(intake) +
        '<p><a href="' + JOIN + '/agency-admin.html">Open the agency order queue</a></p>' +
        '<p>No passwords were collected. Account access is by invite/collaborator only.</p></div>';
      const buyerHtml = emailShell('<h1 style="font-size:26px;line-height:1.2;margin:0 0 14px;color:#0d1b2e">We received your checklist</h1>' +
        '<p>Hi ' + first + ',</p><p style="background:#f7efe6;border:1px solid #d8b08c;border-radius:8px;padding:12px 14px;color:#1a2533"><strong>We are here to help.</strong> If any screen looks different, don&#39;t google it or try to troubleshoot. Just reply with a screenshot, or reply to set up a 10-minute live screen-share, and we&#39;ll take care of it with you.</p><p>Thank you. We have your details and checklist for Done-For-You order <strong>' + esc(updated.order_number) + '</strong>.</p>' +
        '<p>Please allow up to <strong>2 business days</strong> for us to build and test your site end to end. Nothing goes live and no DNS changes are made without your approval. <strong>You will receive an email when your site is ready</strong>, with your live link and next steps.</p>' +
        '<p>We will now verify each invitation. If anything is still needed, we will send one email showing only the remaining steps, with a visual walkthrough. You can review your answers anytime here: <a href="' + intakeUrl + '">' + intakeUrl + '</a></p>' +
        '<p>Never send us passwords. Account access is by invite only, and you keep ownership of every account.</p>');
      const [a, b] = await Promise.all([
        sendEmail(ADMIN_EMAIL, "Done-For-You Order Ready to Build: " + (intake.full_name || user.email) + " (" + updated.order_number + ")", adminHtml),
        sendEmail(user.email, "Checklist received, " + (String(intake.full_name || "there").split(" ")[0]) + ": we'll verify your access now", buyerHtml),
      ]);
      emails = { admin: a.ok, buyer: b.ok };
    }
    return json({ ok: true, order: publicOrder(updated), checklist: summary, emails, already_ready: alreadyReady }, 200, origin);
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
      catch { return json({ ok: false, error: "Enter the customer's live https site URL before marking delivered. The ready email links to it.", field: "delivered_site_url" }, 400, origin); }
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
