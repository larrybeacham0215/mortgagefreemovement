// Abandoned checkout capture, buyer suppression, Brevo list sync and email
// rendering for join.mortgagefreemovement.com.
// Used by create-course-checkout, stripe-webhook, process-abandoned-cart and
// abandoned-cart-unsubscribe. Every function here is best-effort: a failure is
// logged and never allowed to break checkout or order fulfillment.
import { db, esc, EMAIL_RE, POSTAL_ADDRESS, UA } from "./http.ts";
import { cfg } from "./config.ts";

export const FN_BASE = (Deno.env.get("SUPABASE_URL") || "https://myanlehtftniumeemlhr.supabase.co").replace(/\/$/, "");
export const CHECKOUT_URL = "https://join.mortgagefreemovement.com/checkout.html";
const DEFAULT_LIST_ID = 8; // Brevo list "MFM Abandoned Checkout"

// Minutes after the checkout was started when each step is due.
// Step 1: 45 min, Step 2: 24 h, Step 3: 72 h (Day 3), Step 4: Day 6, Step 5: Day 10.
export const STEP_DUE_MINUTES: Record<number, number> = { 1: 45, 2: 24 * 60, 3: 72 * 60, 4: 6 * 24 * 60, 5: 10 * 24 * 60 };

export function normEmail(v: unknown): string {
  const e = typeof v === "string" ? v.trim().toLowerCase().slice(0, 200) : "";
  return EMAIL_RE.test(e) ? e : "";
}
export function adTag(v: unknown): string {
  return typeof v === "string" ? v.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 80) : "";
}

export async function settings(): Promise<{ sending_enabled: boolean; brevo_list_id: number }> {
  const { data, error } = await db().from("abandoned_cart_settings").select("sending_enabled, brevo_list_id").eq("id", 1).maybeSingle();
  if (error || !data) return { sending_enabled: false, brevo_list_id: DEFAULT_LIST_ID };
  return { sending_enabled: data.sending_enabled === true, brevo_list_id: Number(data.brevo_list_id) || DEFAULT_LIST_ID };
}

// A buyer is anyone with an order for the course, or with course access,
// under this email. Book-only buyers are not course buyers.
export async function isCourseBuyer(email: string): Promise<boolean> {
  const client = db();
  const { data: orders } = await client.from("orders").select("id, items, status").ilike("email", email);
  for (const o of orders ?? []) {
    const items: string[] = Array.isArray(o.items) ? o.items : [];
    if (items.includes("remote_mpa_course") && o.status !== "refunded") return true;
  }
  const { data: access } = await client.from("course_access").select("status").ilike("email", email).maybeSingle();
  if (access && access.status === "active") return true;
  return false;
}

async function brevoKey(): Promise<string> {
  return ((Deno.env.get("BREVO_API_KEY") || "") || (await cfg("BREVO_API_KEY")) || "").trim();
}

