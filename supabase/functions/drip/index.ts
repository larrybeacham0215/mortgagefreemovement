// Sends emails 2 through 10, and retries email 1 if the first attempt failed.
// One step per person per run. Stop when booked_at or unsubscribed_at is set.
//
// Call this every hour. In the Supabase dashboard: Edge Functions > drip >
// Schedules, cron "7 * * * *", header x-cron-secret: the DRIP_CRON_SECRET value.
//
// Deploy: supabase functions deploy drip --no-verify-jwt
import { db, json } from "../_shared/http.ts";
import { cfg } from "../_shared/config.ts";
import { nextTemplateId, sendSequenceEmail, sequenceDue } from "../_shared/sequence.ts";

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: { "Content-Type": "application/json" } });
  const secret = await cfg("DRIP_CRON_SECRET");
  const given = req.headers.get("x-cron-secret") || "";
  if (!secret || given !== secret) return json({ ok: false, error: "Unauthorized." }, 401, origin);

  const client = db();
  const { data, error } = await client
    .from("leads")
    .select("id, email, first_name, unsubscribe_token, sequence_key, sequence_stage, sequence_started_at")
    .is("unsubscribed_at", null)
    .is("booked_at", null)
    .not("sequence_key", "is", null)
    .lt("sequence_stage", 10)
    .limit(40);
  if (error) {
    console.error("drip query failed");
    return json({ ok: false, error: "Query failed." }, 500, origin);
  }

  let sent = 0;
  let skipped = 0;
  let failed = 0;
  const now = Date.now();
  for (const row of data ?? []) {
    if (!sequenceDue(row, now)) {
      skipped++;
      continue;
    }
    const templateId = nextTemplateId(row);
    if (!templateId) {
      skipped++;
      continue;
    }
    const ok = await sendSequenceEmail(client, row, templateId);
    if (ok) sent++;
    else failed++;
  }
  return json({ ok: true, sent, skipped, failed }, 200, origin);
});
