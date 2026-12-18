// 30-day FLIP Method book-buyer email series.
// Day 1 = delivery email (variants by items bought, see deliveryEmail below).
// Days 2-30 = nurture emails below, one per day after purchase.
// EVERY email carries the buyer's RYU specialist link. The link is NEVER
// hardcoded here: it is resolved per buyer/tenant at send time
// (order metadata ryu_link -> app_config RYU_HOMEOWNER_LINK -> Larry default
// only on Larry's own site config). Tenant clones set their own
// RYU_HOMEOWNER_LINK in app_config so their buyers get THEIR link.
import { esc, POSTAL_ADDRESS, SITE_URL } from "./http.ts";
import { cfg } from "./config.ts";

export const LARRY_RYU_HOMEOWNER_LINK =
  "https://rym.replaceyouruniversity.com/payoff-strategy-video?linkId=lp_274181&sourceId=larry-beacham&tenantId=ryupartners";

export async function resolveRyuLink(orderLink?: string | null): Promise<string> {
  const fromOrder = (orderLink || "").trim();
  if (fromOrder.startsWith("https://")) return fromOrder;
  const fromConfig = (await cfg("RYU_HOMEOWNER_LINK")).trim();
  if (fromConfig.startsWith("https://")) return fromConfig;
  return LARRY_RYU_HOMEOWNER_LINK;
}

export type NurtureEmail = {
  day: number; subject: string; headline: string;
  paragraphs: string[]; ctaLabel: string; ctaLead: string;
};

