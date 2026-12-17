// Live chat for join.mortgagefreemovement.com — ManyChat-style interactive flow.
// Quick-reply buttons + typed answers understood in context (state machine).
// Logs conversations, captures leads, flags escalations for Larry.
// Deploy: supabase functions deploy chat --no-verify-jwt
import { addBrevoContact, sendEmail } from "../_shared/brevo.ts";
import { clean, cors, db, EMAIL_RE, hashIp, json } from "../_shared/http.ts";

const CHECKOUT = "https://join.mortgagefreemovement.com/checkout.html";
const SITE = "https://join.mortgagefreemovement.com/";
const DISCLAIMER = "Education only — no income is guaranteed. Results vary with effort, and many participants may earn little or nothing.";

type Btn = { label: string; value?: string; action?: string; url?: string; target?: string };
type Out = { replies: string[]; buttons: Btn[]; stage: string; escalate?: string;
  watched?: boolean | null; name?: string; city?: string; source?: string };

const B = {
  watchedYes: { label: "✅ Yes, watched both", value: "Yes, I watched both in full" },
  notYet: { label: "▶️ Not yet", value: "Not yet" },
  questions: { label: "❓ I have questions", value: "I have questions" },
  another: { label: "❓ Another question", value: "Another question" },
  ready: { label: "✅ I'm ready — checkout", value: "I'm ready, send checkout" },
  watchedNow: { label: "✅ I've watched them now", value: "I've watched them now" },
  showVideos: { label: "▶️ Show me the videos", value: "Show me the videos", action: "scroll", target: "inside" },
  skip: { label: "Skip for now", value: "Skip" },
  talkLarry: { label: "🙋 Talk to Larry", value: "Talk to Larry" },
};
const TOPIC_BTNS: Btn[] = [
  { label: "💡 How does it work?", value: "How does it work?" },
  { label: "💰 How do I earn?", value: "How do I earn?" },
  { label: "🏷️ What does it cost?", value: "What does it cost?" },
  { label: "🛡️ Guarantee?", value: "Is there a guarantee?" },
  { label: "🎓 Experience needed?", value: "Do I need experience?" },
  { label: "⏰ Time needed?", value: "How much time does it take?" },
  { label: "🛠️ Done-For-You?", value: "Tell me about Done For You" },
  B.talkLarry,
];
const SOURCE_BTNS: Btn[] = [
  { label: "Craigslist Jobs/Sales", value: "Craigslist Jobs/Sales" },
  { label: "Craigslist Gigs/computer", value: "Craigslist Gigs/computer" },
  { label: "Craigslist domestic", value: "Craigslist domestic" },
  { label: "Craigslist labor", value: "Craigslist labor" },
  { label: "Somewhere else", value: "Somewhere else" },
];

