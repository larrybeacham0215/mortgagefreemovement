// Private members page data. GET ?t=ACCESS_TOKEN returns what this buyer owns
// with short-lived signed links to the private storage bucket.
// GET ?session_id=cs_... (from the Stripe success redirect) returns the token once
// the webhook has recorded the order, so the thank-you page can show the files.
// POST {action:"member_library"} with a signed-in member's Supabase JWT returns
// the ebook, audiobook, and companion course for that member's personal use,
// provided their Remote MPS course_access is active (or test). No buyer token
// is exposed on this path, and signed links expire like buyer links.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { clean, cors, db, json, refreshSiteUrl } from "../_shared/http.ts";
import { createCheckout, paymentsOn, priceCents } from "../_shared/stripe.ts";
import { itemsFor } from "../_shared/buyers.ts";
import { BUCKET, CHAPTERS, EBOOK, CLONE_MASTER_EBOOK, AUDIOBOOK_FULL, LESSONS } from "../_shared/catalog.ts";

const TTL = 6 * 3600;

function storage() {
  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  return createClient(url, key, { auth: { persistSession: false } }).storage.from(BUCKET);
}

async function signMany(paths: string[], download = false) {
  const s = storage();
  const out: Record<string, string> = {};
  await Promise.all(paths.map(async (p) => {
    const { data } = await s.createSignedUrl(p, TTL, download ? { download: true } : undefined);
    out[p] = data?.signedUrl || "";
  }));
  return out;
}

// One payload builder for both audiences: buyers get only the items they
// purchased; signed-in Remote MPS members get all three for personal use.
async function libraryPayload(items: string[]) {
  const out: Record<string, unknown> = {};
  if (items.includes("ebook")) {
    const view = await signMany([EBOOK.path]);
    const dl = await signMany([EBOOK.path], true);
    out.ebook = { title: EBOOK.title, view: view[EBOOK.path], download: dl[EBOOK.path] };
  }
  if (items.includes("audiobook")) {
    const play = await signMany(CHAPTERS.map((c) => c.path));
    const dl = await signMany([AUDIOBOOK_FULL.path, ...CHAPTERS.map((c) => c.path)], true);
    out.audiobook = {
      full: { title: AUDIOBOOK_FULL.title, download: dl[AUDIOBOOK_FULL.path], size_mb: AUDIOBOOK_FULL.size_mb },
      chapters: CHAPTERS.map((c) => ({ n: c.n, title: c.title, seconds: c.seconds, play: play[c.path], download: dl[c.path] })),
    };
  }
  if (items.includes("course")) {
    const play = await signMany(LESSONS.map((l) => l.path));
    const sheets = await signMany(LESSONS.map((l) => l.sheet), true);
    out.course = { lessons: LESSONS.map((l) => ({ n: l.n, title: l.title, goes_with: l.goes_with, play: play[l.path], sheet: sheets[l.sheet] })) };
  }
  return out;
}