export const NURTURE_EMAILS: NurtureEmail[] = [
 {
  "day": 2,
  "subject": "The two numbers most homeowners never look at",
  "headline": "Start with page 5 of your Closing Disclosure",
  "paragraphs": [
   "Turn to Chapter 2 tonight and find two numbers on your own paperwork: Total of Payments and Total Interest Percentage (TIP). Most homeowners have never looked at them \u2014 and together they tell the whole story of what your loan really costs.",
   "Write both numbers down. That one honest look is where every decision in the book begins, and it is exactly the kind of clarity a specialist can build on with your actual figures."
  ],
  "ctaLabel": "See what your numbers could look like",
  "ctaLead": "Want those two numbers translated into a projected payoff timeline for your home?"
 },
 {
  "day": 3,
  "subject": "Where did this month's payment actually go?",
  "headline": "The lender is paid first",
  "paragraphs": [
   "In the early years of a long loan, you are mostly paying for the use of the bank's money. On a sample $350,000, 30-year loan at 6%, the first payment of about $2,098 sends roughly $1,750 to interest and only about $348 to lowering what you owe. Your numbers will differ \u2014 the shape is the point.",
   "That is not a trick and it is not hidden. It is how a front-loaded loan is built. Once you see the split on your own statement, the rest of the book makes sense."
  ],
  "ctaLabel": "Get my numbers looked at",
  "ctaLead": "A discovery specialist can run your real balance, rate, and years remaining \u2014 not a sample."
 },
 {
  "day": 4,
  "subject": "Your rate is not your cost",
  "headline": "Interest rate \u2260 interest cost",
  "paragraphs": [
   "Most homeowners know their rate. Far fewer know what the whole loan will cost. On that same sample loan, every $1 borrowed costs about $2.16 by the end if every scheduled payment is made \u2014 $350,000 borrowed, about $405,434 in interest, about $755,000 repaid in total.",
   "A good rate is not the whole story. The question the book asks is different: how long does the interest meter run, and is there a legal way to shorten the road?"
  ],
  "ctaLabel": "Shorten my road \u2014 check first",
  "ctaLead": "The first step is a short form. If you qualify, you book a call and see a projection built on your numbers."
 },
 {
  "day": 5,
  "subject": "Which kind of stuck homeowner are you?",
  "headline": "Two kinds of stuck",
  "paragraphs": [
   "Early in the book I describe the two kinds of stuck homeowners \u2014 and how to tell which one you might be. One is doing everything right and watching the balance barely move. The other suspects there must be a smarter way but has never had it explained plainly.",
   "Neither one is bad with money. Your loan is doing exactly what it was built to do. Naming where you stand is how you stop blaming yourself and start deciding with eyes open."
  ],
  "ctaLabel": "Find out where I stand",
  "ctaLead": "The specialist team starts with your situation, not a pitch \u2014 form first, then a conversation if you qualify."
 },
 {
  "day": 6,
  "subject": "A year of perfect payments, a balance that barely moved",
  "headline": "Never missing a payment is not the same as getting ahead",
  "paragraphs": [
   "Here is a page worth rereading: why a full year of never missing a payment can leave the balance almost where it started. In the early years the interest portion is so large that twelve on-time payments barely dent what you owe.",
   "You did nothing wrong. That is amortization doing its job. The book's question is whether a different banking tool, with different rules, could point the same money at the balance in a different way."
  ],
  "ctaLabel": "See a different way",
  "ctaLead": "No extra payments and no lifestyle change is the whole premise \u2014 see whether your numbers fit it."
 },
 {
  "day": 7,
  "subject": "\u201cNormal\u201d is not the same as \u201cbest for you\u201d",
  "headline": "The five beliefs that keep careful homeowners stuck",
  "paragraphs": [
   "Chapter by chapter, the book names five beliefs that keep smart, careful homeowners stuck \u2014 starting with the idea that the 30-year schedule is simply how it is done. Normal is a description, not a recommendation.",
   "You do not need a new budget or a second job to question the schedule. You need your own numbers, the risks told straight, and a clear look at the alternative."
  ],
  "ctaLabel": "Question my schedule",
  "ctaLead": "A projected timeline and interest-savings estimate will show you what \u201cdifferent\u201d could mean for your home."
 },
 {
  "day": 8,
  "subject": "Extra payments help \u2014 and then they stop",
  "headline": "Where extra payments run out of road",
  "paragraphs": [
   "Extra payments help a little, but that money is gone the moment you send it, and for most families the math still leaves a check to write at 65 or 70. The book walks through exactly how far extra payments really go \u2014 and where they stop.",
   "That is why The FLIP Method is not a payment strategy. It is a cash-flow strategy: the same income, pointed at the balance through a different tool."
  ],
  "ctaLabel": "Explore the cash-flow strategy",
  "ctaLead": "If you qualify, a discovery specialist deep-dives your situation and projects the timeline."
 },
 {
  "day": 9,
  "subject": "Biweekly plans, refinancing, windfalls \u2014 an honest scorecard",
  "headline": "Every familiar fix has a ceiling",
  "paragraphs": [
   "Biweekly plans, refinancing, and windfalls each get an honest hearing in the book: how far they really go, what they cost, and exactly where each one stops. A refinance can even restart the interest clock you have been trying to outrun.",
   "Knowing the ceilings matters, because it clears the fog. The off-the-menu tool in the book is not another loan and not another refinance \u2014 it works on a different principle entirely."
  ],
  "ctaLabel": "Compare it against my loan",
  "ctaLead": "Bring your current balance and rate to the form; the projection does the comparing for you."
 },
 {
  "day": 10,
  "subject": "Not a payment strategy \u2014 a cash-flow strategy",
  "headline": "Same income, different rules",
  "paragraphs": [
   "This is the heart of the book: accelerate the payoff not by paying more, but by changing how your existing cash flow moves. An alternative banking tool with different rules \u2014 legal, above board, supported by major banks and credit unions \u2014 can point your paycheck at the balance in a different way.",
   "It is not a loophole, a magic trick, or anything sketchy. It does need some money left over each month, and the book shows you how to check whether you have it."
  ],
  "ctaLabel": "Check if my cash flow qualifies",
  "ctaLead": "The short form is the check. Qualified homeowners book a discovery call next."
 },
 {
  "day": 11,
  "subject": "Why your paycheck timing matters",
  "headline": "The chapter where it clicks",
  "paragraphs": [
   "If you read one chapter this week, make it the one on paycheck timing \u2014 it is where the whole idea clicks for most people. Money that sits idle between payday and bill day is money that is not working on your balance.",
   "The method is about timing and flow, not sacrifice: no extra payments, no giving up the life you enjoy. Your own numbers decide how much difference that could make."
  ],
  "ctaLabel": "Put my paycheck to work",
  "ctaLead": "A specialist can show you, on your figures, what better timing could project to."
 },
 {
  "day": 12,
  "subject": "The tool hiding in plain sight",
  "headline": "Off the menu does not mean unavailable",
  "paragraphs": [
   "The tool at the center of the book has been available for decades. Most homeowners never hear it explained because it is not on the main menu \u2014 you have to know what to ask for, and you have probably walked right past it.",
   "It is not another loan or another refinance. It is a different banking tool with different rules, and the book explains it in plain words with the risks included."
  ],
  "ctaLabel": "Ask for it by name",
  "ctaLead": "The specialist team works with this tool every day \u2014 start with the form and see if you qualify."
 },
 {
  "day": 13,
  "subject": "An honest self-check: is this for you?",
  "headline": "It needs money left over each month",
  "paragraphs": [
   "The book is straight about who this fits. It is for homeowners who want the mortgage gone much sooner, without extra payments or a changed lifestyle \u2014 and who have some money left over each month, or a plan to get there.",
   "If you have nothing left over and no plan to change that, the book tells you to fix that first. That honesty is deliberate. A quick form will tell you whether you are in the group this can help."
  ],
  "ctaLabel": "Run my self-check",
  "ctaLead": "Two minutes on the form beats guessing. If you qualify, you choose a time to talk."
 },
 {
  "day": 14,
  "subject": "The risks, told straight",
  "headline": "Who should wait",
  "paragraphs": [
   "Whole chapters of the book are devoted to the risks and to who this does not fit. I would rather you decide with eyes open than be sold a promise nobody can honestly make. No result is guaranteed \u2014 your loan, habits, and situation decide.",
   "That is also why the next step is a conversation about your numbers, not a checkout page. A discovery specialist deep-dives your situation before anyone talks about enrolling in anything."
  ],
  "ctaLabel": "Have the honest conversation",
  "ctaLead": "See the projection first. Decide after \u2014 every decision stays yours."
 },
 {
  "day": 15,
  "subject": "Your own-numbers worksheet, pencil in hand",
  "headline": "Run your numbers this week",
  "paragraphs": [
   "Inside the book is a step-by-step worksheet to find your own numbers with a pencil and a calculator. Print the pages if you like. Balance, rate, years remaining, money left over each month \u2014 four honest inputs.",
   "When your worksheet is done, you will know more about your loan than most homeowners ever learn. The natural next step is to have a specialist run the same numbers through the strategy and project a timeline."
  ],
  "ctaLabel": "Project my worksheet numbers",
  "ctaLead": "Your worksheet plus their projection is the full picture."
 },
 {
  "day": 16,
  "subject": "Eleven questions for any lender",
  "headline": "Ask better questions, get straighter answers",
  "paragraphs": [
   "The book closes with eleven questions for any lender \u2014 a checklist to compare offers on paper so you know what to ask before you sign anything, ever again. Keep it with your mortgage paperwork.",
   "Good questions protect you. And when you talk with the specialist team, bring the same mindset: ask how the projection was built, what it assumes, and what could change it. Straight answers are the standard."
  ],
  "ctaLabel": "Ask the specialist team",
  "ctaLead": "Start with the form, then bring every question you have to the call."
 },
 {
  "day": 17,
  "subject": "Four numbers, one eye-opening split",
  "headline": "Try the free loan calculator",
  "paragraphs": [
   "The book includes a free loan calculator: enter four numbers from your statement and see where this month's payment goes today \u2014 interest versus principal, in plain sight. Estimates only, but estimates that tend to change how people feel about the schedule.",
   "Once you have seen your split, the question writes itself: what would a shorter road save? That is a projection, and projections need your full picture."
  ],
  "ctaLabel": "Get my full projection",
  "ctaLead": "A discovery specialist builds it from your actual loan, not sliders."
 },
 {
  "day": 18,
  "subject": "Why nobody explained this to you",
  "headline": "Five reasons, none of them sinister",
  "paragraphs": [
   "The book gives five reasons nobody ever explained this tool to you \u2014 and none of them are sinister. Short version: nobody was paid to. The 30-year mortgage has been presented as the only way for a hundred years, while affluent families quietly used a different path.",
   "You are not behind because you missed something obvious. You are exactly where a system that never mentioned the alternative would leave you. Now you know it exists."
  ],
  "ctaLabel": "Take the next step",
  "ctaLead": "Knowing is step one. Seeing your projected timeline is step two."
 },
 {
  "day": 19,
  "subject": "The banker who tested it on his own home",
  "headline": "17 years in mortgages, then 2008",
  "paragraphs": [
   "I learned this from a man who spent 17 years in the mortgage business, rising to senior vice president at a federally chartered bank. After the 2008 meltdown hit his own family, he set out to test what he had been told \u2014 then put the idea to work on his own home in 2011.",
   "He could have kept it quiet. Instead he chose to tell regular families, and his team has now helped thousands of homeowners look at their numbers this way. The FLIP Method is how I pass it on, in my own words."
  ],
  "ctaLabel": "Meet the specialist team",
  "ctaLead": "The team behind the book is the team you would talk to \u2014 start with the form."
 },
 {
  "day": 20,
  "subject": "What a discovery specialist actually does",
  "headline": "No pitch \u2014 a deep dive on your situation",
  "paragraphs": [
   "Here is what happens if you take the next step and qualify: you book a call with a discovery specialist who deep-dives your situation \u2014 balance, rate, income flow, goals \u2014 and gives you a projected payoff timeline and interest-savings estimate.",
   "That projection is the product of the call. You see your road on paper, with the assumptions stated, and you decide what to do with it. Nothing is decided for you."
  ],
  "ctaLabel": "Book my discovery call",
  "ctaLead": "It starts with the short form so the specialist has your numbers ready."
 },
 {
  "day": 21,
  "subject": "The form is short for a reason",
  "headline": "Qualification protects your time",
  "paragraphs": [
   "The first step is a short form, and it exists for your benefit: it checks whether the strategy can even work with your numbers before anyone books your time. Some homeowners do not qualify yet, and it is better to know that in two minutes than after an hour on the phone.",
   "If you do qualify, you pick a time that suits you. If you do not, you still have the book, the worksheet, and a clear picture of what to fix first."
  ],
  "ctaLabel": "Complete the short form",
  "ctaLead": "Two minutes, your own information, entered by you."
 },
 {
  "day": 22,
  "subject": "What a shorter payoff timeline really depends on",
  "headline": "A projection, not a promise",
  "paragraphs": [
   "Let me be precise about timelines: for some qualifying homeowners, a cash-flow approach may shorten payoff substantially; for others it will not fit. Any timeline or interest-savings figure depends on your loan, cash flow, eligibility, and management, and none is promised.",
   "Your timeline depends on your balance, rate, cash flow, and consistency. That is why the discovery call exists \u2014 to replace a headline with your number."
  ],
  "ctaLabel": "Replace the headline with my number",
  "ctaLead": "See your projected timeline and savings before deciding anything."
 },
 {
  "day": 23,
  "subject": "Then an enrollment specialist explains everything",
  "headline": "Questions answered before any payment",
  "paragraphs": [
   "If your projection makes sense and you want to proceed, you are scheduled with an enrollment specialist who explains the entire program, answers your questions, and only then takes payment. Two separate conversations, in that order, so understanding always comes before money.",
   "You can stop after the projection. You can stop after the explanation. The process is built so that a yes is an informed yes."
  ],
  "ctaLabel": "Start the process",
  "ctaLead": "Form first, discovery second, enrollment only if you choose it."
 },
 {
  "day": 24,
  "subject": "What one more month on the schedule costs",
  "headline": "The meter is running either way",
  "paragraphs": [
   "On the sample loan in the book, a single day of interest in month one is about $57. Your loan has its own daily figure, and it runs whether you look at it or not. Waiting is not free \u2014 it is just quiet.",
   "That is not pressure; it is arithmetic. The book cost less than a tenth of one day's interest on that sample. The next step costs you a short form and, if you qualify, a conversation."
  ],
  "ctaLabel": "Stop guessing, see the numbers",
  "ctaLead": "Your projection will tell you what waiting costs on your loan specifically."
 },
 {
  "day": 25,
  "subject": "Not writing that check at 65 or 70",
  "headline": "This was never just about a balance",
  "paragraphs": [
   "The book is about owning your home outright \u2014 and the peace of mind that comes with it. Not writing that check at 65 or 70. Freedom, the same life you enjoy now, and clarity about what the bank never told you.",
   "Picture the month the payment simply stops being owed. Then ask what it would take, on your numbers, to bring that month closer. That is a question with an answer."
  ],
  "ctaLabel": "Bring that month closer",
  "ctaLead": "See the projected date on your own loan."
 },
 {
  "day": 26,
  "subject": "Bring your spouse into the numbers",
  "headline": "A kitchen-table conversation",
  "paragraphs": [
   "Mortgage decisions are household decisions. If you have a spouse or partner, walk them through the two numbers from your Closing Disclosure and the worksheet you filled in. The book was written to be shared at the kitchen table.",
   "When you book a discovery call, bring them too. Two sets of ears, every question asked once, and a projection you both understand."
  ],
  "ctaLabel": "Book a call for both of us",
  "ctaLead": "Start with the form; pick a time that works for your household."
 },
 {
  "day": 27,
  "subject": "\u201cIs this some kind of scheme?\u201d \u2014 answered plainly",
  "headline": "Education, not a loan offer",
  "paragraphs": [
   "No \u2014 and the book says so plainly. Nobody is selling you a loan, and there is no loan offer in the book. The strategy uses a legal banking tool, supported by major banks and credit unions, well within the guidelines. Not a loophole, not a magic trick, nothing black-hat.",
   "It is also not financial, legal, or tax advice, and no result is promised. It is education plus a specialist team that runs your numbers. Skepticism is welcome \u2014 bring it to the call."
  ],
  "ctaLabel": "Bring my skepticism",
  "ctaLead": "Ask the hard questions and judge the answers."
 },
 {
  "day": 28,
  "subject": "Your pre-call checklist",
  "headline": "Five things to have handy",
  "paragraphs": [
   "If you are thinking about the discovery call, gather five things: your current balance, your interest rate, years remaining, your monthly payment, and a rough sense of what is left over each month. Your latest statement has most of it.",
   "With those in hand, the specialist can build a real projection instead of a generic one. You will leave the call knowing your projected timeline, your estimated interest savings, and exactly what would be asked of you."
  ],
  "ctaLabel": "I have my numbers \u2014 start",
  "ctaLead": "Complete the form and choose your call time."
 },
 {
  "day": 29,
  "subject": "Decide with eyes open",
  "headline": "You have the book. Now get your projection.",
  "paragraphs": [
   "By now you have seen the interest split, the two numbers on your paperwork, where the familiar fixes stop, and how a cash-flow strategy differs. The book did its job if the schedule no longer looks like the only option.",
   "The one thing the book cannot do is run your personal projection. That takes your numbers and a specialist. If you have been meaning to do it, this is the week."
  ],
  "ctaLabel": "Get my projection this week",
  "ctaLead": "Form, qualification, discovery call \u2014 in that order."
 },
 {
  "day": 30,
  "subject": "Last note in this series",
  "headline": "The door stays open",
  "paragraphs": [
   "This is the last email in this 30-day series, so let me leave you with the whole thing in one breath: your loan is front-loaded with interest, the familiar fixes have ceilings, a legal cash-flow strategy exists, and some qualifying homeowners may shorten payoff with a cash-flow approach, with timelines and savings that vary and are not promised.",
   "The book stays yours, and so does the decision. If you want your projected timeline and interest savings on paper, the specialist team is one short form away \u2014 today, or whenever you are ready."
  ],
  "ctaLabel": "See my projected timeline",
  "ctaLead": "Start with the form. Qualify, book, decide with eyes open."
 }
];