async function brevo(path: string, method: string, body?: unknown): Promise<{ ok: boolean; status: number; data: any }> {
  const key = await brevoKey();
  if (!key) return { ok: false, status: 0, data: null };
  try {
    const res = await fetch("https://api.brevo.com/v3" + path, {
      method,
      headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json", "User-Agent": UA },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text().catch(() => "");
    let data: any = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    return { ok: res.ok, status: res.status, data };
  } catch (e) {
    console.error("brevo call failed", path, String(e).slice(0, 200));
    return { ok: false, status: 0, data: null };
  }
}

export async function brevoAddToAbandonedList(email: string, firstName: string, ad: string, status: string): Promise<boolean> {
  const { brevo_list_id } = await settings();
  const r = await brevo("/contacts", "POST", {
    email,
    attributes: { FIRSTNAME: firstName || "", AD_SOURCE: ad || "", CHECKOUT_STATUS: status },
    listIds: [brevo_list_id],
    updateEnabled: true,
  });
  if (!r.ok) console.error("brevo abandoned list add failed", r.status);
  return r.ok;
}

export async function brevoRemoveFromAbandonedList(email: string, status: string): Promise<boolean> {
  const { brevo_list_id } = await settings();
  const upd = await brevo("/contacts/" + encodeURIComponent(email), "PUT", { attributes: { CHECKOUT_STATUS: status } });
  if (!upd.ok && upd.status !== 404) console.error("brevo status update failed", upd.status);
  const r = await brevo("/contacts/lists/" + brevo_list_id + "/contacts/remove", "POST", { emails: [email] });
  // 400 with "Contact already removed" style responses are fine.
  if (!r.ok && r.status !== 400 && r.status !== 404) console.error("brevo abandoned list remove failed", r.status);
  return r.ok || r.status === 400 || r.status === 404;
}

export async function brevoIsBlacklisted(email: string): Promise<boolean> {
  const r = await brevo("/contacts/" + encodeURIComponent(email), "GET");
  return r.ok && r.data?.emailBlacklisted === true;
}

export type CaptureInput = {
  email: string;
  first_name?: string;
  full_name?: string;
  ad?: string;
  utm_source?: string;
  utm_campaign?: string;
  visitor_id?: string;
  stripe_session_id?: string;
  checkout_url?: string;
  expired?: boolean;
  livemode?: boolean;
};

// Record (or refresh) an abandoned checkout. Buyers and unsubscribed people are
// never (re)enrolled. An existing in-progress sequence is never restarted.
export async function recordAbandonedCheckout(input: CaptureInput): Promise<string> {
  const email = normEmail(input.email);
  if (!email) return "no email";
  const client = db();
  const now = new Date();
  const ad = adTag(input.ad);
  const first = (input.first_name || "").trim().slice(0, 80);
  const buyer = await isCourseBuyer(email);
  const { data: row } = await client.from("abandoned_checkouts").select("*").eq("email", email).maybeSingle();

  const fields: Record<string, unknown> = { updated_at: now.toISOString() };
  if (first) fields.first_name = first;
  if (input.full_name) fields.full_name = String(input.full_name).slice(0, 160);
  if (ad) fields.ad = ad;
  if (input.utm_source) fields.utm_source = adTag(input.utm_source);
  if (input.utm_campaign) fields.utm_campaign = adTag(input.utm_campaign);
  if (input.visitor_id) fields.visitor_id = String(input.visitor_id).slice(0, 100);
  if (input.stripe_session_id) fields.stripe_session_id = input.stripe_session_id;
  if (input.checkout_url) fields.checkout_url = String(input.checkout_url).slice(0, 1000);

  if (buyer) {
    if (row && row.status !== "purchased") {
      await client.from("abandoned_checkouts").update({ ...fields, status: "purchased", next_email_at: null, purchased_at: row.purchased_at || now.toISOString() }).eq("id", row.id);
    }
    return "buyer";
  }

  let status = input.expired ? "expired" : "started";
  let result = "";
  if (!row) {
    const { error } = await client.from("abandoned_checkouts").insert({
      ...fields, email, status,
      last_email_step: 0,
      next_email_at: new Date(now.getTime() + STEP_DUE_MINUTES[1] * 60_000).toISOString(),
      is_test: input.livemode === false,
    });
    if (error) { console.error("abandoned checkout insert failed", error.message); return "insert failed"; }
    result = "created";
  } else if (row.status === "unsubscribed") {
    return "unsubscribed";
  } else {
    if (row.status === "purchased") {
      // Bought before, now starting again: start a fresh sequence.
      Object.assign(fields, { last_email_step: 0, purchased_at: null, next_email_at: new Date(now.getTime() + STEP_DUE_MINUTES[1] * 60_000).toISOString(), started_count: 1 });
    } else {
      fields.started_count = (row.started_count || 1) + 1;
      if (row.status === "expired" && !input.expired) status = "started";
      else if (row.status === "started" && input.expired) status = "expired";
      else status = row.status;
    }
    const { error } = await client.from("abandoned_checkouts").update({ ...fields, status }).eq("id", row.id);
    if (error) { console.error("abandoned checkout update failed", error.message); return "update failed"; }
    result = "updated";
  }
  if (input.livemode === false && row) await client.from("abandoned_checkouts").update({ is_test: true }).eq("email", email);
  const synced = await brevoAddToAbandonedList(email, first || row?.first_name || "", ad || row?.ad || "", status);
  if (synced) await client.from("abandoned_checkouts").update({ brevo_synced_at: new Date().toISOString() }).eq("email", email);
  return result;
}

// Buyer paid: stop the sequence and take them off the Brevo list.
export async function markPurchased(emails: string[], stripeSessionId?: string): Promise<string> {
  const client = db();
  const list = [...new Set(emails.map(normEmail).filter(Boolean))];
  const now = new Date().toISOString();
  const ids = new Set<string>();
  const toClean = new Set<string>(list);
  for (const email of list) {
    const { data } = await client.from("abandoned_checkouts").select("id, email").eq("email", email);
    for (const r of data ?? []) ids.add(r.id);
  }
  if (stripeSessionId) {
    const { data } = await client.from("abandoned_checkouts").select("id, email").eq("stripe_session_id", stripeSessionId);
    for (const r of data ?? []) { ids.add(r.id); toClean.add(r.email); }
  }
  if (ids.size) {
    const { error } = await client.from("abandoned_checkouts")
      .update({ status: "purchased", purchased_at: now, next_email_at: null, updated_at: now })
      .in("id", [...ids]);
    if (error) console.error("abandoned checkout purchase update failed", error.message);
  }
  for (const email of toClean) {
    if (ids.size) await brevoRemoveFromAbandonedList(email, "purchased");
  }
  return ids.size ? "suppressed" : "no abandoned checkout";
}

export async function markUnsubscribed(id: string): Promise<void> {
  const now = new Date().toISOString();
  await db().from("abandoned_checkouts")
    .update({ status: "unsubscribed", unsubscribed_at: now, next_email_at: null, updated_at: now })
    .eq("id", id).neq("status", "purchased");
}

// ---------- Signed unsubscribe tokens (HMAC-SHA256 with the private cron secret) ----------
function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64url(s: string): Uint8Array {
  const t = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(t + "=".repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
async function hmac(message: string): Promise<string> {
  const secret = (await cfg("ABANDONED_CART_CRON_SECRET")) || "";
  if (!secret) throw new Error("ABANDONED_CART_CRON_SECRET missing");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("mfm-abandoned-unsubscribe:" + message));
  return b64url(new Uint8Array(sig)).slice(0, 32);
}
export async function signUnsubscribeToken(rowToken: string): Promise<string> {
  return rowToken + "." + (await hmac(rowToken));
}
export async function verifyUnsubscribeToken(token: string): Promise<string | null> {
  const [rowToken, sig] = String(token || "").split(".");
  if (!/^[a-f0-9]{64}$/.test(rowToken || "") || !sig) return null;
  const want = await hmac(rowToken);
  if (want.length !== sig.length) return null;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0 ? rowToken : null;
}
export async function unsubscribeUrl(rowToken: string): Promise<string> {
  return FN_BASE + "/functions/v1/abandoned-cart-unsubscribe?t=" + encodeURIComponent(await signUnsubscribeToken(rowToken));
}

// ---------- Email copy (5 steps) ----------
export type CartEmail = { subject: string; preheader: string; paragraphs: string[]; button: string };

export function cartEmail(step: number, firstName: string): CartEmail {
  const name = (firstName || "").trim() || "there";
  const hi = "Hi " + name + ",";
  switch (step) {
    case 1:
      return {
        subject: "Did checkout give you any trouble?",
        preheader: "Your Remote MPS Certification Training + Launch Kit enrollment is saved right where you left it.",
        button: "Finish my enrollment",
        paragraphs: [
          hi,
          "You started enrolling in the Remote MPS Certification Training + Launch Kit a little while ago, but the checkout did not finish. If something glitched on the payment page, or life simply pulled you away, no problem. You can pick up right where you left off.",
          "Here is what your one-time $100 enrollment includes:",
          "LIST:Orientation + Modules 1 to 8, with completion checklists|Launch Kit: positioning, classifieds, content and tracking assets|Resell rights to The FLIP Method book, the add-on and the homeowner companion course|Real human support, with access to Larry as a certified MPS",
          "It comes with our 90-day written guarantee. Complete the training, apply it for 90 days, and if you earn no income you may request a full refund within 90 days of completing the course.",
          "If you have a question before you finish, just reply to this email. A real person reads every reply.",
        ],
      };
    case 2:
      return {
        subject: "The questions most people ask before enrolling",
        preheader: "No license needed, no selling, and our preferred partner's team handles every homeowner conversation.",
        button: "Go back to my enrollment",
        paragraphs: [
          hi,
          "If you paused at checkout, you may have had a few questions. Here are the ones we hear most:",
          "QA:Do I need a real estate license?|No. This is education and training for positioning a book, not real estate brokerage.",
          "QA:Do I have to sell anything to homeowners?|No. The training is built around a faceless system. You position The FLIP Method book where motivated homeowners already are, and the book, site and chat do the educating.",
          "QA:Who talks to the homeowners?|Our preferred partner's specialists handle every homeowner conversation. You do not take part in that process.",
          "QA:How does the back end work?|When a homeowner you connected enrolls with our preferred partner, you can earn $1,000 per enrolled homeowner, paid weekly, under the partner's written terms. Some homeowners will not qualify, and nothing is guaranteed.",
          "QA:Are there monthly fees?|No. It is a one-time $100 enrollment, with no subscription and no required upsells. Mortgage Free Movement charges no setup fee.",
          "Debra, the Executive Assistant for the MPS community in Tampa, FL, is in the live chat on the checkout page if you would like to ask anything before you decide.",
        ],
      };
    case 3:
      return {
        subject: "Still thinking it over?",
        preheader: "A quick last check-in about your $100 enrollment.",
        button: "Complete my enrollment",
        paragraphs: [
          hi,
          "This is a quick last check-in about the Remote MPS Certification Training + Launch Kit.",
          "The idea behind it is simple. Homeowners are curious about paying off their mortgage sooner, and The FLIP Method book gives them a private way to learn. Your part is positioning that book. When a homeowner you connected enrolls with our preferred partner, you can earn $1,000 per enrolled homeowner, paid weekly.",
          "The training that shows you how to set this up is a one-time $100 enrollment, and it is backed by our 90-day written guarantee. Results vary with effort and consistency, and no income is guaranteed.",
          "If anything is holding you back, just hit reply and ask. Even a one-line question is fine, and we will get you a straight answer.",
        ],
      };
    case 4:
      return {
        subject: "Why homeowners are curious about paying off their mortgage sooner",
        preheader: "And why the referral role is simpler than most people expect.",
        button: "See the training again",
        paragraphs: [
          hi,
          "Most homeowners spend decades sending a large share of every mortgage payment to interest, especially in the early years. So when they hear there may be a different way to think about paying off a mortgage, many are curious enough to want to learn more.",
          "The FLIP Method book meets that curiosity. It introduces homeowners to mortgage payoff education, including the HELOC-based approach that Replace Your University teaches, and lets them learn in private, at their own pace, with no salesperson at the kitchen table.",
          "That is why the referral role is so simple. You are not selling, giving advice, or sitting across the kitchen table. You put the book where motivated homeowners already are, and homeowners who want the next step are led from the book to our preferred partner, tracked back to you. Our preferred partner's specialists take it from there.",
          "The Remote MPS Certification Training + Launch Kit walks you through the whole setup, step by step, part-time or full-time, from anywhere with Wi-Fi.",
        ],
      };
    default:
      return {
        subject: "What your first week could look like",
        preheader: "Your link, the people you already know or reach online, and a team that handles every call.",
        button: "Start my enrollment",
        paragraphs: [
          hi,
          "People often wonder what actually happens after they enroll. Here is a simple picture of a first week:",
          "LIST:Get oriented: watch the Orientation and start Module 1, learning how the front door and the back end fit together.|Get set up: follow the step-by-step lessons to put your book, tracking and links in place.|Start sharing: position The FLIP Method book with people you already know or online, using the Launch Kit assets.|Let the team take over: homeowners who want the next step go to our preferred partner's specialists, who handle every conversation and every call.",
          "You move at your own pace, and real human support is there when you need it.",
          "Whenever you are ready, your enrollment is one click away.",
        ],
      };
  }
}

export function checkoutLink(ad: string | null | undefined): string {
  const a = adTag(ad);
  return a ? CHECKOUT_URL + "?ad=" + encodeURIComponent(a) : CHECKOUT_URL;
}

export function renderCartEmail(step: number, firstName: string, ad: string | null | undefined, unsub: string): { subject: string; html: string } {
  const e = cartEmail(step, firstName);
  const link = checkoutLink(ad);
  const body = e.paragraphs.map((p) => {
    if (p.startsWith("LIST:")) {
      const items = p.slice(5).split("|").map((i) => '<li style="margin:6px 0">' + esc(i) + "</li>").join("");
      return '<ul style="padding-left:22px;margin:0 0 16px">' + items + "</ul>";
    }
    if (p.startsWith("QA:")) {
      const [q, a] = p.slice(3).split("|");
      return '<p style="margin:0 0 14px"><strong>' + esc(q) + "</strong><br>" + esc(a) + "</p>";
    }
    return '<p style="margin:0 0 16px">' + esc(p) + "</p>";
  }).join("");
  const html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#1a2533;max-width:600px;margin:0 auto">' +
    '<div style="display:none;max-height:0;overflow:hidden">' + esc(e.preheader) + "</div>" +
    '<div style="background:#0d1b2e;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0"><strong>Mortgage Free <span style="color:#f5a300">Movement</span></strong></div>' +
    '<div style="border:1px solid #dde5ef;border-top:0;border-radius:0 0 12px 12px;padding:24px 22px">' +
    body +
    '<p style="margin:22px 0"><a href="' + esc(link) + '" style="background:#f5a300;color:#1a1200;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:10px;display:inline-block">' + esc(e.button) + "</a></p>" +
    '<p style="margin:0 0 6px">Larry Beacham<br>Mortgage Free Movement</p>' +
    '<hr style="border:0;border-top:1px solid #e2e9f2;margin:20px 0 12px">' +
    '<p style="font-size:12px;line-height:1.5;color:#6b7a8c;margin:0">You are receiving this because you started an enrollment at join.mortgagefreemovement.com. ' +
    'If you would rather not get these emails, <a href="' + esc(unsub) + '" style="color:#6b7a8c">unsubscribe here</a>.<br>' +
    esc(POSTAL_ADDRESS) + '<br>Education only. Mortgage Free Movement is not a lender and does not provide financial, legal or tax advice. No income is guaranteed.</p>' +
    "</div></div>";
  return { subject: e.subject, html };
}
