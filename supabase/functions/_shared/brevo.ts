import { FROM_EMAIL, FROM_NAME, REPLY_TO, UA } from "./http.ts";
import { cfg } from "./config.ts";
export type SendResult = { ok: boolean; error?: string; messageId?: string };
export type EmailAttachment = { name: string; content: string };

export async function sendEmail(to: string, subject: string, html: string, extraHeaders?: Record<string, string>, keyOverride?: string, attachments?: EmailAttachment[]): Promise<SendResult> {
  const key = (keyOverride || (await cfg("BREVO_API_KEY")) || "").trim();
  if (!key) {
    console.error("BREVO_API_KEY is not set");
    return { ok: false, error: "BREVO_API_KEY is not set" };
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": key,
      "Content-Type": "application/json",
      accept: "application/json",
      "User-Agent": UA,
    },
    body: JSON.stringify({
      sender: { name: FROM_NAME, email: FROM_EMAIL },
      to: [{ email: to }],
      replyTo: { email: REPLY_TO, name: FROM_NAME },
      subject,
      htmlContent: html,
      ...(attachments && attachments.length ? { attachment: attachments } : {}),
      // Brevo rejects an empty headers object with 400 "headers is blank".
      ...(extraHeaders && Object.keys(extraHeaders).length > 0 ? { headers: extraHeaders } : {}),
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("Brevo send error", res.status, text.slice(0, 500));
    return { ok: false, error: "Brevo " + res.status };
  }
  const sent = await res.json().catch(() => ({}));
  return { ok: true, messageId: sent.messageId || sent.message_id || undefined };
}

export async function addBrevoContact(email: string, firstName: string, lastName: string, tags: string[], listIdOverride?: number, keyOverride?: string, extraAttributes?: Record<string, string>) {
  // Key lives in private app_config (env only as an override) — same as sendEmail.
  const key = (keyOverride || Deno.env.get("BREVO_API_KEY") || (await cfg("BREVO_API_KEY")) || "").trim();
  const listId = listIdOverride ? String(listIdOverride) : (Deno.env.get("BREVO_LIST_ID") || (await cfg("BREVO_BOOK_BUYERS_LIST_ID")));
  if (!key) return;
  const body: Record<string, unknown> = {
    email,
    attributes: {
      FIRSTNAME: firstName || "",
      LASTNAME: lastName || "",
      MFM_TAGS: tags.join(", "),
      ...(extraAttributes || {}),
    },
    updateEnabled: true,
  };
  if (listId) body.listIds = [Number(listId)];
  try {
    const res = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "api-key": key,
        "Content-Type": "application/json",
        accept: "application/json",
        "User-Agent": UA,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error("Brevo contact error", res.status);
  } catch (err) {
    console.error("Brevo contact threw", err);
  }
}