const HELP_EMAIL = "hello@mortgagefreemovement.com";

function shell(inner: string, unsubscribeUrl?: string) {
  const unsub = unsubscribeUrl
    ? `<br><a href="${esc(unsubscribeUrl)}" style="color:#777;text-decoration:underline">Unsubscribe from these emails</a>`
    : "";
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f4f1ed"><div style="max-width:560px;margin:0 auto;padding:24px 18px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#1a2533"><div style="background:#ffffff;border-radius:14px;padding:24px 22px">${inner}</div><p style="font-size:12px;color:#777;margin-top:18px">Mortgage Free Movement provides education only, not financial, legal or tax advice. No mortgage payoff, interest savings, or other result is promised or guaranteed; results vary with your loan, habits, and situation. I may receive a referral fee or commission from Replace Your University if you enroll through the link in this email.<br>${esc(POSTAL_ADDRESS)}${unsub}</p></div></body></html>`;
}

function button(label: string, href: string) {
  return `<p style="margin:20px 0"><a href="${esc(href)}" style="background:#b8860b;color:#ffffff;text-decoration:none;font-weight:700;font-size:17px;padding:14px 26px;border-radius:10px;display:inline-block">${esc(label)} &rarr;</a></p>`;
}

function hi(firstName: string) { return esc((firstName || "").trim() || "there"); }