function topicAnswer(m: string): string[] | null {
  const has = (...ws: string[]) => ws.some((w) => m.includes(w));
  if (has("how does it work", "how it works", "what is this", "what exactly", "explain")) return [
    "Here's the short version: you learn to help everyday homeowners understand what their mortgage is really costing them — and earn two ways doing it.",
    "The training walks you through it step by step: positioning, getting conversations started, your front-end book offers, and connecting qualified homeowners into our back-end process. No experience needed to start."];
  if (has("earn", "paid", "daily", "income", "make money", "1000", "$1,000", "compensation", "commission", "mlm", "pyramid", "recruit")) return [
    "Two ways: (1) Front end — daily sales of the FLIP Method book plus add-ons/upsell through your OWN checkout. You keep 100% of add-on/upsell sale prices (before processing/taxes), and the training teaches you to set it up.",
    "(2) Back end — $1,000 for every homeowner you help who enrolls through our back-end partner, paid weekly. It's not built on recruiting a downline.",
    DISCLAIMER];
  if (has("cost", "price", "how much", "pay with", "payment", "paypal", "installment", "monthly", "subscription")) return [
    "Training is a one-time $100 — Remote MPA Certification Training + Launch Kit. No subscription, no monthly fee.",
    "Checkout is through Stripe, so your card details go to Stripe, never to us or this chat."];
  if (has("guarantee", "money back", "risk", "refund policy")) return [
    "Yes — complete all modules and the completion checklist, actively apply the training for 90 days with documented activity, and if you've earned no income from applying it, you can request a full refund of your $100 within 12 months of completing the course.",
    "Email hello@mortgagefreemovement.com with your documentation; approved refunds return to your original payment method within 10 business days. It's a conditional refund of the fee — not a guarantee of income."];
  if (has("experience", "beginner", "skills", "background check", "qualify", "license", "licensed", "broker", "lender")) return [
    "No experience, degree, or license needed to start, and no background check. You're trained as an educator/connector — not a lender — so you don't originate loans or give personalized financial advice.",
    "The training starts from zero: the problem, the words, the setup, the daily activity."];
  if (has("time", "hours", "part time", "part-time", "full time", "schedule", "how long", "how fast", "when can i start")) return [
    "Your schedule — part time or full time, from a phone or laptop. You can start training as soon as you enroll.",
    "How fast anything comes in depends on consistent daily activity; no timeline is guaranteed."];
  if (has("done for you", "dfy", "build it for me", "not technical", "agency", "set it up for me")) return [
    "Yes — Module 0, Lesson 1 is our Done-For-You agency option if you'd rather not do the technical setup. Larry's agency builds your book site, checkout, upsell, email, and chat flow connected to your own Stripe, one-time fee (price is in that first lesson).",
    "You still own every account. You'd enroll first, then decide in Lesson 1."];
  if (has(" book", "books", "flip", "audiobook", "ebook")) return [
    "The FLIP Method book is your front-end door: homeowners buy it ($4.99, optional $12 audiobook, $37 companion course upsell on Larry's site).",
    "Training teaches you to build your own version with resell rights connected to your own Stripe — daily sales, you keep 100% of add-on/upsell sale prices before fees/taxes. Sales come from your daily activity; they aren't guaranteed."];
  if (has("support", "community", "mentor", "coaching", "alone", "help me")) return [
    "You're not on your own — step-by-step training, launch-kit checklists, community support, and this chat. Anything I can't answer gets flagged for Larry personally."];
  if (has("who is larry", "who are you", "owner", "beacham", "legit", "real company", "trust")) return [
    "I'm Debra, Larry's assistant. Larry Beacham is the owner — Mortgage Free Movement is operated by Beacham Enterprises in Odessa, Florida. Larry wrote The FLIP Method book and built this training.",
    "Want Larry to answer anything personally? Tap Talk to Larry and leave your email, and I'll flag it for him."];
  if (has("remote", "work from home", "location", "where are", "state", "country", "outside")) return [
    "Fully remote — phone or laptop, your schedule, helping homeowners online. Outside the US or a state-specific question? Leave your city/state and email and I'll flag it for Larry to confirm personally."];
  if (has("homeowner", "mortgage", "pay off", "payoff", "interest", "heloc")) return [
    "For homeowners, the approach helps families see their true interest cost and build a payoff plan using cash flow more efficiently — education, not lending, and no payoff timeline is guaranteed.",
    "You learn to start those conversations and connect qualified homeowners into the back-end process ($1,000 per enrolled homeowner, paid weekly)."];
  if (has("laptop", "phone", "computer", "equipment", "internet")) return [
    "Just a phone or laptop and internet. The course walks you through every account and page, and the Done-For-You option in Module 0 Lesson 1 exists if you'd rather we build it."];
  if (has("what do i get", "what's included", "whats included", "course include", "modules", "training include")) return [
    "You get Remote MPA Certification Training + Launch Kit: Modules 0–9, step-by-step setup of your own book site/checkout with resell rights to the book, add-on and course on your own Stripe, conversation guides, checklists, and community support.",
    "One-time $100, with the conditional guarantee I can walk you through."];
  return null;
}

