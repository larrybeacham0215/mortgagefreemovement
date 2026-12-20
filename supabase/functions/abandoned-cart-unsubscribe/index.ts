// One-click unsubscribe for the abandoned checkout sequence.
// GET (link in the email footer) or POST (List-Unsubscribe-Post one-click).
// The token is the row's random token plus an HMAC signature, so it cannot be forged.
import { db, esc } from "../_shared/http.ts";
import { brevoRemoveFromAbandonedList, markUnsubscribed, verifyUnsubscribeToken } from "../_shared/abandoned-cart.ts";

// Supabase serves HTML from the functions domain as text/plain, so browser
// visits are redirected to a styled page on join.mortgagefreemovement.com.
const PAGE = "https://join.mortgagefreemovement.com/unsubscribed.html";
function redirect(result: "ok" | "invalid") {
  return new Response(null, { status: 303, headers: { Location: PAGE + (result === "invalid" ? "?s=invalid" : ""), "Cache-Control": "no-store" } });
}

function page(title: string, message: string, status = 200) {
  const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>' + esc(title) + '</title></head>' +
    '<body style="margin:0;font-family:Arial,Helvetica,sans-serif;background:#0d1b2e;color:#1a2533"><div style="max-width:520px;margin:60px auto;background:#fff;border-radius:16px;padding:32px 28px;border-top:4px solid #f5a300">' +
    '<p style="margin:0 0 14px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:13px;color:#b97a00">Mortgage Free Movement</p>' +
    '<h1 style="font-size:24px;margin:0 0 12px;color:#12233a">' + esc(title) + '</h1><p style="font-size:16px;line-height:1.6;margin:0">' + esc(message) + "</p></div></body></html>";
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

Deno.serve(async (req) => {
  if (req.method !== "GET" && req.method !== "POST") return redirect("invalid");
  const url = new URL(req.url);
  let token = url.searchParams.get("t") || "";
  if (!token && req.method === "POST") {
    try { token = new URLSearchParams(await req.text()).get("t") || ""; } catch { /* ignore */ }
  }
  let rowToken: string | null = null;
  try { rowToken = await verifyUnsubscribeToken(token); } catch { rowToken = null; }
  if (!rowToken) return req.method === "POST" ? new Response("invalid", { status: 400 }) : redirect("invalid");
  const { data: row } = await db().from("abandoned_checkouts").select("id, email, status").eq("unsubscribe_token", rowToken).maybeSingle();
  if (!row) return req.method === "POST" ? new Response("invalid", { status: 404 }) : redirect("invalid");
  if (row.status !== "unsubscribed") await markUnsubscribed(row.id);
  await brevoRemoveFromAbandonedList(row.email, "unsubscribed");
  if (req.method === "POST") return new Response("ok", { status: 200 });
  return redirect("ok");
});
