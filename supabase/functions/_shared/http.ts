import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

// Supabase and Brevo sit behind Cloudflare and answer 403 when the
// request has no browser User-Agent. Every outbound call from these
// functions sets this header.
export const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// Site base for Stripe redirects and email links. Order: the SITE_URL secret,
// then the SITE_URL row in app_config, then https://mortgagefreemovement.com.
// CUTOVER: remove the app_config SITE_URL row (or set it to https://mortgagefreemovement.com)
// once mortgagefreemovement.com points at GitHub Pages.
export let SITE_URL = (Deno.env.get("SITE_URL") || "https://mortgagefreemovement.com").replace(/\/$/, "");
let siteUrlCheckedAt = 0;

export async function refreshSiteUrl(): Promise<string> {
  const env = Deno.env.get("SITE_URL");
  if (env) {
    SITE_URL = env.replace(/\/$/, "");
    return SITE_URL;
  }
  if (siteUrlCheckedAt && Date.now() - siteUrlCheckedAt < 60_000) return SITE_URL;
  try {
    const { data, error } = await db().from("app_config").select("value").eq("key", "SITE_URL").maybeSingle();
    if (!error) {
      const v = typeof data?.value === "string" ? data.value.trim() : "";
      SITE_URL = (v || "https://mortgagefreemovement.com").replace(/\/$/, "");
      siteUrlCheckedAt = Date.now();
    }
  } catch {
    // keep the current value
  }
  return SITE_URL;
}

// Mailing address for every email footer. Set the POSTAL_ADDRESS secret to override.
// Change it with: supabase secrets set POSTAL_ADDRESS="..."
export const POSTAL_ADDRESS = Deno.env.get("POSTAL_ADDRESS") ||
  "Mortgage Free Movement, 15985 Preserve Marketplace #1111, Odessa, FL 33556";

export const FROM_EMAIL = Deno.env.get("FROM_EMAIL") || "hello@mortgagefreemovement.com";
export const FROM_NAME = Deno.env.get("FROM_NAME") || "Mortgage Free Movement";
export const REPLY_TO = Deno.env.get("REPLY_TO") || FROM_EMAIL;
export const PDF_URL = Deno.env.get("PDF_URL") ||
  SITE_URL + "/assets/The-FLIP-Method-Larry-Beacham.pdf";

const ALLOWED = [
  "https://mortgagefreemovement.com",
  "https://www.mortgagefreemovement.com",
];

export function cors(origin: string | null) {
  const ok = !!origin && (
    ALLOWED.includes(origin) ||
    origin.endsWith(".github.io") ||
    origin.startsWith("http://localhost") ||
    origin.startsWith("http://127.0.0.1")
  );
  return {
    "Access-Control-Allow-Origin": ok ? origin as string : ALLOWED[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-mfm-secret, x-cron-secret",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Content-Type": "application/json",
  };
}

export function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), { status, headers: cors(origin) });
}

export function clean(value: unknown, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function hashIp(ip: string) {
  const data = new TextEncoder().encode(ip + "|mfm-lead");
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

export function db() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("missing supabase env");
  return createClient(url, key, {
    auth: { persistSession: false },
    global: {
      // No browser User-Agent here: Supabase refuses sb_secret_ keys sent with a browser UA.
      headers: {},
      // New projects hand the functions an sb_secret_ key, which is not a JWT.
      // PostgREST rejects it as a Bearer token, so send it only as apikey.
      fetch: (input: RequestInfo | URL, init?: RequestInit) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_")) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}
