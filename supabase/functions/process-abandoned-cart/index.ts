// Sends the 5-email abandoned checkout + light nurture sequence for
// join.mortgagefreemovement.com. Called every 15 minutes by pg_cron.
// Safety switch: exits without sending anything unless
// public.abandoned_cart_settings.sending_enabled = true.
// Auth: header x-cron-secret must match app_config ABANDONED_CART_CRON_SECRET.
import { db } from "../_shared/http.ts";
import { cfg } from "../_shared/config.ts";
import { sendEmail } from "../_shared/brevo.ts";
import {
  brevoIsBlacklisted, brevoRemoveFromAbandonedList, isCourseBuyer, markPurchased,
  renderCartEmail, settings, STEP_DUE_MINUTES, unsubscribeUrl,
} from "../_shared/abandoned-cart.ts";

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

function safeEqual(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST" && req.method !== "GET") return json({ ok: false }, 405);
  const secret = await cfg("ABANDONED_CART_CRON_SECRET");
  if (!safeEqual(req.headers.get("x-cron-secret") || "", secret)) return json({ ok: false, error: "unauthorized" }, 401);

  const client = db();
  const { sending_enabled } = await settings();
  if (!sending_enabled) return json({ ok: true, sending_enabled: false, sent: 0, note: "Sending is paused." });

  const now = new Date();
  const { data: due, error } = await client.from("abandoned_checkouts")
    .select("*")
    .in("status", ["started", "expired"])
    .lt("last_email_step", 5)
    .lte("next_email_at", now.toISOString())
    .order("next_email_at", { ascending: true })
    .limit(50);
  if (error) return json({ ok: false, error: error.message }, 500);

  const results: Record<string, number> = { sent: 0, buyers_suppressed: 0, unsubscribed: 0, failed: 0, skipped: 0 };
  for (const row of due ?? []) {
    const email = String(row.email);
    if (await isCourseBuyer(email)) {
      await markPurchased([email]);
      results.buyers_suppressed++;
      continue;
    }
    if (await brevoIsBlacklisted(email)) {
      await client.from("abandoned_checkouts").update({ status: "unsubscribed", unsubscribed_at: now.toISOString(), next_email_at: null, updated_at: now.toISOString() }).eq("id", row.id);
      await brevoRemoveFromAbandonedList(email, "unsubscribed");
      results.unsubscribed++;
      continue;
    }
    const step = Number(row.last_email_step || 0) + 1;
    // Claim the step first so two overlapping runs can never send the same email twice.
    const { data: claimed } = await client.from("abandoned_checkouts")
      .update({ last_email_step: step, updated_at: new Date().toISOString() })
      .eq("id", row.id).eq("last_email_step", step - 1).in("status", ["started", "expired"])
      .select("id");
    if (!claimed || !claimed.length) { results.skipped++; continue; }

    const unsub = await unsubscribeUrl(row.unsubscribe_token);
    const { subject, html } = renderCartEmail(step, row.first_name || "", row.ad, unsub);
    const r = await sendEmail(email, subject, html, {
      "List-Unsubscribe": "<" + unsub + ">",
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    });
    const sentAt = new Date();
    if (!r.ok) {
      // Release the claim and retry in an hour.
      await client.from("abandoned_checkouts").update({
        last_email_step: step - 1,
        next_email_at: new Date(sentAt.getTime() + 60 * 60_000).toISOString(),
        last_error: r.error || "send failed",
        updated_at: sentAt.toISOString(),
      }).eq("id", row.id);
      results.failed++;
      continue;
    }
    const anchor = new Date(row.created_at).getTime();
    let next: string | null = null;
    if (step < 5) {
      const scheduled = anchor + STEP_DUE_MINUTES[step + 1] * 60_000;
      next = new Date(Math.max(scheduled, sentAt.getTime() + 60 * 60_000)).toISOString();
    }
    await client.from("abandoned_checkouts").update({
      last_email_sent_at: sentAt.toISOString(), next_email_at: next, last_error: null, updated_at: sentAt.toISOString(),
    }).eq("id", row.id);
    results.sent++;
  }
  return json({ ok: true, sending_enabled: true, due: (due ?? []).length, ...results });
});
