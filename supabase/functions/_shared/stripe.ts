import { UA } from "./http.ts";
import { cfg } from "./config.ts";
import { MFM_BRANDING, MFM_STRIPE_VERSION } from "./stripe-branding.ts";

export async function paymentsOn() {
  return (await cfg("STRIPE_ENABLED")) === "true";
}

export async function priceCents(name: string, fallback: number) {
  const n = Number((await cfg(name)) || String(fallback));
  if (!Number.isInteger(n) || n < 50 || n > 100000) return fallback;
  return n;
}

// Mortgage Free Movement has its own Stripe account (STRIPE_SECRET_KEY_MFM,
// Edge Function secret). Fall back to the legacy shared-account key only if
// the MFM key is absent, so a missing secret never silently breaks checkout.
export async function stripeSecretKey(): Promise<string> {
  return (await cfg("STRIPE_SECRET_KEY_MFM")) || (await cfg("STRIPE_SECRET_KEY"));
}

async function stripe(path: string, params: Record<string, string>, method = "POST") {
  const key = await stripeSecretKey();
  if (!key) throw new Error("Stripe secret key is not set");
  const url = method === "GET"
    ? "https://api.stripe.com/v1/" + path + "?" + new URLSearchParams(params).toString()
    : "https://api.stripe.com/v1/" + path;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": UA,
      "Stripe-Version": MFM_STRIPE_VERSION,
    },
    body: method === "GET" ? undefined : new URLSearchParams(params),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("stripe error", res.status);
    throw new Error(data?.error?.message || "Stripe request failed");
  }
  return data;
}

export function createCheckout(params: Record<string, string>) {
  return stripe("checkout/sessions", { ...params, ...MFM_BRANDING }, "POST");
}

export function getSession(id: string) {
  return stripe("checkout/sessions/" + encodeURIComponent(id), { "expand[]": "payment_intent" }, "GET");
}

export function createPaymentIntent(params: Record<string, string>) {
  return stripe("payment_intents", params, "POST");
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

export async function verifyStripeSignature(raw: string, header: string, secret: string) {
  const v1s: string[] = [];
  let t = "";
  for (const part of header.split(",")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k === "t") t = v;
    if (k === "v1") v1s.push(v);
  }
  if (!t || v1s.length === 0) return false;
  const age = Math.abs(Date.now() / 1000 - Number(t));
  if (!Number.isFinite(age) || age > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(t + "." + raw));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return v1s.some((v) => timingSafeEqual(v, hex));
}
