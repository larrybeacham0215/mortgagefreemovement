// Live chat for join.mortgagefreemovement.com — autonomous rule-based replies
// in Larry's approved flow. Logs conversations, captures leads, flags escalations.
// Deploy: supabase functions deploy chat --no-verify-jwt
import { addBrevoContact, sendEmail } from "../_shared/brevo.ts";
import { clean, cors, db, EMAIL_RE, hashIp, json } from "../_shared/http.ts";

const CHECKOUT = "https://join.mortgagefreemovement.com/checkout.html";
const SITE = "https://join.mortgagefreemovement.com/";
const DISCLAIMER = "Quick note: this is training/education, not a guarantee of income. Results vary with effort and market conditions, and many participants may earn little or nothing.";

function replyFor(msg: string, stage: string, conv: any): { reply: string; stage: string; escalate?: string } {
  const m = msg.toLowerCase();
  const has = (...ws: string[]) => ws.some((w) => m.includes(w));

  if (has("refund", "chargeback", "charged", "lawyer", "legal", "attorney", "scam", "complaint", "angry", "payment failed", "card declined", "declined", "dispute", "cancel my", "sue")) {
    return { stage: "escalated", escalate: "payment/complaint/legal: " + msg.slice(0, 200),
      reply: "I'm flagging this for Larry personally — he reviews flagged chats and will follow up. If you haven't shared your email yet, drop it here so he can reach you. You can also email hello@mortgagefreemovement.com. For guarantee claims: complete all modules + checklist, apply 90 days with documented activity, and if you've earned no income from it, request your $100 refund within 12 months of completion with your documentation; approved refunds return to your original payment method within 10 business days." };
  }
  if (has("guarantee", "money back", "risk")) {
    return { stage, reply: "Here's our guarantee: complete all modules and the completion checklist, actively apply the training for 90 days with documented activity, and if you've earned no income from applying it, you may request a full refund of your $100 enrollment within 12 months of completing the course. Email hello@mortgagefreemovement.com with your documentation; approved refunds go back to your original payment method within 10 business days. It's a conditional refund of the enrollment fee — not a guarantee of income. Want the checkout link, or other questions first?" };
  }
  if (has("how much", "price", "cost", "earn", "paid", "daily", "1000", "$1,000", "income", "make money", "compensation", "commission")) {
    return { stage, reply: "Two ways people earn with this: (1) Front end — daily sales of the FLIP Method book plus add-ons/upsell through your own checkout, and you keep 100% of add-on/upsell sale prices (before processing/taxes). The training teaches you to set that up. (2) Back end — $1,000 per homeowner who enrolls through our back-end partner, paid weekly. Training is a one-time $100. " + DISCLAIMER + " Want me to send the checkout link, or do you have questions first?" };
  }
  if (has("watched both", "watched step", "watched them", "watched in full", "yes watched") && !has("haven't", "havent", "not yet")) {
    return { stage: "checkout_sent", reply: "Perfect — thanks for watching both in full. Any questions before moving forward to get your training kit? If you're good, here's your checkout link right here in chat — Remote MPA Certification Training + Launch Kit ($100 one-time): " + CHECKOUT + " After checkout you'll land on a congratulations page with your login steps, and a welcome email with set-password access. Any trouble, tell me here and I'll flag Larry." };
  }
  if (has("video", "step one", "step two", "watch", "link") && !has("checkout", "enroll", "buy")) {
    return { stage, reply: "You're already in the right place — the Step One and Step Two videos are right here on this page. Watch both in full, then come back to this chat and tell me. I'll answer your questions and drop the checkout link here when you're ready." };
  }
  if (has("checkout", "enroll", "ready to go", "sign up", "buy", "start", "join", "training kit", "i'm in", "im in")) {
    return { stage: "checkout_sent", reply: "Love it. Before I send you to checkout — any questions before moving forward to get your training kit? If you're good, here's enrollment for Remote MPA Certification Training + Launch Kit ($100 one-time): " + CHECKOUT + " After you enroll, watch for the welcome email with your course login. If anything looks off at checkout, tell me here and I'll flag Larry." };
  }

  // Broad common-sense FAQ coverage
  if (has("experience", "beginner", "new to", "skills", "background check", "qualified", "qualify")) {
    return { stage, reply: "No experience or special skills needed to start, and no background check. The training teaches it from the ground up — positioning, lead generation, the book front end, and handing qualified homeowners into the back-end process. What it does take is consistent daily activity. " + DISCLAIMER + " Have you watched Step One and Step Two in full yet?" };
  }
  if (has("how long", "time", "hours", "part time", "part-time", "full time", "schedule", "when can i start", "how fast")) {
    return { stage, reply: "You work it on your schedule — part time, full time, or some of the time, from a phone or laptop. You can start the training as soon as you enroll; how fast you earn depends on how consistently you put it into action, and no timeline is guaranteed. Want the checkout link, or more questions first?" };
  }
  if (has("laptop", "phone", "computer", "equipment", "internet")) {
    return { stage, reply: "Just a phone or laptop and an internet connection. The course walks you through setting up your accounts and pages step by step, and Module 0 Lesson 1 covers a Done For You option if you'd rather our agency build the setup for you. Have you watched both videos in full?" };
  }
  if (has("mlm", "multi-level", "multilevel", "pyramid", "recruit")) {
    return { stage, reply: "This isn't built around recruiting a downline. You learn to earn two ways: front-end book/add-on/upsell sales through your own checkout (you keep 100% of add-on/upsell sale prices before processing/taxes), and $1,000 per homeowner who enrolls through our back-end partner, paid weekly. " + DISCLAIMER };
  }
  if (has("license", "licensed", "mortgage broker", "lender", "real estate")) {
    return { stage, reply: "You're trained as an educator/connector, not a lender or mortgage broker — you don't originate loans or give personalized financial advice. You help homeowners understand the approach and connect qualified ones into the back-end process. If your state or situation has specific licensing questions, tell me here and I'll flag Larry to respond personally." };
  }
  if (has("book", "flip method", "audiobook", "ebook")) {
    return { stage, reply: "The FLIP Method book is the front-end door: homeowners buy it ($4.99, optional $12 audiobook add-on, $37 companion course upsell on Larry's site), and the training teaches you to build your own version with resell rights connected to your own Stripe — daily sales, you keep 100% of add-on/upsell sale prices before fees/taxes. Sales aren't guaranteed; they come from your daily activity." };
  }
  if (has("done for you", "dfy", "build it for me", "not technical", "agency")) {
    return { stage, reply: "Yes — Module 0, Lesson 1 is our Done For You agency option for people who don't want to do the technical setup: we build your book site, checkout, upsell, email, and live chat flow connected to your own Stripe, one-time fee (price and checkout link are in that first lesson). You still own every account. Enroll first, then decide in Lesson 1: " + CHECKOUT };
  }
  if (has("support", "community", "help", "mentor", "coaching", "alone")) {
    return { stage, reply: "You're not on your own — training, launch kit checklists, and this chat for questions. Anything I can't answer gets flagged for Larry personally. Have you watched Step One and Step Two in full?" };
  }
  if (has("login", "password", "access", "welcome email", "can't get in", "cant get in", "enrolled", "already paid", "already bought")) {
    return { stage: "escalated", escalate: "access/login help: " + msg.slice(0,200),
      reply: "Let's get you in: (1) check your inbox/spam for the welcome email from hello@mortgagefreemovement.com with the set-password link; (2) or go to https://join.mortgagefreemovement.com/course/ and create/sign in with the same email you used at checkout. I'm also flagging this for Larry — drop your checkout email here so he can verify your access personally." };
  }
  if (has("pay with", "payment method", "credit card", "debit", "paypal", "apple pay", "installment", "payment plan", "monthly")) {
    return { stage, reply: "Enrollment is a one-time $100 through Stripe hosted checkout — card details go to Stripe, never to us or this chat. There's no subscription. Here's the link when you're ready: " + CHECKOUT };
  }
  if (has("who is larry", "who are you", "owner", "beacham", "legit", "real company", "trust")) {
    return { stage, reply: "Larry Beacham is the owner — Mortgage Free Movement is operated by Beacham Enterprises, Odessa, Florida. Larry wrote The FLIP Method book and built this training. Anything you'd like Larry to answer personally, ask here and I'll flag it for him with your email." };
  }
  if (has("remote", "work from home", "location", "where", "state", "country", "outside")) {
    return { stage, reply: "It's remote — phone or laptop, your schedule, helping homeowners online. If you're outside the US or have a state-specific question, drop your city/state and email here and I'll flag Larry to confirm personally." };
  }
  if (has("homeowner", "mortgage", "pay off", "payoff", "interest", "heloc")) {
    return { stage, reply: "On the homeowner side, the approach helps families understand their true interest cost and build a payoff plan using cash flow more efficiently — education and coaching, not lending, and no payoff timeline is guaranteed for anyone. As a trainee you learn to start those conversations and connect qualified homeowners into the back-end process, where you can earn $1,000 per enrolled homeowner, paid weekly. " + DISCLAIMER };
  }
  if (msg.includes("?") && msg.length > 12) {
    return { stage: "escalated", escalate: "unanswered question for Larry: " + msg.slice(0, 300),
      reply: "Good question — that one needs Larry's eyes, so I'm flagging it for him personally. Drop your email here so he can respond directly. Meanwhile: training is $100 one-time, front-end daily book/add-on sales you keep 100% of, back-end $1,000 per enrolled homeowner paid weekly, with a conditional guarantee. " + DISCLAIMER };
  }
  if (stage === "start" || stage === "greeted") {
    return { stage: "qualifying", reply: "Thanks for that. Have you watched Step One and Step Two in full? They're right here on this page if not. If you have watched both, do you have any questions before moving forward to get your training kit? If no questions, say \"ready\" and I'll drop the checkout link right here in chat." };
  }
  if (/^(yes|yeah|yep|watched|done|no questions|none)\b/.test(m)) {
    return { stage: "checkout_sent", reply: "Perfect. Here's enrollment for Remote MPA Certification Training + Launch Kit ($100 one-time): " + CHECKOUT + " Watch for the welcome email with your course login after checkout. Any trouble, tell me here." };
  }
  if (/^(no|not yet|haven't|havent)\b/.test(m)) {
    return { stage: "qualifying", reply: "No problem — Step One and Step Two are right here on this page. Watch both in full, then come back to this chat and tell me. I'll answer your questions and drop the checkout link here." };
  }
  return { stage: stage === "start" ? "qualifying" : stage,
    reply: "Got it. To point you right: have you watched Step One and Step Two in full? They're on this page. If you're ready to enroll, say \"ready\" and I'll drop the checkout link right here in chat. If you have a specific question (price, how you earn, guarantee), ask it here." };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: "Bad request." }, 400, origin); }
  if (clean(body.website)) return json({ ok: true, reply: "Thanks!" }, 200, origin); // honeypot
  const visitor = clean(body.visitor_id, 80);
  const message = clean(body.message, 500);
  const page = clean(body.page, 500);
  if (!visitor || !message) return json({ ok: false, error: "Message required." }, 400, origin);

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const ipHash = await hashIp(ip);
  const client = db();
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await client.from("chat_messages").select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash).eq("role", "visitor").gte("created_at", since);
  if ((count ?? 0) >= 40) return json({ ok: true, reply: "You've sent a lot of messages — give it a few minutes, or email hello@mortgagefreemovement.com." }, 200, origin);

  let { data: conv } = await client.from("chat_conversations").select("*").eq("visitor_id", visitor).maybeSingle();
  if (!conv) {
    const ins = await client.from("chat_conversations")
      .insert({ visitor_id: visitor, stage: "start", page, ip_hash: ipHash }).select("*").single();
    conv = ins.data;
    if (!conv) return json({ ok: false, error: "Chat unavailable." }, 500, origin);
  }
  await client.from("chat_messages").insert({ conversation_id: conv.id, role: "visitor", body: message, ip_hash: ipHash });

  // Capture email / name / city / source opportunistically
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  const emailMatch = message.match(/[^\s@]+@[^\s@]+\.[^\s@]{2,}/);
  const email = emailMatch ? emailMatch[0].toLowerCase() : "";
  if (email && EMAIL_RE.test(email)) updates.email = email;
  const nameMatch = message.match(/(?:my name is|i'm|i am)\s+([A-Za-z]{2,30})/i);
  if (nameMatch && !conv.name) updates.name = nameMatch[1];
  const cityMatch = message.match(/(?:from|in)\s+([A-Z][a-zA-Z .]{2,40}?)(?:,|\.|$)/);
  if (cityMatch && !conv.city) updates.city = cityMatch[1].trim();
  for (const s of ["Jobs/Sales", "Gigs/computer", "domestic", "labor", "Craigslist", "Facebook", "Google", "referral"]) {
    if (message.toLowerCase().includes(s.toLowerCase())) updates.source_section = s;
  }

  const { reply, stage, escalate } = replyFor(message, conv.stage || "start", conv);
  updates.stage = stage;
  if (escalate) { updates.escalated = true; updates.escalation_reason = escalate; }
  updates.summary = ((conv.summary || "") + " | " + message.slice(0, 120)).slice(-800);
  await client.from("chat_conversations").update(updates).eq("id", conv.id);
  await client.from("chat_messages").insert({ conversation_id: conv.id, role: "bot", body: reply, ip_hash: ipHash });

  if (escalate && !conv.escalated) {
    const { data: cfgE } = await client.from("app_config").select("value").eq("key", "BREVO_API_KEY").maybeSingle();
    await sendEmail("larrybeacham@gmail.com", "Live chat escalation — Mortgage Free Movement",
      "<p>A live chat visitor needs your response.</p><p><strong>Reason:</strong> " + escalate.replace(/</g,"&lt;") + "</p><p><strong>Visitor email:</strong> " + (((updates.email as string) || conv.email || "not captured yet")) + "</p><p><strong>Name/city/source:</strong> " + ((updates.name as string) || conv.name || "-") + " / " + ((updates.city as string) || conv.city || "-") + " / " + ((updates.source_section as string) || conv.source_section || "-") + "</p><p><strong>Conversation ID:</strong> " + conv.id + " (Supabase chat_conversations, escalated=true)</p>",
      undefined, (cfgE?.value || "").trim() || undefined);
  }
  const finalEmail = (updates.email as string) || conv.email || "";
  if (finalEmail) {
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
  return json({ ok: true, reply, stage, escalated: !!escalate, conversation_id: conv.id }, 200, origin);
});
