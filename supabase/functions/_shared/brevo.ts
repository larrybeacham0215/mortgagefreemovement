import { FROM_EMAIL, FROM_NAME, REPLY_TO, UA } from "./http.ts";

export async function sendEmail(to: string, subject: string, html: string, extraHeaders?: Record<string, string>) {
  const key = Deno.env.get("BREVO_API_KEY");
  if (!key) {
    console.error("BREVO_API_KEY is not set");
    return false;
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
      headers: extraHeaders || {},
    }),
  });
  if (!res.ok) {
    console.error("Brevo send error", res.status);
    return false;
  }
  return true;
}

export async function addBrevoContact(email: string, firstName: string, lastName: string, tags: string[]) {
  const key = Deno.env.get("BREVO_API_KEY");
  const listId = Deno.env.get("BREVO_LIST_ID");
  if (!key) return;
  const body: Record<string, unknown> = {
    email,
    attributes: {
      FIRSTNAME: firstName || "",
      LASTNAME: lastName || "",
      MFM_TAGS: tags.join(", "),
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