function payloadComplete(p: Record<string, any>) {
  return !!(p.ebook?.view && p.ebook?.download && p.clone_master?.download &&
    p.audiobook?.full?.download &&
    p.audiobook.chapters?.length === CHAPTERS.length &&
    p.audiobook.chapters.every((c: any) => c.play && c.download) &&
    p.course?.lessons?.length === LESSONS.length &&
    p.course.lessons.every((l: any) => l.play && l.sheet));
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "GET" && req.method !== "POST") return json({ ok: false }, 405, origin);
  const u = new URL(req.url);
  let token = (u.searchParams.get("t") || "").trim();
  let unlockItem = "";
  let action = "";
  if (req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    token = clean(body.t || body.token, 100) || token;
    unlockItem = clean(body.item, 30);
    action = clean(body.action, 40);
  }
  const sessionId = (u.searchParams.get("session_id") || "").trim();
  const client = db();

  // Signed-in Remote MPS member library (personal consumption). The JWT is
  // verified with Supabase Auth, then course_access must be active/test —
  // the same gate as course-content. A buyer access token never works here,
  // and this path never returns one.
  if (action === "member_library") {
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (!jwt) return json({ ok: false, error: "Please sign in to open your product library." }, 401, origin);
    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const userRes = await fetch(url + "/auth/v1/user", { headers: { apikey: anon, Authorization: "Bearer " + jwt } });
    if (!userRes.ok) return json({ ok: false, error: "Your session has expired. Please sign in again." }, 401, origin);
    const user = await userRes.json().catch(() => ({}));
    const email = String(user.email || "").toLowerCase();
    if (!email) return json({ ok: false, error: "Please sign in to open your product library." }, 401, origin);
    const { data: access } = await client.from("course_access").select("status, course, source").eq("email", email).maybeSingle();
    if (!access || !["active", "test"].includes(access.status)) {
      return json({ ok: false, code: "no_access", error: "Your product library opens with active Remote MPS membership. Sign in with the email you used at checkout, or contact hello@mortgagefreemovement.com." }, 403, origin);
    }
    await client.from("course_access").update({ user_id: user.id, updated_at: new Date().toISOString() }).eq("email", email);
    const memberItems = ["ebook", "audiobook", "course"];
    const payload = await libraryPayload(memberItems);
    // Clean clone master for the member's own setup (member-only; buyers
    // never see it and the personal ebook copy stays Larry's QR edition).
    const cloneDl = await signMany([CLONE_MASTER_EBOOK.path], true);
    payload.clone_master = {
      title: CLONE_MASTER_EBOOK.title,
      download: cloneDl[CLONE_MASTER_EBOOK.path],
      pages: CLONE_MASTER_EBOOK.pages,
      qr_slots: CLONE_MASTER_EBOOK.qr_slots,
    };
    if (!payloadComplete(payload)) {
      return json({ ok: false, error: "Your product library is temporarily unavailable. Please try again in a few minutes." }, 502, origin);
    }
    return json({
      ok: true, member: true, personal_use: true, email,
      items: memberItems, locked: [], expires_in: TTL, ...payload,
    }, 200, origin);
  }

  if (!token && sessionId) {
    if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(sessionId)) return json({ ok: false, error: "bad session" }, 400, origin);
    const { data: order } = await client.from("orders").select("email").eq("stripe_session_id", sessionId).maybeSingle();
    if (!order) return json({ ok: false, pending: true }, 202, origin);
    const { data: b } = await client.from("buyers").select("access_token").eq("email", order.email).maybeSingle();
    if (!b) return json({ ok: false, pending: true }, 202, origin);
    token = b.access_token;
  }
  if (!/^[0-9a-f]{48}$/.test(token)) return json({ ok: false, error: "This link is not valid." }, 404, origin);

  const { data: buyer } = await client.from("buyers").select("email, first_name").eq("access_token", token).maybeSingle();
  if (!buyer) return json({ ok: false, error: "This link is not valid." }, 404, origin);
  const items = await itemsFor(client, buyer.email);
  const prices = {
    audiobook: await priceCents("AUDIOBOOK_PRICE_CENTS", 1200),
    course: await priceCents("COURSE_PRICE_CENTS", 3700),
  };
  if (req.method === "POST") {
    if (unlockItem !== "audiobook" && unlockItem !== "course") return json({ ok: false, error: "Choose an item to unlock." }, 400, origin);
    if (items.includes(unlockItem)) return json({ ok: true, already_owned: true, redirect: "/access/?t=" + token + "#" + unlockItem }, 200, origin);
    if (!(await paymentsOn())) return json({ ok: false, error: "Payments are switched off." }, 403, origin);
    const site = await refreshSiteUrl();
    const amount = prices[unlockItem as keyof typeof prices];
    const name = unlockItem === "audiobook" ? "The FLIP Method audiobook (digital download)" : "FLIP Method Companion Course (digital access)";
    try {
      const session = await createCheckout({
        mode: "payment",
        customer_email: buyer.email,
        success_url: site + "/access/?t=" + token + "&unlocked=" + unlockItem + "#" + unlockItem,
        cancel_url: site + "/access/?t=" + token + "#" + unlockItem,
        "payment_intent_data[description]": "Mortgage Free Movement: " + name,
        "payment_intent_data[metadata][app]": "mfm",
        "metadata[app]": "mfm",
        "metadata[kind]": unlockItem,
        "metadata[source]": "access_unlock",
        "metadata[email]": buyer.email,
        "metadata[first_name]": buyer.first_name || "",
        "line_items[0][quantity]": "1",
        "line_items[0][price_data][currency]": "usd",
        "line_items[0][price_data][unit_amount]": String(amount),
        "line_items[0][price_data][product_data][name]": name,
      });
      if (!session.url) return json({ ok: false, error: "Checkout could not start." }, 502, origin);
      return json({ ok: true, url: session.url }, 200, origin);
    } catch {
      return json({ ok: false, error: "Checkout could not start. Please try again." }, 502, origin);
    }
  }
  const locked = (["audiobook", "course"] as const).filter((i) => !items.includes(i)).map((i) => ({ item: i, price_cents: prices[i] }));
  const out: Record<string, unknown> = { ok: true, token, first_name: buyer.first_name || "", items, locked, ...(await libraryPayload(items)) };
  return json(out, 200, origin);
});