export function accessUrl(token: string, anchor = "") {
  return SITE_URL + "/access/?t=" + encodeURIComponent(token) + (anchor ? "#" + anchor : "");
}

// Day 1 delivery email. One email containing exactly what they bought:
// ebook only / ebook+audiobook / companion course / any combination.
export function deliveryEmail(opts: {
  firstName: string; token: string; items: string[]; ryuLink: string; unsubscribeUrl?: string;
}): { subject: string; html: string } {
  const { firstName, token, items, ryuLink, unsubscribeUrl } = opts;
  const has = (k: string) => items.includes(k);
  const parts: string[] = [];
  if (has("ebook")) parts.push(`
    <p><strong>Your The FLIP Method - eBook</strong> is ready on your private download page.</p>
    ${button("Download your ebook", accessUrl(token, "ebook"))}
    <p><strong>On a phone:</strong> tap the button, open the PDF, then tap Share and choose Save to Files (iPhone) or Download (Android). <strong>On a computer:</strong> click and save the PDF to your desktop or documents.</p>
    <p><strong>Where to start tonight:</strong> Chapter 2. Find your Loan Estimate (page 3) or Closing Disclosure (page 5) and write down two numbers — Total of Payments and TIP. Most homeowners have never looked at them.</p>`);
  if (has("audiobook")) parts.push(`
    <p><strong>Your The FLIP Method - Audiobook</strong> is ready on the same private page, right under your eBook. Press play to listen chapter by chapter in your browser, or download the whole audiobook as one file with chapters.</p>
    ${button("Play your audiobook", accessUrl(token, "audiobook"))}`);
  if (has("course")) parts.push(`
    <p><strong>Your The FLIP Method - Companion Course</strong> is open — no login needed, your private page is the key. There are 11 video lessons following the book, each with a one-page worksheet. If you watch one lesson this week, make it Lesson 6, Why Your Paycheck Timing Matters (it matches Chapter 8).</p>
    ${button("Start your companion course", accessUrl(token, "course"))}`);
  const subject = has("course") && !has("ebook")
    ? "Your The FLIP Method - Companion Course is open"
    : has("audiobook")
    ? "Your The FLIP Method - eBook + The FLIP Method - Audiobook are ready"
    : "Your copy of The FLIP Method - eBook is ready";
  const html = shell(`
    <p>Hi ${hi(firstName)},</p>
    <p>Thank you — your order is confirmed and everything you bought is below, in this one email.</p>
    <div style="background:#eef2f9;border:2px solid #0a1f3d;border-radius:12px;padding:16px 18px;margin:18px 0">
      <p style="margin:0 0 8px"><strong>⭐ Bookmark your private access page</strong> when you open it, so you can come back to your purchases anytime.</p>
      <p style="margin:0 0 6px"><strong>On a computer:</strong> press <strong>Ctrl + D</strong> (Windows) or <strong>Command + D</strong> (Mac).</p>
      <p style="margin:0"><strong>On a phone:</strong> tap <strong>Share</strong> or the browser menu, then choose <strong>Add Bookmark</strong> or <strong>Add to Home Screen</strong>.</p>
    </div>
    ${parts.join("\n")}
    <p style="font-size:14px;color:#4d5660">Keep this email. Your private page link works anytime and is just for you, so please don't share it. If you can't find this email later, check your spam or promotions folder. Questions? Email <a href="mailto:${HELP_EMAIL}">${HELP_EMAIL}</a> with the email you used at checkout.</p>
    <p>Over the next 30 days I'll send one short email a day walking through the book's biggest ideas — and each one carries the same next step for when you're ready: see your own projected payoff timeline with our specialist team.</p>
    <p><strong>Ready now?</strong> Complete the short form; if you qualify, you'll book a call with a discovery specialist who deep-dives your situation and projects your timeline and interest savings. An enrollment specialist then explains the full program before any payment. Every decision stays yours.</p>
    ${button("See my projected payoff timeline", ryuLink)}
    <p>Larry Beacham<br>Mortgage Free Movement</p>
  `, unsubscribeUrl);
  return { subject, html };
}

export function nurtureEmail(day: number, opts: {
  firstName: string; ryuLink: string; unsubscribeUrl?: string;
}): { subject: string; html: string } | null {
  const e = NURTURE_EMAILS.find((x) => x.day === day);
  if (!e) return null;
  const html = shell(`
    <p>Hi ${hi(opts.firstName)},</p>
    <h2 style="font-size:22px;line-height:1.3;color:#0a1f3d;margin:6px 0 14px">${esc(e.headline)}</h2>
    ${e.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("\n")}
    <p>${esc(e.ctaLead)}</p>
    ${button(e.ctaLabel, opts.ryuLink)}
    <p style="font-size:14px;color:#4d5660">How it works: complete the short form &rarr; if you qualify, book a discovery specialist who projects your payoff timeline and interest savings &rarr; an enrollment specialist explains the full program and answers questions before any payment.</p>
    <p>Larry Beacham<br>Mortgage Free Movement</p>
  `, opts.unsubscribeUrl);
  return { subject: e.subject, html };
}
