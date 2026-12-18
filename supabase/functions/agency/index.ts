// Done-For-You agency setup ($67 one-time): checkout, purchase gate, intake, admin queue.
// Purchase first, then the thank-you/intake page. Form is only presented to a
// signed-in course member with a paid agency order (verified via webhook-created
// row, or by retrieving the Stripe session server-side if the webhook lags).
// Never collect passwords: account access is by invite/collaborator only.
import { clean, cors, db, esc, json } from "../_shared/http.ts";
import { cfg } from "../_shared/config.ts";
import { sendEmail } from "../_shared/brevo.ts";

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
];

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
      cancel_url: JOIN + "/course/",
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
        "Optional one-time setup: we clone Larry’s standard book-site setup exactly onto your own GitHub, Supabase, Brevo, Stripe, and domain/address — not a subdomain of Larry’s site — and edit in your details, tested end to end before handover. After payment you will complete an intake form. No income or sales are guaranteed. Refund policy: once your site has been built, the $67 fee is non-refundable because custom setup work has been performed specifically for your business and accounts, and that completed work cannot be returned or resold.",
    };
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/x-www-form-urlencoded" },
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
      if (/password|secret|token|seed|private.?key/i.test(k)) continue; // never store credentials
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
    try {
      const ryu = new URL(intake.ryu_appointment_link);
      if (ryu.protocol !== "https:") throw new Error("not https");
    } catch {
      return json({ ok: false, error: "Please provide your full https RYU appointment link.", field: "ryu_appointment_link" }, 400, origin);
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
      <p>Your timeline is confirmed once your intake and account access are complete. Nothing goes live and no DNS changes without your approval.</p>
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
    const patch: Record<string, unknown> = { status, updated_at: new Date().toISOString(),
      admin_notes: clean(body.admin_notes, 4000) || null };
    if (status === "delivered") patch.delivered_at = new Date().toISOString();
    const { data, error } = await client.from("agency_orders").update(patch).eq("id", id).select("*").maybeSingle();
    if (error || !data) return json({ ok: false, error: "Could not update that order." }, 500, origin);
    return json({ ok: true, order: data }, 200, origin);
  }

  return json({ ok: false, error: "Unknown action." }, 400, origin);
});