function flow(msg: string, conv: any): Out {
  const m = msg.toLowerCase().trim();
  const has = (...ws: string[]) => ws.some((w) => m.includes(w));
  const stage: string = conv.stage || "welcome";
  const watched: boolean | null = conv.watched ?? null;
  const first = conv.name && conv.name !== "-" ? " " + String(conv.name).split(" ")[0] : "";

  const menu = (lead?: string): Out => ({
    stage: "questions",
    replies: [lead || "Of course — what would you like to know? Tap a topic, or just type your question."],
    buttons: [...TOPIC_BTNS, ...(watched ? [B.ready] : [B.watchedYes, B.notYet])],
  });
  const afterAnswer = (replies: string[]): Out => ({
    stage: "questions", replies: [...replies, "Anything else on your mind?"],
    buttons: [B.another, ...(watched ? [B.ready] : [B.watchedYes, B.notYet, B.ready])],
  });
  const askName = (lead: string): Out => conv.name
    ? askCity(lead)
    : { stage: "ask_name", replies: [lead, "What's your first name?"], buttons: [B.questions] };
  const askCity = (lead?: string): Out => conv.city
    ? askSource(lead)
    : { stage: "ask_city", replies: [...(lead ? [lead] : []), "What city are you in?"], buttons: [B.skip, B.questions] };
  const askSource = (lead?: string): Out => conv.source_section
    ? preCheckout(lead)
    : { stage: "ask_source", replies: [...(lead ? [lead] : []), "And where did you find us?"], buttons: SOURCE_BTNS };
  const preCheckout = (lead?: string): Out => ({
    stage: "pre_checkout",
    replies: [...(lead ? [lead] : []), `Thanks${first} — you're all confirmed. Any questions before moving forward to get your training kit?`],
    buttons: [B.questions, { label: "✅ No questions — I'm ready", value: "No questions, I'm ready" }],
  });
  const checkout = (): Out => ({
    stage: "checkout_sent",
    replies: [`Here's your enrollment link${first} — Remote MPA Certification Training + Launch Kit, $100 one-time:`, CHECKOUT,
      "After checkout you'll land on a congratulations page with your login steps, and a welcome email with set-password access. Any trouble at all, come right back here."],
    buttons: [{ label: "🔗 Open checkout", value: "Open checkout", action: "url", url: CHECKOUT }, B.questions],
  });
  const watchedGate = (lead: string): Out => ({
    stage: "welcome", replies: [lead, "Quick confirm first: have you watched Step One and Step Two in full?"],
    buttons: [B.watchedYes, B.notYet, B.questions],
  });
  const notYetOut = (): Out => ({
    stage: "not_watched", watched: false,
    replies: ["No problem at all — that's the best place to start. Step One and Step Two are right here on this page; together they reveal the full picture.",
      "Watch both in full, then tap below (or just tell me) and we'll pick right back up. Questions in the meantime? Ask away."],
    buttons: [B.showVideos, B.watchedNow, B.questions],
  });
  const watchedYesOut = (): Out => ({ ...askName(`Perfect${first} — thanks for watching both in full. 🙌`), watched: true });

  // Escalations first (payment/complaint/legal/access) — never lose these in the flow.
  if (has("chargeback", "lawyer", "attorney", "scam", "complaint", "payment failed", "card declined", "declined", "dispute", "sue", "charged me", "refund my", "i want a refund", "cancel my enrollment")) {
    return { stage: "ask_email", escalate: "payment/complaint/legal: " + msg.slice(0, 200),
      replies: ["I'm flagging this for Larry personally — he reviews flagged chats himself. What's the best email for him to reach you?",
        "You can also email hello@mortgagefreemovement.com anytime."],
      buttons: [B.skip] };
  }
  if (has("login", "password", "can't get in", "cant get in", "welcome email", "already paid", "already bought", "already enrolled", "access my course")) {
    return { stage: "ask_email", escalate: "access/login help: " + msg.slice(0, 200),
      replies: ["Let's get you in: (1) check inbox/spam for the welcome email from hello@mortgagefreemovement.com with your set-password link; (2) or open https://join.mortgagefreemovement.com/course/ and sign in / create your account with the same email you used at checkout.",
        "I'm also flagging Larry — drop your checkout email here so he can verify your access personally."],
      buttons: [B.skip] };
  }
  if (has("talk to larry", "speak to larry", "talk to a human", "real person", "call me")) {
    return { stage: "ask_email", escalate: "asked for Larry: " + msg.slice(0, 200),
      replies: ["You got it — I'll flag this for Larry personally. What's the best email for him to reply to?"], buttons: [B.skip] };
  }

  // Email capture context
  if (stage === "ask_email") {
    if (/@/.test(msg)) return { stage: "questions",
      replies: ["Got it — Larry will follow up at that email. Anything else I can answer right here in the meantime?"],
      buttons: [B.another, ...(watched ? [B.ready] : [B.watchedYes, B.notYet])] };
    if (has("skip", "no thanks", "never mind")) return menu("No problem. What else can I answer for you?");
    return { stage: "ask_email", replies: ["Just drop your email here (like name@example.com) and Larry will reply personally — or tap Skip."],
      buttons: [B.skip] };
  }

  // Questions menu — from anywhere, never loops back to watched if answered.
  if (has("i have questions", "another question", "have a question", "ask a question") || m === "questions") {
    return menu(stage === "questions" ? "Sure — pick a topic or type your question:" : undefined);
  }

  // Ready / checkout intent — gated on watched confirmation only.
  const readyIntent = has("ready to go", "i'm ready", "im ready", "send checkout", "checkout link", "no questions", "enroll", "sign up", "i'm in", "im in", "let's go", "lets go", "get started", "start now") || m === "ready";
  if (readyIntent) {
    if (!watched) return watchedGate("Love it — let's get you set up.");
    if (stage === "pre_checkout" || stage === "checkout_sent" || conv.source_section) return checkout();
    return askName("Love it — let's get you set up.");
  }

  // Watched answers (buttons or typed), in any stage where it matters.
  const saysWatched = has("watched both", "watched them", "watched in full", "watched step", "i've watched", "ive watched", "watched it", "watched the videos", "finished watching", "done watching")
    && !has("haven't", "havent", "not yet", "didn't", "didnt");
  const saysNotYet = has("not yet", "haven't watched", "havent watched", "didn't watch", "didnt watch", "haven't seen", "not watched", "show me the videos", "where are the videos", "watch the videos");
  if (saysWatched) return watchedYesOut();
  if (saysNotYet) return notYetOut();

  // Topic questions anywhere (typed free text or topic buttons) — but never
  // hijack a capture answer (e.g. source "Facebook" contains "book").
  const capturing = ["ask_name","ask_city","ask_source","ask_source_other"].includes(stage);
  const topic = capturing ? null : topicAnswer(m);
  if (topic) return afterAnswer(topic);

  // Contextual yes/no — meaning depends on where we are.
  const yes = /^(yes|yeah|yep|yup|sure|ok|okay|correct|i did|i have|done|👍)\b/.test(m);
  const no = /^(no|nope|not really|i haven't|havent|haven't)\b/.test(m);
  if (stage === "welcome" || stage === "not_watched" || stage === "start" || stage === "greeted" || stage === "qualifying") {
    if (yes) return watchedYesOut();
    if (no) return notYetOut();
  }
  if (stage === "pre_checkout") {
    if (yes || no) return checkout(); // "any questions?" — no = ready; yes handled by questions intent above
  }
  if (stage === "questions" && (yes || no)) {
    return { stage: "questions", replies: ["Want another topic, or are you ready for the checkout link?"],
      buttons: [B.another, ...(watched ? [B.ready] : [B.watchedYes, B.notYet])] };
  }

  // Capture steps: typed answers advance the flow.
  if (stage === "ask_name") {
    if (has("skip")) return { ...askCity("No problem."), name: "-" };
    const name = msg.replace(/^(my name is|i'm|i am|this is|it's|its)\s+/i, "").replace(/[^A-Za-z' -]/g, "").trim().split(/\s+/).slice(0, 2).join(" ");
    if (name.length >= 2) return { ...askCity(`Nice to meet you, ${name.split(" ")[0]}!`), name };
    return { stage: "ask_name", replies: ["What should I call you? Just your first name is fine."], buttons: [B.skip, B.questions] };
  }
  if (stage === "ask_city") {
    if (has("skip")) return { ...askSource("All good."), city: "-" };
    const city = msg.replace(/^(i'm in|i am in|from|in)\s+/i, "").replace(/[.!]+$/, "").trim().slice(0, 60);
    if (city.length >= 2) return { ...askSource(`${city} — great.`), city };
    return { stage: "ask_city", replies: ["What city are you in?"], buttons: [B.skip, B.questions] };
  }
  if (stage === "ask_source") {
    if (has("somewhere else", "other")) return { stage: "ask_source_other",
      replies: ["Where'd you find us? Just type it — Facebook, Google, a friend, wherever."], buttons: [B.skip] };
    const src = ["Jobs/Sales", "Gigs/computer", "domestic", "labor"].find((s) => m.includes(s.toLowerCase()));
    if (src) return { ...preCheckout(), source: "Craigslist " + src };
    if (msg.length >= 2) return { ...preCheckout(), source: msg.slice(0, 60) };
    return { stage: "ask_source", replies: ["Where did you find us? Tap one, or type it."], buttons: SOURCE_BTNS };
  }
  if (stage === "ask_source_other") {
    if (has("skip")) return preCheckout("All good.");
    return { ...preCheckout(), source: msg.slice(0, 60) };
  }

  // Greetings / small talk
  if (/^(hi|hey|hello|yo|good morning|good afternoon|good evening)\b/.test(m) && msg.length < 30) {
    if (watched) return menu(`Hey${first}! 👋 What can I do for you?`);
    return watchedGate(`Hey${first}! 👋 I'm Debra, Larry's assistant — thanks for checking us out.`);
  }
  if (has("thank")) {
    return { stage, replies: ["You're welcome! Anything else — another question, or ready for your checkout link?"],
      buttons: [B.another, ...(watched ? [B.ready] : [B.watchedYes, B.notYet])] };
  }

  // Unknown real question -> escalate, but keep the conversation usable.
  if (msg.includes("?") && msg.length > 12) {
    return { stage: "ask_email", escalate: "unanswered question for Larry: " + msg.slice(0, 300),
      replies: ["Good question — that one deserves Larry's own answer, so I'm flagging it for him. What's the best email for his reply?",
        "Meanwhile I can answer price, guarantee, how you earn, and how it works right here — just tap a topic after you drop your email."],
      buttons: [B.skip] };
  }

  // Fallback: re-offer the current step's choices, never a dead loop.
  if (stage === "ask_name") return { stage, replies: ["What's your first name? (Or tap a button.)"], buttons: [B.skip, B.questions] };
  if (stage === "ask_city") return { stage, replies: ["What city are you in?"], buttons: [B.skip, B.questions] };
  if (stage === "ask_source") return { stage, replies: ["Where did you find us?"], buttons: SOURCE_BTNS };
  if (watched) return menu("Got it. What would you like to do next?");
  return watchedGate("Got it — thanks for that.");
}

function greeting(reset: boolean, conv: any): Out {
  return { stage: "welcome", watched: reset ? null : (conv.watched ?? null),
    replies: ["Hey 👋 I'm Debra, Larry's assistant here at Mortgage Free Movement. Thanks for checking us out.",
      "Quick question so I point you right: have you watched Step One and Step Two in full?"],
    buttons: [B.watchedYes, B.notYet, B.questions] };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: "Bad request." }, 400, origin); }
  if (clean(body.website)) return json({ ok: true, replies: ["Thanks!"], buttons: [] }, 200, origin); // honeypot
  const visitor = clean(body.visitor_id, 80);
  const message = clean(body.message, 500);
  const action = clean(body.action, 20);
  const page = clean(body.page, 500);
  if (!visitor || (!message && action !== "start")) return json({ ok: false, error: "Message required." }, 400, origin);

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const ipHash = await hashIp(ip);
  const client = db();
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await client.from("chat_messages").select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash).eq("role", "visitor").gte("created_at", since);
  if ((count ?? 0) >= 60) return json({ ok: true, replies: ["You've sent a lot of messages — give it a few minutes, or email hello@mortgagefreemovement.com."], buttons: [] }, 200, origin);

  let { data: conv } = await client.from("chat_conversations").select("*").eq("visitor_id", visitor).maybeSingle();
  if (!conv) {
    const ins = await client.from("chat_conversations")
      .insert({ visitor_id: visitor, stage: "welcome", page, ip_hash: ipHash }).select("*").single();
    conv = ins.data;
    if (!conv) return json({ ok: false, error: "Chat unavailable." }, 500, origin);
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  let out: Out;
  if (action === "start") {
    const reset = body.reset === true;
    if (reset) { conv = { ...conv, stage: "welcome", watched: null, name: null, city: null, source_section: null };
      updates.name = null; updates.city = null; updates.source_section = null; updates.watched = null; }
    out = greeting(reset, conv);
  } else {
    await client.from("chat_messages").insert({ conversation_id: conv.id, role: "visitor", body: message, ip_hash: ipHash });
    out = flow(message, conv);
    updates.summary = ((conv.summary || "") + " | " + message.slice(0, 120)).slice(-800);
  }

  // Capture email opportunistically from any message.
  const emailMatch = message.match(/[^\s@]+@[^\s@]+\.[^\s@]{2,}/);
  const email = emailMatch ? emailMatch[0].toLowerCase() : "";
  if (email && EMAIL_RE.test(email)) updates.email = email;

  updates.stage = out.stage;
  if (out.watched !== undefined) updates.watched = out.watched;
  if (out.name) updates.name = out.name;
  if (out.city) updates.city = out.city;
  if (out.source) updates.source_section = out.source;
  if (out.escalate) { updates.escalated = true; updates.escalation_reason = out.escalate; }
  await client.from("chat_conversations").update(updates).eq("id", conv.id);
  await client.from("chat_messages").insert({ conversation_id: conv.id, role: "bot", body: out.replies.join("\n"), ip_hash: ipHash });

  if (out.escalate && !conv.escalated) {
    const { data: cfgE } = await client.from("app_config").select("value").eq("key", "BREVO_API_KEY").maybeSingle();
    await sendEmail("larrybeacham@gmail.com", "Live chat escalation — Mortgage Free Movement",
      "<p>A live chat visitor needs your response.</p><p><strong>Reason:</strong> " + out.escalate.replace(/</g, "&lt;") + "</p><p><strong>Visitor email:</strong> " + (((updates.email as string) || conv.email || "not captured yet")) + "</p><p><strong>Name/city/source:</strong> " + ((updates.name as string) || conv.name || "-") + " / " + ((updates.city as string) || conv.city || "-") + " / " + ((updates.source_section as string) || conv.source_section || "-") + "</p><p><strong>Conversation ID:</strong> " + conv.id + " (Supabase chat_conversations, escalated=true)</p>",
      undefined, (cfgE?.value || "").trim() || undefined);
  }
  const finalEmail = (updates.email as string) || conv.email || "";
  if (finalEmail && email) {
    const tags = ["mfm-chat", "remote-mpa-prospect"];
    const { data: existing } = await client.from("leads").select("*").eq("email", finalEmail).maybeSingle();
    const rec = { email: finalEmail, first_name: (updates.name as string) || conv.name || existing?.first_name || null,
      source: existing?.source || "chat", page: page || SITE, tags: Array.from(new Set([...(existing?.tags ?? []), ...tags])),
      consent: existing?.consent || false, ip_hash: ipHash, updated_at: new Date().toISOString() };
    if (existing) await client.from("leads").update(rec).eq("id", existing.id);
    else await client.from("leads").insert(rec);
    const { data: cfgRows } = await client.from("app_config").select("value").eq("key", "BREVO_API_KEY").maybeSingle();
    await addBrevoContact(finalEmail, rec.first_name || "", "", tags, 6, (cfgRows?.value || "").trim() || undefined);
  }
  return json({ ok: true, replies: out.replies, reply: out.replies.join("\n\n"), buttons: out.buttons,
    stage: out.stage, escalated: !!out.escalate, conversation_id: conv.id }, 200, origin);
});
