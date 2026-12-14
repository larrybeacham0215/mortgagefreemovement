import { addBrevoContact, sendEmail } from "./brevo.ts";
import { esc, PDF_URL, POSTAL_ADDRESS, SITE_URL } from "./http.ts";
import { SEQUENCE } from "./templates.ts";

export function stageAfter(templateId: string) {
  if (templateId === "1A" || templateId === "1B") return 1;
  const n = Number(templateId);
  return Number.isFinite(n) ? n : 1;
}

export function nextTemplateId(row: { sequence_stage: number; sequence_key: string | null }) {
  if (!row.sequence_key) return null;
  if (row.sequence_stage === 0) return row.sequence_key;
  if (row.sequence_stage >= 1 && row.sequence_stage <= 9) return String(row.sequence_stage + 1);
  return null;
}

// Email 1 goes out immediately (stage 0). Email 2 is due one day later,
// email 10 nine days after the first send, at the same time of day.
export function sequenceDue(row: { sequence_stage: number; sequence_started_at: string | null }, now = Date.now()) {
  if (!row.sequence_started_at) return false;
  const start = Date.parse(row.sequence_started_at);
  if (!Number.isFinite(start)) return false;
  return now >= start + row.sequence_stage * 86400000;
}

function fill(html: string, vars: Record<string, string>) {
  return html.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_m, key) => vars[key] ?? "");
}

type Db = {
  from: (table: string) => any;
};

export async function sendSequenceEmail(db: Db, lead: {
  id: string;
  email: string;
  first_name: string | null;
  unsubscribe_token: string;
}, templateId: string) {
  const tpl = SEQUENCE[templateId];
  if (!tpl) {
    console.error("unknown template", templateId);
    return false;
  }
  const { data: prior } = await db.from("email_sends").select("id").eq("lead_id", lead.id).eq("template", templateId).maybeSingle();
  if (prior) {
    await db.from("leads").update({
      sequence_stage: stageAfter(templateId),
      updated_at: new Date().toISOString(),
    }).eq("id", lead.id);
    return true;
  }
  const name = (lead.first_name || "").trim();
  const html = fill(tpl.html, {
    FIRST_NAME: esc(name || "there"),
    PDF_URL,
    SITE_URL,
    POSTAL_ADDRESS: esc(POSTAL_ADDRESS),
    UNSUBSCRIBE_URL: SITE_URL + "/unsubscribe/?t=" + lead.unsubscribe_token,
  });
  const ok = await sendEmail(lead.email, tpl.subject, html, {
    "List-Unsubscribe": "<" + SITE_URL + "/unsubscribe/?t=" + lead.unsubscribe_token + ">",
  });
  if (!ok) return false;
  const { error } = await db.from("email_sends").insert({ lead_id: lead.id, template: templateId });
  if (error && !String(error.message || error.code || "").toLowerCase().includes("duplicate")) {
    console.error("email_sends insert", error.code || "error");
  }
  await db.from("leads").update({
    sequence_stage: stageAfter(templateId),
    last_email_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("id", lead.id);
  return true;
}

export { addBrevoContact };
