// Supabase Auth Send Email Hook -> Brevo API, Mortgage Free Movement branded.
// Replaces Supabase built-in mailer (no Supabase branding/sender).
import { sendEmail } from "../_shared/brevo.ts";
import { cfg } from "../_shared/config.ts";

const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

async function verify(req: Request, body: string): Promise<boolean> {
  const secret = (await cfg("AUTH_EMAIL_HOOK_SECRET")) || "";
  const id = req.headers.get("webhook-id") || "";
  const ts = req.headers.get("webhook-timestamp") || "";
  const sig = req.headers.get("webhook-signature") || "";
  if (!secret || !id || !ts || !sig) return false;
  const raw = secret.replace(/^v1,whsec_/, "").replace(/^whsec_/, "");
  let keyBytes: Uint8Array;
  try { keyBytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)); } catch { return false; }
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${ts}.${body}`));
  const expected = btoa(String.fromCharCode(...new Uint8Array(mac)));
  return sig.split(" ").some((part) => part.replace(/^v1,/, "") === expected);
}

function template(title: string, intro: string, cta: string, url: string, note: string): string {
  return `<!doctype html><html><body style="margin:0;background:#0d1b2e;font-family:Arial,Helvetica,sans-serif;color:#1a2533">
  <div style="max-width:600px;margin:0 auto;padding:32px 18px">
    <div style="text-align:center;color:#fff;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:10px 0 22px">Mortgage Free <span style="color:#f5a300">Movement</span></div>
    <div style="background:#fff;border-radius:14px;padding:32px 30px">
      <h1 style="margin:0 0 14px;font-size:26px;line-height:1.2">${esc(title)}</h1>
      <p style="font-size:16px;line-height:1.6">${esc(intro)}</p>
      <p style="text-align:center;margin:28px 0"><a href="${esc(url)}" style="display:inline-block;background:#f5a300;color:#1a1200;text-decoration:none;font-weight:800;padding:14px 26px;border-radius:8px;text-transform:uppercase;letter-spacing:.04em">${esc(cta)}</a></p>
      <p style="font-size:14px;line-height:1.6;color:#5a6b7f">${esc(note)}</p>
      <p style="font-size:14px;line-height:1.6;color:#5a6b7f">Questions? Reply to this email or write to hello@mortgagefreemovement.com.</p>
    </div>
    <p style="text-align:center;color:#aebfd6;font-size:12px;line-height:1.6;padding:18px 8px">Mortgage Free Movement · Beacham Enterprises<br>15985 Preserve Marketplace Blvd, Odessa, FL 33556</p>
  </div></body></html>`;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const body = await req.text();
  if (!(await verify(req, body))) return json({ error: "Invalid signature" }, 401);
  let payload: any;
  try { payload = JSON.parse(body); } catch { return json({ error: "Bad payload" }, 400); }
  const user = payload.user || {};
  const data = payload.email_data || {};
  const type = String(data.email_action_type || "");
  const redirect = String(data.redirect_to || "https://join.mortgagefreemovement.com/course/");
  const base = (Deno.env.get("SUPABASE_URL") || "https://myanlehtftniumeemlhr.supabase.co").replace(/\/$/, "");
  const link = (hash: string) => `${base}/auth/v1/verify?token=${encodeURIComponent(hash)}&type=${encodeURIComponent(type)}&redirect_to=${encodeURIComponent(redirect)}`;
  const copy: Record<string, [string, string, string]> = {
    recovery: ["Reset your Mortgage Free Movement password", "We received a request to reset the password for your Mortgage Free Movement course account. Use the button below, choose a new password, and tap Save password. Opening this link alone does not save a password. After saving, sign in with the same email you used at checkout — you do not need to create a new account.", "Reset my password"],
    signup: ["Confirm your Mortgage Free Movement account", "Welcome to Mortgage Free Movement. Please confirm your email address to finish opening your course account.", "Confirm my email"],
    invite: ["You're invited to Mortgage Free Movement", "You've been invited to open your Mortgage Free Movement course account. Use the button below, choose a password, and tap Save password to finish opening your account.", "Accept invitation"],
    magiclink: ["Your Mortgage Free Movement sign-in link", "Use the button below to sign in to your Mortgage Free Movement course. This link can only be used once.", "Sign in to my course"],
    email_change: ["Confirm your new email address", "Please confirm this as the new email address for your Mortgage Free Movement account.", "Confirm new email"],
  };
  const note = "If you did not request this, you can safely ignore this email — your account will not change. This link expires shortly and can only be used once.";
  try {
    if (type === "reauthentication") {
      const html = template("Your Mortgage Free Movement verification code", `Your verification code is: ${data.token || ""}`, "Open my course", "https://join.mortgagefreemovement.com/course/", note);
      const r = await sendEmail(user.email, "Your Mortgage Free Movement verification code", html);
      if (!r.ok) return json({ error: r.error }, 500);
      return json({});
    }
    const c = copy[type] || copy.magiclink;
    const subject = type === "recovery" ? "Reset your Mortgage Free Movement password" : c[0];
    const sends: Promise<any>[] = [];
    if (data.token_hash) sends.push(sendEmail(user.email, subject, template(c[0], c[1], c[2], link(String(data.token_hash)), note)));
    if (type === "email_change" && data.token_hash_new && user.new_email) {
      sends.push(sendEmail(user.new_email, subject, template(c[0], c[1], c[2], link(String(data.token_hash_new)), note)));
    }
    if (!sends.length) return json({ error: "No token" }, 400);
    const results = await Promise.all(sends);
    if (results.some((r) => !r.ok)) return json({ error: "Email send failed" }, 500);
    return json({});
  } catch (e) {
    console.error("auth-email hook failed", e);
    return json({ error: "Email send failed" }, 500);
  }
});
