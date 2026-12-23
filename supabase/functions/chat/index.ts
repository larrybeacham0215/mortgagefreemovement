// Live chat for join.mortgagefreemovement.com — ManyChat-style interactive flow.
// Quick-reply buttons + typed answers understood in context (state machine).
// Logs conversations, captures leads, flags escalations for Larry.
// Deploy: supabase functions deploy chat --no-verify-jwt
import { addBrevoContact, sendEmail } from "../_shared/brevo.ts";
import { clean, cors, db, EMAIL_RE, hashIp, json } from "../_shared/http.ts";
import { askDebraBrain, lastBrainError } from "../_shared/debra-brain.ts";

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
  talkLarry: { label: "🙋 Talk to our team", value: "Talk to a human" },
};
const TOPIC_BTNS: Btn[] = [
  { label: "💡 How does it work?", value: "How does it work?" },
  { label: "💰 How do I earn?", value: "How do I earn?" },
  { label: "🏷️ What does it cost?", value: "What does it cost?" },
  { label: "🛡️ Guarantee?", value: "Is there a guarantee?" },
  { label: "🎓 Experience needed?", value: "Do I need experience?" },
  { label: "⏰ Time needed?", value: "How much time does it take?" },
  B.talkLarry,
];
const SOURCE_BTNS: Btn[] = [
  { label: "Craigslist Jobs/Sales", value: "Craigslist Jobs/Sales" },
  { label: "Craigslist Gigs/computer", value: "Craigslist Gigs/computer" },
  { label: "Craigslist domestic", value: "Craigslist domestic" },
  { label: "Craigslist labor", value: "Craigslist labor" },
  { label: "Somewhere else", value: "Somewhere else" },
];

// ---- Debra Q&A bank: 44 prospect question groups + variations (Larry review v3) ----
// Generated from the reviewed 50-question list; order = most specific first.
type QA = { id: number; patterns: RegExp[]; replies: string[]; noFollow?: boolean };
const QA_BANK: QA[] = [
 {
  id: 5,
  patterns: [/(make|earn|get paid|paid|money|income|sales?|commission).{0,40}\b(today|same[- ]day|right away|immediately)\b/i, /\b(today|same[- ]day)\b.{0,40}(make|earn|paid|money|income|sales?)/i, /how soon can i (earn|make|get paid)/i, /first (sale|dollar)/i, /make money fast/i],
  replies: [
   "A first sale could happen quickly for some people after setup and marketing begin, but there is no promised timeline. Payout timing for front-end sales follows your payment processor’s schedule.",
   "It depends on setup, consistent activity, buyer decisions, and market response.",
   "Just so I'm straight with you: possible isn't promised — no income or timeline is guaranteed, and results vary. Some people may earn little or nothing."
  ],
  noFollow: false
 },
 {
  id: 8,
  patterns: [/\$1,?000\b/i, /\b1,?000 (dollars|per|a week)\b/i, /back[- ]end (pay|money|commission)/i, /per homeowner/i],
  replies: [
   "When a homeowner reads the book and wants the next step, they're led right from the book to our preferred partner — tracked back to you. You don't participate in that process. You watch the journey: homeowner says yes, onboarding, enrollment — and each homeowner who qualifies and enrolls under the partner’s written terms is $1,000 to you, paid weekly.",
   "Enrollment isn't guaranteed, so that $1,000 is only per qualifying enrolled homeowner — not per lead, book sale, or booked call."
  ],
  noFollow: false
 },
 {
  id: 9,
  patterns: [/keep(ing)? 100/i, /100\s?%/i, /revenue split/i, /what cut/i, /your cut/i, /keep everything/i],
  replies: [
   "On front-end add-on and upsell sales through your own checkout, you keep 100% of the sale price before processor fees, refunds/chargebacks, taxes, and your costs. We don't take a cut of those sales.",
   "And we show you how to set all of this up in your training."
  ],
  noFollow: false
 },
 {
  id: 15,
  patterns: [/refund (policy|if|when)/i, /what if i make nothing/i, /claim.*refund/i, /change my mind/i],
  replies: [
   "If you complete the training, apply it 90 days with documented activity, and earn no income from it, yes — request the full $100 back within 90 days of completing the course, by emailing hello@mortgagefreemovement.com with your completion record and activity log.",
   "It isn't a no-questions change-of-mind refund; it's protection for people who genuinely do the work. Approved refunds go back to your original payment method within 10 business days."
  ],
  noFollow: false
 },
 {
  id: 14,
  patterns: [/\bguarantee\b/i, /\bgaurantee\b/i, /\bguarentee\b/i, /money[- ]back/i, /am i protected/i],
  replies: [
   "Complete all modules and the completion checklist, actively apply the training for 90 days with documented activity, and if you've earned no income from applying it, you can request a full refund of your $100 within 90 days of completing the course.",
   "It's a conditional refund of the fee — not a guarantee of income. Email hello@mortgagefreemovement.com with your documentation; approved refunds return to your original payment method within 10 business days."
  ],
  noFollow: false
 },
 {
  id: 47,
  patterns: [/replace my (income|paycheck)/i, /go all in/i, /career change/i, /full[- ]time income/i],
  replies: [
   "Please don't quit your job on a hope — no income is guaranteed and many participants may earn little or nothing. Start part-time, work the training consistently, and let actual results guide bigger decisions.",
   "The opportunity structure is real; what it becomes for you depends on your effort and follow-through."
  ],
  noFollow: false
 },
 {
  id: 50,
  patterns: [/think about it/i, /decide later/i, /price go up/i, /\bdeadline\b/i, /send me (info|details)/i],
  replies: [
   "Take the time you need — no pressure and no fake countdown from me. Everything's on this page: the two videos, the $100 one-time training, and the written conditional guarantee.",
   "When you're ready, tap I'm ready and I'll drop the checkout link. Want me to answer anything else while you think it over?"
  ],
  noFollow: false
 },
 {
  id: 11,
  patterns: [/hidden (fees|costs|charges)/i, /other costs/i, /what else.*pay/i, /ongoing (expenses|costs)/i, /all[- ]in price/i, /upsells? i must buy/i, /must buy/i],
  replies: [
   "No hidden training fees and no required upsell to access what you bought. We charge no setup fee — we show you how to build in accounts you own; your own third-party costs (domain, email, processor fees) may apply.",
   "Optional services/tools may be offered, but none is required to access the training. Like any small business, budget for your own domain, email, processor fees, taxes, and any tools you choose."
  ],
  noFollow: false
 },
 {
  id: 12,
  patterns: [/monthly (fee|payment|charge|cost)/i, /is (it|there) (a )?monthly/i, /pay monthly/i, /subscription/i, /\brenew(al|s)?\b/i, /membership fee/i, /annual fee/i, /every month/i],
  replies: [
   "No subscription, no monthly fee, no renewal on the training. $100 one-time, and the course is yours to work through. We charge no setup fee; you build in accounts you own and your own third-party costs may apply."
  ],
  noFollow: false
 },
 {
  id: 13,
  patterns: [/why (charge|isn'?t it free|not free|so cheap|sell)/i, /what'?s the catch/i, /why \$?100/i],
  replies: [
   "Two reasons: training, support, and the Launch Kit cost real time to build and deliver — and people who invest something tend to actually do the work.",
   "$100 keeps it reachable while still being a real commitment, and the written conditional refund terms are spelled out before you buy."
  ],
  noFollow: false
 },
 {
  id: 21,
  patterns: [/keep my job/i, /part[- ]time/i, /side hustle/i, /evenings and weekends/i, /quit my job/i, /work full[- ]time/i],
  replies: [
   "Absolutely — keep your job. This is built to start part-time, evenings and weekends if that's what you have. Please don't quit anything based on hoped-for income; let results, if they come, make that decision later."
  ],
  noFollow: false
 },
 {
  id: 32,
  patterns: [/how do i pay/i, /payment methods/i, /\bpaypal\b/i, /card safe/i, /\binstallments?\b/i, /checkout safe/i],
  replies: [
   "Checkout runs through Stripe — cards go to Stripe's secure checkout, never to us or this chat. The $100 is one-time; there's no installment plan or subscription on the training."
  ],
  noFollow: false
 },
 {
  id: 33,
  patterns: [/after i pay/i, /get access/i, /get my login/i, /course live/i, /how fast can i start/i, /what happens.*checkout/i],
  replies: [
   "Right after checkout you land on a congratulations page with your login steps, and a welcome email arrives with set-password access to the course. You can start with Orientation immediately.",
   "I'll be with you every step of the way — and once you get to that congratulations page, I'll be right there to assist if you have any issues. 😊"
  ],
  noFollow: false
 },
 {
  id: 29,
  patterns: [/\bmlm\b/i, /pyramid/i, /\brecruit/i, /\bdownline\b/i, /network marketing/i],
  replies: [
   "No — there's no downline, recruiting is not required, and the earnings described here are not built on recruiting. They come from your own front-end product sales (keep 100% of add-on/upsell sale prices before fees/taxes) and $1,000 per homeowner who qualifies and enrolls through our preferred partner, paid weekly under the partner’s terms.",
   "The MPS training itself is not yours to resell or share; your resell rights cover the book, add-on, and homeowner companion-course upsell."
  ],
  noFollow: false
 },
 {
  id: 17,
  patterns: [/\blicense[ds]?\b/i, /\bbroker\b/i, /financial advice/i, /is (this|it) legal/i, /legal limits/i],
  replies: [
   "No license needed for your role: you're trained as an educator/connector, not a lender. You don't originate loans, quote rates, or give personalized financial, legal, or tax advice.",
   "You help homeowners understand their interest cost, share education, and connect qualified, consenting homeowners into the back-end process. The training covers the boundaries clearly."
  ],
  noFollow: false
 },
 {
  id: 37,
  patterns: [/\bspouse\b/i, /\bpartner thinks\b/i, /explain.*home/i, /share the videos/i, /family (is )?skeptical/i, /family concerns/i, /partner thinks/i],
  replies: [
   "Healthy skepticism is welcome here. Share Step One and Step Two with them — that's exactly what the videos are for — and show them the written guarantee terms.",
   "No pressure from me: a $100 decision with a conditional money-back guarantee is one you can make together, eyes open."
  ],
  noFollow: false
 },
 {
  id: 38,
  patterns: [/why (is )?larry (teaching|sharing)/i, /keeping it secret/i, /what'?s in it for larry/i, /build competitors/i, /share the system/i, /larry's motivation/i],
  replies: [
   "Larry built Mortgage Free Movement to help more homeowners — and one person can only have so many conversations. Training others multiplies the mission, and yes, he earns from the training and the back-end process when homeowners enroll. Aligned incentives, out in the open."
  ],
  noFollow: false
 },
 {
  id: 51,
  patterns: [/who is larry/i, /tell me about larry/i, /larry beacham/i, /who is the owner/i, /who runs (this|it|the company)/i, /\bbeacham\b/i, /larry'?s background/i, /who founded/i],
  replies: [
   "Larry Beacham is the owner of Mortgage Free Movement, operated by Beacham Enterprises in Odessa, Florida. He wrote The FLIP Method book and built this training to help more homeowners understand what their mortgage interest is really costing them — and to train others to start those conversations.",
   "I'm Debra, with Mortgage Free Movement here in chat. Want a person on our team to answer anything personally? Tap Talk to our team and leave your email, and I'll flag it for them."
  ],
  noFollow: false
 },
 {
  id: 2,
  patterns: [/who are you/i, /who is debra/i, /are you debra/i],
  replies: [
   "I'm Debra, with Mortgage Free Movement. I answer questions, answer your questions and point you to checkout when you're ready — and I flag anything that needs a person on our team.",
   "Want our team to answer anything personally? Tap Talk to our team and leave your email."
  ],
  noFollow: false
 },
 {
  id: 10,
  patterns: [/how much (is it|does it cost|do i pay)/i, /what('s| is) the (price|cost)/i, /(what|how much|total|training|course|program|it|this).{0,20}\b(cost|price)\b(?!\s+of (living|gas|food|rent|groceries|eggs))/i, /^\s*(cost|price)\b(?!\s+of (living|gas|food|rent|groceries|eggs))/i, /\$100\b/i, /what do i pay/i],
  replies: [
   "Here's the distinction: we charge no setup fee and you build in accounts you own; your own third-party costs may apply. What costs is the professional training and real human support: Remote MPS Certification Training + Launch Kit, $100 one-time. You're not paying for a website; you're paying to be trained properly and supported.",
   "Checkout is through Stripe, so your card details go to Stripe — never to us or this chat."
  ],
  noFollow: false
 },
 {
  id: 1,
  patterns: [/\bscam\b/i, /\blegit(imate)?\b/i, /is (this|it) real\b/i, /real (company|business|training)/i, /\btrust (you|this|it|larry|the company)\b/i, /can i trust/i, /\btrustworthy\b/i],
  replies: [
   "No — and I'm glad you asked straight out. 😊 This is Mortgage Free Movement, run by Larry Beacham through Beacham Enterprises here in Odessa, Florida. What you're buying is real training: the Remote MPS Certification Training + Launch Kit for $100 one-time, with a written guarantee — complete the training, put it to work for 90 days with documented effort, and if you haven't earned income from it, you can request a full refund within 90 days of completing the course. What I won't do is promise you'll make money, because nobody honest can. Your results depend on your effort and how well you follow the training. That's exactly why the guarantee is there — so the refund terms are in writing before you decide. Sound fair?"
  ],
  noFollow: true
 },
 {
  id: 3,
  patterns: [/\breviews?\b/i, /\btestimonials?\b/i, /success stor/i, /show me (proof|results)/i, /anyone (actually )?(made|making) money/i, /(any|have|got) proof/i, /proof (it|this) works/i],
  replies: [
   "Fair question. I won't point you to cherry-picked income screenshots — those don't prove what YOU would do, and results vary with effort. Some people may earn little or nothing.",
   "The written conditional refund terms are: complete the training, apply it 90 days with documented activity, and if you've earned no income from it, request your $100 back within 90 days of completing the course. Judge it by those written terms."
  ],
  noFollow: false
 },
 {
  id: 31,
  patterns: [/talk to larry/i, /speak to (larry|a human)/i, /real person/i, /call me/i, /want larry to answer/i, /larry to answer/i],
  replies: [
   "You got it — I'll flag this for Larry personally. What's the best email for him to reply to?"
  ],
  noFollow: false
 },
 {
  id: 4,
  patterns: [/how much (can|will|do|does).*(make|earn)/i, /average (income|earnings)/i, /realistically make/i, /make \$?1,?000 a week/i, /what will i earn/i],
  replies: [
   "I can't promise an amount — anyone who does isn't being straight with you. Earnings depend on your daily activity, follow-through, and market response, and many participants may earn little or nothing.",
   "The structure is: front-end book/add-on/upsell sales through your own checkout when they occur (keep 100% of add-on/upsell sale prices before fees/taxes), plus $1,000 per homeowner who qualifies and enrolls through our preferred partner, paid weekly. What you do with that structure is up to you."
  ],
  noFollow: false
 },
 {
  id: 6,
  patterns: [/how long (until|before).*(result|earn|paid|money)/i, /first (check|paycheck|payment)/i, /\btimeline\b/i, /how quickly does this pay/i, /how long does it take/i],
  replies: [
   "There's no guaranteed timeline — setup speed, daily activity, and follow-through decide it. Front-end sales can occur on any day after your site and marketing are live, with payout timing set by your processor; the back end pays weekly only per qualifying enrolled homeowner.",
   "That's why the guarantee window is built around 90 days of documented application: enough time to actually work it."
  ],
  noFollow: false
 },
 {
  id: 7,
  patterns: [/paid daily/i, /pay(s|ing)? (me )?daily/i, /daily (pay|sales|income)/i, /who pays me/i, /front[- ]end money/i],
  replies: [
   "Front-end sales happen through your own checkout — and we show you how to set all of this up in your training — so any front-end sale proceeds are paid out on your payment processor’s schedule, not ours and not necessarily the same day. You keep 100% of add-on/upsell sale prices before fees, refunds/chargebacks, taxes, and your costs.",
   "The back end is different: $1,000 per homeowner who enrolls through our partner, paid weekly. Daily front end, weekly back end — and neither is guaranteed; both depend on your activity."
  ],
  noFollow: false
 },
 {
  id: 16,
  patterns: [/\bexperience\b/i, /\bbeginner\b/i, /never sold/i, /sales background/i, /what skills/i],
  replies: [
   "No experience needed to start — the training assumes zero and builds step by step: the problem, the words, the setup, the daily activity.",
   "If you can follow instructions and talk with people, you have the starting skills. The rest is taught."
  ],
  noFollow: false
 },
 {
  id: 18,
  patterns: [/age requirement/i, /how old/i, /\bretiree/i, /too (old|young)/i, /minimum age/i],
  replies: [
   "You need to be an adult able to enter contracts and hold your own payment account (Stripe requires 18+). Beyond that, age isn't the barrier — retirees, career-changers, and first-time business owners all start the same way: the training."
  ],
  noFollow: false
 },
 {
  id: 19,
  patterns: [/is (it|this) remote/i, /\bremote (work|job)\b/i, /work remotely/i, /fully remote/i, /work from home/i, /outside the (us|usa|united states)/i, /my state/i, /be local/i, /where can i do/i],
  replies: [
   "Fully remote — phone or laptop, your schedule, helping homeowners online. You don't need to be local to them.",
   "If you're outside the US or have a state-specific question, leave your location and email and I'll have Larry confirm personally rather than guess."
  ],
  noFollow: false
 },
 {
  id: 20,
  patterns: [/how much time/i, /hours (a|per) (day|week)/i, /hour a day/i, /time commitment/i, /how much work/i],
  replies: [
   "You set the pace. Many people start part-time around a job — what matters is consistent daily activity: learning, posting, and positioning the front door.",
   "More focused time generally means faster setup and more conversations, but no hours-to-income formula is guaranteed."
  ],
  noFollow: false
 },
 {
  id: 22,
  patterns: [/set hours/i, /work for larry/i, /\bemployee\b/i, /\bindependent\b/i, /who'?s my boss/i, /what schedule/i],
  replies: [
   "You're independent — your business, your schedule, your accounts. Larry provides the training and Launch Kit; you decide when and how consistently you work it. No set hours, no boss."
  ],
  noFollow: false
 },
 {
  id: 23,
  patterns: [/not technical/i, /bad with computers/i, /setup hard/i, /tech skills/i, /stuck technically/i],
  replies: [
   "Yes — the modules spell out every step in plain language, and we show you how to set all of this up in your training. We charge no setup fee; you build in accounts you own and your own third-party costs may apply.",
   "You own your accounts, and the training walks you through each step in order."
  ],
  noFollow: false
 },
 {
  id: 24,
  patterns: [/\bequipment\b/i, /need a laptop/i, /from my phone/i, /\binternet\b/i, /what tools/i],
  replies: [
   "A phone or laptop and internet access. That's the starting kit — the course walks you through every account and page, and we charge no setup fee (your own third-party costs may apply)."
  ],
  noFollow: false
 },
 {
  id: 26,
  patterns: [/what exactly (will|do) i/i, /actual work/i, /day in the life/i, /daily tasks/i, /walk me through the job/i],
  replies: [
   "Daily, it's simple: put the FLIP Method book in front of motivated homeowners. We call the book the front door — homeowners can educate themselves without a sales pitch. It explains what their mortgage really costs and introduces a cash-flow approach that, for qualifying homeowners, may shorten payoff; timelines and savings vary and are not promised.",
   "The book, site, and chat do the talking. Homeowners who want more are led to our preferred partner, tracked back to you, while you watch the journey."
  ],
  noFollow: false
 },
 {
  id: 28,
  patterns: [/friends and family/i, /friends \/ family/i, /cold call/i, /knock on doors/i, /face to face/i, /telemarketing/i, /talk to homeowners/i, /phone sales/i],
  replies: [
   "No chasing friends and family, no bothering strangers, no cold calling, no door-knocking. The training teaches you to find motivated homeowners who are already looking — and let the book, site, and chat position the front door.",
   "That's the beauty of the system: you may never have to speak to anyone at all. No awkward holidays, no burned relationships."
  ],
  noFollow: false
 },
 {
  id: 30,
  patterns: [/(what|any|get|have|is there) support/i, /support (included|available)/i, /^\s*support\b/i, /\bcoaching\b/i, /\bmentor/i, /on my own/i, /\bcommunity\b/i, /who helps/i],
  replies: [
   "You're not on your own: step-by-step modules, Launch Kit checklists, community support, and me here in chat. Anything I can't answer, I flag for Larry personally."
  ],
  noFollow: false
 },
 {
  id: 34,
  patterns: [/\bsaturat/i, /too many people/i, /\bterritory\b/i, /market crowded/i, /how many (people|mpas)/i],
  replies: [
   "There are no assigned territories — you work online, and homeowners everywhere are carrying mortgages. What separates people isn't territory, it's consistent daily activity and follow-through.",
   "I won't pretend competition doesn't exist; the training focuses on positioning and conversations, which is where results are actually decided."
  ],
  noFollow: false
 },
 {
  id: 36,
  patterns: [/\btax(es)?\b/i, /\b1099\b/i, /\bllc\b/i, /self[- ]employment/i, /need a business/i, /records should i keep/i],
  replies: [
   "You're independent, so income you earn is generally taxable and you're responsible for reporting it and keeping records — front-end sales run through your own Stripe, which helps with tracking.",
   "I'm not a tax advisor and this isn't tax advice; a quick chat with a tax professional about your situation (and whether an LLC makes sense for you) is money well spent. You don't need an LLC just to start the training."
  ],
  noFollow: false
 },
 {
  id: 39,
  patterns: [/watch the videos/i, /skip the videos/i, /how long are (the )?videos/i, /videos? how long/i, /where are (the )?(step|videos)/i, /video length/i, /why watch/i, /send (me )?(the )?videos/i],
  replies: [
   "Step One and Step Two are right here on this page — tap Watch Step One, then Watch Step Two — and yes, please watch both in full — they reveal the full picture so your decision is informed. Then click the button on the page to get started, or ask me your questions here first. Direct links if you need them: Step One https://myanlehtftniumeemlhr.supabase.co/storage/v1/object/public/mfm-videos/step-one-mps-v17.mp4 and Step Two https://myanlehtftniumeemlhr.supabase.co/storage/v1/object/public/mfm-videos/step-two-mps-v14-cc.mp4",
   "Questions while you watch? I'm right here."
  ],
  noFollow: false
 },
 {
  id: 44,
  patterns: [/where do i get (leads|customers)/i, /find homeowners/i, /\bcraigslist\b/i, /lead generation/i, /customers come from/i],
  replies: [
   "The training teaches lead generation step by step — including the same channels that likely brought you here, like Craigslist sections, social posts, and your book site as the front door.",
   "You're learning to position the front door daily, not buying mystery lead lists. Results depend on your activity."
  ],
  noFollow: false
 },
 {
  id: 45,
  patterns: [/spend.*ads/i, /advertising budget/i, /free marketing/i, /ad (costs|spend)/i, /no ad spend/i],
  replies: [
   "You can start with free/organic activity — posts, listings, conversations — and the training shows those first. We charge no setup fee; you build in accounts you own and your own third-party costs may apply. Paid ads are optional later, at a budget you choose; nobody requires ad spend to begin.",
   "Any marketing spend is your business decision, and returns aren't guaranteed, so start lean and test."
  ],
  noFollow: false
 },
 {
  id: 46,
  patterns: [/quit (or|anytime)/i, /cancel anytime/i, /\bcontract\b/i, /locked in/i, /want out/i, /cancellation/i],
  replies: [
   "There's no contract locking you in and no subscription to cancel — the $100 training is one-time. If you decide it's not for you, you simply stop; the conditional guarantee covers the refund path if you've done the work.",
   "Your accounts and site remain yours either way."
  ],
  noFollow: false
 },
 {
  id: 48,
  patterns: [/credit score/i, /background check/i, /bad credit/i, /\bbankruptcy\b/i, /qualifications to join/i],
  replies: [
   "No background check and no credit-score requirement to enroll in the training. You'll need your own Stripe account for front-end sales, and Stripe has its own standard account requirements.",
   "Your past doesn't disqualify you from learning this; consistent activity is what counts."
  ],
  noFollow: false
 },
 {
  id: 49,
  patterns: [/own a home/i, /\brenter\b/i, /be a homeowner/i, /paid off my house/i, /no mortgage myself/i],
  replies: [
   "No — you don't need to own a home or carry a mortgage yourself. You're learning to educate and connect homeowners; your own housing situation doesn't gate that."
  ],
  noFollow: false
 },
 {
  id: 52,
  patterns: [/how do i earn/i, /how (do|can|will) i (make|earn) (money|income)?/i, /how does (the )?(money|pay|compensation|earning) work/i, /where does the money come from/i, /how do i get paid/i, /when do i get paid/i, /income streams/i, /how am i compensated/i, /explain (the )?(compensation|pay|earnings)/i, /^\s*(earn|earnings?|money|pay|compensation)\s*\??\s*$/i, /what do i sell/i, /how do you make money/i, /tell me how i earn/i, /weekly pay/i, /front[- ]end.*back[- ]end/i, /two ways.*earn/i],
  replies: [
   "Great question — there are two ways you can earn, and I'll walk you through both. 💰",
   "1) Front end: you share the book/education front door through your own site and checkout. When add-on and upsell sales occur, you keep 100% of the sale price before fees/taxes — we show you how to set this up in your training, and we charge no setup fee (your own third-party costs may apply).",
   "2) Back end, weekly: when a homeowner you connected actually enrolls through our back-end partner, you can earn $1,000 for that qualifying enrollment, paid weekly under the partner’s terms.",
   "Straight with you: neither is guaranteed. What you earn depends on your daily activity and how well you follow the training, and many participants may earn little or nothing. That's exactly why the $100 training carries the written conditional guarantee."
  ],
  noFollow: false
 },
 {
  id: 53,
  patterns: [/agency setup/i, /done[- ]for[- ]you/i, /build (it|everything|the site|my site) for me/i, /can you build/i, /setup (cost|price|fee)/i, /\$67\b/i, /build everything/i],
  replies: [
   "That's covered inside the training in Orientation, right after you enroll.",
   "We show you how to set all of this up in your training, and we charge no setup fee — you build in accounts you own; your own third-party costs may apply."
  ],
  noFollow: false
 },
 {
  id: 54,
  patterns: [/free site/i, /free setup/i, /is (the )?setup free/i, /website (included|cost)/i, /need a website/i],
  replies: [
   "We charge no setup fee. We show you how to build in accounts you own; a free GitHub Pages address is one option, while a domain, email, and processor fees are your own costs if you choose/use them.",
   "There is no setup charge from us; third-party costs are yours."
  ],
  noFollow: false
 },
 {
  id: 55,
  patterns: [/is it worth/i, /worth (it|the money|\$100)/i, /good investment/i],
  replies: [
   "Only you can decide that — and I won't hype you. For $100 one-time you get the full training, Launch Kit, no setup fee from us (your third-party costs may apply), and a written conditional refund guarantee: complete it, apply it 90 days with documented effort, earn no income, and you can request your $100 back within 90 days of completing the course.",
   "If you'll actually do the daily work, that's a defined way to find out. If you won't, save your money — no training works sitting unopened. Sound fair?"
  ],
  noFollow: false
 },
 {
  id: 56,
  patterns: [/certificate/i, /certified/i, /certification/i],
  replies: [
   "The training is Remote MPS Certification Training + Launch Kit — you work through Orientation + Modules 1–9 with completion checklists as you go, and the final module covers your completion record, which is also what you'd use for the guarantee documentation.",
   "Your role after training is educator/connector — no license is required for that role, and the training covers the boundaries clearly."
  ],
  noFollow: false
 },
 {
  id: 0,
  patterns: [/how does it work/i, /how it works/i, /what is this/i, /\bexplain\b/i],
  replies: [
   "Here's exactly how it works, step by step: (1) You enroll and we show you how to set everything up — we charge no setup fee, you build in accounts you own (third-party costs may apply), real human support behind you. (2) You put the FLIP Method book in front of motivated homeowners — no chasing friends and family, no cold calling. (3) The book, your site, and the chat do the educating; front-end book/add-on/upsell sales through your own checkout are yours, keep 100% of add-on/upsell sale prices. (4) Homeowners who want the next step are led right from the book to our preferred partner, tracked back to you — you don't participate in that process. (5) You watch the journey: yes, onboarding, enrollment — $1,000 per enrolled homeowner, paid weekly.",
   "Simple, honest, and built for ordinary people. No sale or enrollment is guaranteed — that's why the conditional refund terms are written out."
  ],
  noFollow: false
 },
 {
  id: 0,
  patterns: [/what do i get/i, /what'?s included/i, /what is included/i, /whats included/i, /^\s*included\s*\??\s*$/i, /course include/i, /\bmodules\b/i, /training include/i, /what (do i|will i) learn/i],
  replies: [
   "You get Remote MPS Certification Training + Launch Kit: Orientation + Modules 1–9, and we show you how to set all of this up in your training — we charge no setup fee and you build in accounts you own (third-party costs may apply) — plus positioning guides, checklists, and community support.",
   "One-time $100, with the conditional guarantee I can walk you through."
  ],
  noFollow: false
 },
 {
  id: 0,
  patterns: [/\bhomeowners?\b.*(pay|interest|mortgage)/i, /pay ?off.*mortgage/i, /\bheloc\b/i],
  replies: [
   "For homeowners, the approach helps families see their true interest cost and build a payoff plan using cash flow more efficiently — education, not lending, and no payoff timeline is guaranteed.",
   "You position the education facelessly; interested homeowners connect themselves into the partner process ($1,000 only per qualifying enrolled homeowner, paid weekly)."
  ],
  noFollow: false
 }
];

function topicAnswer(m: string): { replies: string[]; noFollow?: boolean } | null {
  for (const qa of QA_BANK) if (qa.patterns.some((p) => p.test(m))) return qa;
  return null;
}
function isScamQuestion(m: string): boolean {
  if (m.includes("real person")) return false;
  return /\bscam\b|\blegit(imate)?\b|is (this|it) real|real (company|business|training)|\btrust (you|this|it|larry|the company)\b|can i trust|\btrustworthy\b/.test(m);
}

function flow(msg: string, conv: any): Out {
  const m = msg.toLowerCase().trim();
  const has = (...ws: string[]) => ws.some((w) => m.includes(w));
  const stage: string = String(conv.stage || "welcome").startsWith("member_") ? "welcome" : (conv.stage || "welcome");
  const watched: boolean | null = conv.watched ?? null;
  const first = conv.name && conv.name !== "-" ? " " + String(conv.name).split(" ")[0] : "";

  const menu = (lead?: string): Out => ({
    stage: "questions",
    replies: [lead || "Of course — what would you like to know? Tap a topic, or just type your question."],
    buttons: [...TOPIC_BTNS, B.ready],
  });
  // Rotate natural follow-ups by conversation turn + topic, so Debra never
  // sounds like a loop. Context-aware: money answers get excitement checks,
  // guarantee/cost get reassurance checks, how-it-works gets clarity checks.
  const turn = String(conv.summary || "").split("|").length;
  const pick = (pool: string[], seed = "") => pool[(turn + [...seed].reduce((a,c)=>a+c.charCodeAt(0),0)) % pool.length];
  const followUp = (question: string): string => {
    if (/(today|same day|earn|paid|income|make money|daily|1000|commission)/.test(question))
      return pick(["Does that help? 😊", "Sound good?", "Exciting, right? What else can I answer for you?",
        "Make sense so far?", "Want me to walk through anything else?"], question);
    if (/(guarantee|refund|risk|cost|price|how much|pay)/.test(question))
      return pick(["Does that help?", "Sound fair?", "Make sense?", "Feel better about that? What else is on your mind?",
        "Anything about that you'd like me to clarify?"], question);
    if (/(how does it work|what is this|explain|experience|time|hours|schedule|included|modules)/.test(question))
      return pick(["Make sense so far?", "Does that help?", "Sound doable?", "What else would you like to know?",
        "Want me to go deeper on any of that?"], question);
    return pick(["Does that help?", "Sound good?", "Make sense?", "What else can I answer for you?",
      "Anything else you're curious about?", "Helpful? What else is on your mind?"], question);
  };
  const afterAnswer = (replies: string[], question = ""): Out => ({
    stage: "questions", replies: [...replies, followUp(question)],
    buttons: [B.another, B.ready],
  });
  const askName = (lead: string): Out => conv.name
    ? askCity(lead)
    : { stage: "ask_name", replies: [lead, "What's your first name?"], buttons: [B.skip, B.questions] };
  const askCity = (lead?: string): Out => conv.city
    ? askSource(lead)
    : { stage: "ask_city", replies: [...(lead ? [lead] : []), "What city are you in?"], buttons: [B.skip, B.questions] };
  const askSource = (lead?: string): Out => conv.source_section
    ? preCheckout(lead)
    : { stage: "ask_source", replies: [...(lead ? [lead] : []), "And where did you find us?"], buttons: [...SOURCE_BTNS, B.skip, B.questions] };
  const preCheckout = (lead?: string): Out => ({
    stage: "pre_checkout",
    replies: [...(lead ? [lead] : []), `Thanks${first}. Any questions before moving forward to get your training kit?`],
    buttons: [B.questions, { label: "✅ No questions — I'm ready", value: "No questions, I'm ready" }],
  });
  const checkout = (): Out => ({
    stage: "checkout_sent",
    replies: [`Here's your enrollment link${first} — Remote MPS Certification Training + Launch Kit, $100 one-time:`, CHECKOUT,
      "After checkout you'll land on a congratulations page with your login steps, and a welcome email with set-password access. I'll be with you every step of the way — and once you get to that congratulations page, I'll be right there to assist if you have any issues. 😊"],
    buttons: [{ label: "🔗 Open checkout", value: "Open checkout", action: "url", url: CHECKOUT }, B.questions],
  });
  const watchedGate = (lead: string): Out => ({
    stage: "questions", replies: [lead, "Ask me anything — or if you're ready, I can drop the checkout link. (Step One and Step Two on this page cover the full picture if you haven't watched both yet.)"],
    buttons: [B.questions, TOPIC_BTNS[0], TOPIC_BTNS[2], B.ready],
  });
  const notYetOut = (): Out => ({
    stage: "not_watched", watched: false,
    replies: ["No problem at all — that's the best place to start. Step One and Step Two are right here on this page; together they reveal the full picture.",
      "Watch both in full so your decision is informed — then click the button on the page to get started. Questions in the meantime? Ask away, I'm right here."],
    buttons: [B.showVideos, B.questions, B.ready],
  });
  const vp: any[] = Array.isArray(conv._video_progress) ? conv._video_progress : [];
  const vpNote = vp.length ? (() => {
    const one = vp.find((r: any) => r.video_id === "step-one");
    const two = vp.find((r: any) => r.video_id === "step-two");
    if (one?.completed && two?.completed) return " I can see both videos show as completed on our end too — nicely done. ✓";
    const parts = [one ? `Step One ${one.percent}%` : null, two ? `Step Two ${two.percent}%` : null].filter(Boolean);
    return parts.length ? ` (Our tracker shows ${parts.join(" and ")} watched so far.)` : "";
  })() : "";
  const watchedYesOut = (): Out => ({ stage: "questions", watched: true, replies: [`Perfect${first} — thanks for watching both in full. 🙌${vpNote}`, "Questions before you decide — or ready for the checkout link?"], buttons: [B.questions, TOPIC_BTNS[0], B.ready] });


  // ---- Personality / small-talk layer (intuitive, human-feeling) ----
  const chips = [TOPIC_BTNS[0], TOPIC_BTNS[2], B.another, B.ready];
  // Honest identity — never pretend to be a human; Larry escalation offered.
  if (/\bare you (a )?(real|human|ai|a\.?i\.?|bot|robot|person|virtual|automated)\b/.test(m) || has("are you debra real", "is debra real")) {
    return { stage: "questions",
      replies: ["Good question, and I'll be straight with you: I'm Debra, Larry's automated assistant here in chat — a persona Larry set up so you get answers right away, day or night. I'm not a human, and I won't pretend to be.",
        "Everything I tell you comes from Larry's training, pricing, and guarantee. Anything I can't answer — or anything you'd rather hear from Larry himself — I flag for him personally. Sound fair?"],
      buttons: [B.talkLarry, ...chips.slice(0, 3)] };
  }
  // Name exchange anywhere ("call me John" is a name, not a phone request).
  const nameMatch = msg.match(/^(?:hi|hey|hello)?[,.!]?\s*(?:my name is|call me|i'?m|i am|this is)\s+([A-Za-z][A-Za-z'-]{1,20})\b/i);
  const nameStop = ["ready","nervous","scared","afraid","worried","frustrated","tired","broke","interested","curious","here","just","not","so","very","really","looking","trying","going","in","a","the","debra","larry","fine","good","great","ok","okay","happy","new","back","please","later","asap","now","today","when","if","about"];
  if (nameMatch && !nameStop.includes(nameMatch[1].toLowerCase())
      && !["ask_city","ask_source","ask_source_other","ask_email"].includes(stage)) {
    const nm = nameMatch[1][0].toUpperCase() + nameMatch[1].slice(1);
    if (stage === "ask_name") return { ...askCity(`Nice to meet you, ${nm}! 😊`), name: nm };
    return { stage: watched ? "questions" : "welcome", name: nm,
      replies: [`Nice to meet you, ${nm}! 😊 I'm Debra, with Mortgage Free Movement.`,
        watched ? "What would you like to know — or are you ready for your checkout link?"
                : "Have you had a chance to watch Step One and Step Two in full yet?"],
      buttons: chips };
  }
  if (/\b(bye|goodbye|see you|gotta go|have to go|talk later|good ?night)\b/.test(m) && msg.length < 60) {
    return { stage, replies: [pick([`Thanks for stopping by${first}! 😊 I'll be right here whenever you're ready — no pressure, ever.`,
      `Take care${first}! The videos and I will be here when you come back. 👋`,
      `Bye for now${first} — come back anytime, I'm always here.`])],
      buttons: chips };
  }
  if (has("tell me a joke", "make me laugh", "joke?", "any jokes", "say something funny")) {
    return { stage: "questions",
      replies: [pick(["Okay, one from my desk: Why did the homeowner bring a ladder to the bank? To check on their interest rates. 😄",
        "Why don't mortgages ever get lost? They always follow the principal. 😄",
        "I told Larry a joke about a 30-year mortgage… he's still paying attention to it. 😄"]),
        "Alright, back to business — what can I answer for you?"],
      buttons: chips };
  }
  if (/\byou('?re| are) (so )?(nice|sweet|pretty|beautiful|smart|helpful|great|awesome|amazing|kind|funny|wonderful)\b/.test(m) || has("i like you", "love your", "you're the best", "youre the best")) {
    return { stage: "questions",
      replies: [pick([`Well thank you${first}, that made my day! 😊 Now let me earn it — what can I help you with?`,
        `You're sweet to say so${first}! 😊 What would you like to know?`])],
      buttons: chips };
  }
  if (/\b(nervous|scared|afraid|worried|frustrated|overwhelmed|struggling|broke|lost my job|behind on|stressed|anxious)\b/.test(m)) {
    return { stage: "questions",
      replies: [`I hear you${first} — and thank you for saying it straight. A lot of people who land here feel exactly that way.`,
        "No pressure from me, ever. Watch the two videos, ask me anything, and know the $100 training carries a written conditional guarantee: do the work for 90 days, and if you earn no income from it, you can request it back. You decide at your pace. Sound fair?"],
      buttons: [B.showVideos, TOPIC_BTNS[3], B.questions, B.ready] };
  }
  if (/^(thanks|thank you|thx|appreciate it|appreciate you)\b/.test(m) && msg.length < 60) {
    return { stage: "questions",
      replies: [pick([`You're so welcome${first}! 😊 Another question, or ready for your checkout link?`,
        `Anytime${first}! What else can I do for you?`,
        `Of course${first}! Want to keep chatting, or shall I send the checkout link?`])],
      buttons: chips };
  }
  if ((/^(tell me more|go on|really\??|interesting|cool|wow|awesome|nice|ok and|and then|how so)\b/.test(m) && msg.length < 40) || /^why\s*\??$/.test(m)) {
    return { stage: "questions",
      replies: [pick(["Happy to go deeper — which part: how it works, how you earn, the cost, or the guarantee?",
        "Glad that landed! Want the how-it-works version, the earnings version, or the guarantee version?",
        "There's more where that came from. Tap a topic and I'll walk you through it."])],
      buttons: [...TOPIC_BTNS.slice(0, 4), B.ready] };
  }

  // Escalations first (payment/complaint/legal/access) — never lose these in the flow.
  if (has("chargeback", "lawyer", "attorney", "complaint", "payment failed", "card declined", "declined", "dispute", "sue", "charged me", "refund my", "i want a refund", "cancel my enrollment")) {
    return { stage: "ask_email", escalate: "payment/complaint/legal: " + msg.slice(0, 200),
      replies: ["I'm flagging this for Larry personally — he reviews flagged chats himself. What's the best email for him to reach you?",
        "You can also email hello@mortgagefreemovement.com anytime."],
      buttons: [B.skip, B.questions] };
  }
  if (has("just enrolled", "need help getting into", "help getting into my course", "can't get in", "cant get in", "can't log in", "cant log in", "locked out", "already paid", "already bought", "already enrolled", "paid but", "no welcome email", "didn't get the email", "didnt get the email", "password reset", "forgot my password")) {
    return { stage: "ask_email", escalate: "access/login help: " + msg.slice(0, 200),
      replies: ["Let's get you in: (1) check inbox/spam for the welcome email from hello@mortgagefreemovement.com with your set-password link; (2) or open https://join.mortgagefreemovement.com/course/, enter the same email you used at checkout, and tap Forgot password to set/save your password. Do not create a second account.",
        "I'm also flagging Larry — drop your checkout email here so he can verify your access personally."],
      buttons: [B.skip, B.questions] };
  }
  if (has("talk to larry", "speak to larry", "talk to a human", "real person", "call me", "larry to answer", "want larry")) {
    return { stage: "ask_email", escalate: "asked for Larry: " + msg.slice(0, 200),
      replies: ["You got it — I'll flag this for Larry personally. What's the best email for him to reply to?"], buttons: [B.skip, B.questions] };
  }

  // Email capture context
  if (stage === "ask_email") {
    if (/@/.test(msg)) return { stage: "questions",
      replies: ["Got it — Larry will follow up at that email. While you wait, anything I can answer right here?"],
      buttons: [B.another, B.ready] };
    if (has("skip", "no thanks", "never mind")) return menu("No problem. What else can I answer for you?");
    return { stage: "ask_email", replies: ["Just drop your email here (like name@example.com) and Larry will reply personally — or tap Skip."],
      buttons: [B.skip, B.questions] };
  }

  // Optional-email escalation: only escalates when visitor insists/provides email.
  if (stage === "ask_email_optional") {
    if (/@/.test(msg)) return { stage: "questions", escalate: "visitor insisted on Larry follow-up: " + msg.slice(0, 200),
      replies: ["Got it — I've flagged that for Larry and he'll follow up at that email. Anything else I can answer right here meanwhile?"],
      buttons: [B.another, B.ready] };
    if (has("skip", "no thanks", "never mind")) return menu("No problem at all. What else can I answer for you?");
    // fall through to topic handling below if they asked something new
  }

  // Questions menu — from anywhere, never loops back to watched if answered.
  if (has("i have questions", "another question", "have a question", "ask a question") || m === "questions") {
    return menu(stage === "questions" ? pick(["Sure — what else would you like to know?","Of course — fire away, or tap a topic:","Absolutely. What's next on your mind?"]) : undefined);
  }

  // Ready / checkout intent — direct, no gate.
  const readyIntent = has("ready to go", "i'm ready", "im ready", "send checkout", "checkout link", "send the link", "link please", "no questions", "enroll", "sign up", "sign me up", "i'm in", "im in", "let's go", "lets go", "get started", "start now") || m === "ready" || m === "checkout" || m === "checkout please";
  if (readyIntent) {
    return checkout();
  }

  if (has("not interested", "no thanks, not for me", "leave me alone") || m === "stop" || m === "unsubscribe") {
    return { stage, replies: [`No problem at all${first} — thanks for looking, and no pressure ever. If you change your mind, the videos and I will be right here. 👋`],
      buttons: [B.showVideos, B.questions] };
  }
  if (m === "help" || m === "help me" || m === "menu" || m === "options") return menu("Of course — here's what I can help with. Tap a topic or type your question:");
  const partialWatched = /(watched|seen|finished) (only )?(step one|step 1|the first|one video|1 video)/.test(m)
    || /(watched|seen|finished) (only )?(step two|step 2|the second)/.test(m)
    || has("watched one", "seen one", "only watched one", "watched the first one");
  if (partialWatched && !has("both")) {
    return { stage: "not_watched", watched: false,
      replies: ["Great start! 🙌 Just one more to go — watching both Step One and Step Two in full means your decision is fully informed.",
        "Finish the other video right here on this page, then tap below and we'll pick right back up."],
      buttons: [B.showVideos, B.watchedNow, B.questions] };
  }

  // Watched answers (buttons or typed), in any stage where it matters.
  const saysWatched = has("watched both", "watched them", "watched in full", "watched both steps", "i've watched", "ive watched", "watched it", "watched the videos", "finished watching", "done watching")
    && !has("haven't", "havent", "not yet", "didn't", "didnt");
  const saysNotYet = has("not yet", "haven't watched", "havent watched", "didn't watch", "didnt watch", "haven't seen", "not watched", "show me the videos", "where are the videos");
  if (saysWatched) return watchedYesOut();
  if (saysNotYet) return notYetOut();

  // Greetings / small talk FIRST — "hey Debra, how are you today?" must never
  // fall into a topic intent (e.g. money-today on the word "today").
  const smallTalk = /\bhow are you\b|\bhow'?s it going\b|\bhow are things\b|\bwhat'?s up\b|\bhow do you feel\b|\bhope you'?re (well|good|doing)\b/.test(m);
  const pureGreeting = /^(hi|hey|hello|yo|hiya|good morning|good afternoon|good evening)\b[^?]*$/.test(m) && msg.length < 40
    && !has("cost", "price", "earn", "money", "guarantee", "checkout", "ready", "watched", "videos", "larry");
  if (smallTalk || pureGreeting) {
    const hello = smallTalk
      ? pick([`I'm doing great${first}, thanks for asking! 😊 How about you — what can I help you with?`,
              `Wonderful, thank you${first}! 😊 Ready to help you look this over — what would you like to know?`,
              `Doing really well${first}, appreciate you asking! What can I do for you today?`])
      : `Hey${first}! 👋 I'm Debra, with Mortgage Free Movement — thanks for checking us out.`;
    if (stage === "ask_email" || stage === "ask_email_optional") return { stage, replies: [hello, "What's the best email for Larry to reply to?"], buttons: [B.skip, B.questions] };
    if (stage === "ask_name") return { stage, replies: [hello, "What's your first name?"], buttons: [B.skip, B.questions] };
    if (stage === "ask_city") return { stage, replies: [hello, "What city are you in?"], buttons: [B.skip, B.questions] };
    if (stage === "ask_source" || stage === "ask_source_other") return { stage, replies: [hello, "Where did you find us?"], buttons: SOURCE_BTNS };
    return { stage: "questions", replies: [hello, "Questions before you decide — or ready to get started?"],
      buttons: [B.questions, TOPIC_BTNS[0], TOPIC_BTNS[2], B.ready] };
  }

  // Topic questions anywhere (typed free text or topic buttons) — but never
  // hijack a capture answer (e.g. source "Facebook" contains "book").
  const capturing = ["ask_name","ask_city","ask_source","ask_source_other"].includes(stage);
  const topic = topicAnswer(m);
  if (capturing && topic && (msg.includes("?") || /^(how|what|why|when|where|who|can|do|does|is|are)\b/.test(m))) {
    const reAsk = stage === "ask_name" ? "Now — what's your first name?"
      : stage === "ask_city" ? "Now — what city are you in?"
      : "Now — where did you find us?";
    const btns = stage === "ask_name" ? [B.skip, B.questions]
      : stage === "ask_city" ? [B.skip, B.questions]
      : [...SOURCE_BTNS, B.skip, B.questions];
    return { stage, replies: [...topic.replies, reAsk], buttons: btns };
  }
  if (!capturing && topic && topic.noFollow) return { stage: "questions", replies: topic.replies,
    buttons: [B.another, B.ready] };
  if (!capturing && topic) return afterAnswer(topic.replies, m);

  // Contextual yes/no — meaning depends on where we are.
  const yes = /^(yes|yeah|yep|yup|sure|ok|okay|correct|i did|i have|👍)\b/.test(m) || m === 'done' || m === 'done watching';
  const no = /^(no|nope|not really|i haven't|havent|haven't)\b/.test(m);
  if (stage === "not_watched") {
    if (yes) return watchedYesOut();
    if (no) return menu("No problem — what would you like to know?");
  }
  if (stage === "pre_checkout") {
    if (yes) return menu("Of course — what would you like to know before we get your training kit?");
    if (no) return checkout();
  }
  if (stage === "questions" && yes) {
    return { stage: "questions", replies: [pick(["Glad that helps! Another question, or are you ready for the checkout link?","Perfect. Want to ask anything else, or shall I drop the checkout link?","Love it. Anything else first, or ready to get your training kit?"])],
      buttons: [B.another, B.ready] };
  }
  if (stage === "questions" && no) {
    return menu("No worries — let me do better. Which part should I clarify: how it works, how you earn, cost, or the guarantee? Or type it your way.");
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
    if (has("skip")) return { ...preCheckout("All good."), source: "-" };
    if (has("somewhere else", "other")) return { stage: "ask_source_other",
      replies: ["Where'd you find us? Just type it — Facebook, Google, a friend, wherever."], buttons: [B.skip, B.questions] };
    const src = ["Jobs/Sales", "Gigs/computer", "domestic", "labor"].find((s) => m.includes(s.toLowerCase()));
    if (src) return { ...preCheckout(), source: "Craigslist " + src };
    if (msg.length >= 2) return { ...preCheckout(), source: msg.slice(0, 60) };
    return { stage: "ask_source", replies: ["Where did you find us? Tap one, or type it."], buttons: [...SOURCE_BTNS, B.skip, B.questions] };
  }
  if (stage === "ask_source_other") {
    if (has("skip")) return preCheckout("All good.");
    return { ...preCheckout(), source: msg.slice(0, 60) };
  }

  // Greetings / small talk
  if (/^(hi|hey|hello|yo|good morning|good afternoon|good evening)\b/.test(m) && msg.length < 30) {
    return watchedGate(`Hey${first}! 👋 I'm Debra, with Mortgage Free Movement — thanks for checking us out.`);
  }
  if (has("thank")) {
    return { stage, replies: [pick(["You're so welcome! 😊 Another question, or ready for your checkout link?","Anytime! What else can I do for you — or are you ready to get started?","Of course! Want to keep chatting, or shall I send the checkout link?"])],
      buttons: [B.another, B.ready] };
  }

  // Unknown question: helpful fallback first, NO escalation email. Escalate
  // only if they repeat/insist or explicitly ask for Larry (handled above).
  if (msg.includes("?") && msg.length > 12) {
    if (stage === "unknown_fallback" || has("still need", "you didn't answer", "didnt answer", "answer my question", "email me", "have larry", "ask larry")) {
      return { stage: "ask_email_optional",
        replies: ["I want you to get a straight answer on that one. Drop your email and I'll have Larry reply personally — or tap Skip and ask me about price, guarantee, earnings, or how it works right here."],
        buttons: [B.skip, B.another] };
    }
    return { stage: "unknown_fallback",
      replies: ["Good question — I don't want to guess at that one. Here's what I can answer right here: how it works, how you earn, cost, guarantee, experience, and time. Tap a topic or rephrase it for me?",
        "If you'd rather Larry answer personally, tap Talk to Larry."],
      buttons: [...TOPIC_BTNS, B.ready] };
  }

  // Fallback: re-offer the current step's choices, never a dead loop.
  if (stage === "ask_name") return { stage, replies: ["What's your first name? (Or tap a button.)"], buttons: [B.skip, B.questions] };
  if (stage === "ask_city") return { stage, replies: ["What city are you in?"], buttons: [B.skip, B.questions] };
  if (stage === "ask_source") return { stage, replies: ["Where did you find us?"], buttons: [...SOURCE_BTNS, B.skip, B.questions] };
  return menu("Got it. What would you like to do next?");
}


// ---- Member mode (post-checkout: congratulations page + course) ----
// Same Debra, post-purchase brain: onboarding/access/course help only.
// No watched-videos gate, no checkout/sales flow.
const COURSE = "https://join.mortgagefreemovement.com/course/";
const MB = {
  setPassword: { label: "🔑 Set my password", value: "How do I set my password?" },
  openCourse: { label: "🎓 Open my course", value: "Open my course", action: "url", url: COURSE },
  module0: { label: "🚀 Start Orientation", value: "Where do I start? Orientation" },
  progress: { label: "🧭 My progress / next step", value: "What's my next step and how is progress tracked?" },
  tech: { label: "🆘 Tech help", value: "I need tech help" },
  another: { label: "❓ Another question", value: "Another question" },
  menu: { label: "🏠 Member menu", value: "Member menu" },
  stillLocked: { label: "🔒 Still locked out", value: "I'm still locked out of my course" },
  stillBroken: { label: "⚠️ Still not working", value: "It's still not working" },
  loginForgot: { label: "🔑 I forgot my password", value: "I forgot my password" },
  loginNoEmail: { label: "📧 No welcome email", value: "I never got the welcome email" },
  loginWrong: { label: "🚫 Password not accepted", value: "My password is not accepted" },
  loginError: { label: "⚠️ I see an error", value: "I see an error when I sign in" },
  loginTried: { label: "🔒 I tried that — still locked out", value: "I tried that and I'm still locked out" },
  talkLarry: B.talkLarry,
  skip: B.skip,
};
const MEMBER_BTNS: Btn[] = [MB.setPassword, MB.openCourse, MB.module0, MB.progress, MB.tech];
const MODULES: Record<string, string> = {
  "0": "Orientation — You Are Opening a Business. Start with the Welcome tour, then the Done For You decision, before any setup lesson.",
  "1": "Module 1 — Foundations: the homeowner problem and your lane as an educator/connector (not a lender or advisor).",
  "2": "Module 2 — Positioning: the homeowner message — who the book is for, what to say, and clean profile basics, all faceless.",
  "3": "Module 3 — Build your book site with Muse: the offer, front-end funnel, and Launch Kit setup step by step. No setup fee from us; your third-party costs may apply.",
  "4": "Module 4 — Lead Generation I: faceless placements and social content.",
  "5": "Module 5 — Lead Generation II: written/link-only placements.",
  "6": "Module 6 — Capture and nurture: the follow-up machine, including the email sequence.",
  "7": "Module 7 — Your RYU Partner Back Office (Trackdesk): Dashboard, Affiliates, Offers, Reports, Tools, Marketplace, Integrations, Walkthrough Steps 1–2, and Settings — including which sections are unused.",
  "8": "Module 8 — The operating system: numbers and weekly rhythm, including tracking sales and enrollments.",
  "9": "Module 9 — Completion: checklist, certification steps, and documenting your 90 days of activity for the guarantee.",
};

function memberGreeting(pageKind: string, conv: any): Out {
  const first = conv.name && conv.name !== "-" ? " " + String(conv.name).split(" ")[0] : "";
  if (pageKind === "success") return { stage: "member_home",
    replies: [`🎉 Congratulations${first} — you're in! Welcome to Remote MPS Certification Training + Launch Kit — I'll be with you every step of the way. 😊`,
      "Here's your path: 1️⃣ check your email for the set-password link, 2️⃣ set your password, 3️⃣ open your course, 4️⃣ start Orientation with the Welcome tour. Tap a button and I'll walk you through any step."],
    buttons: MEMBER_BTNS };
  return { stage: "member_home",
    replies: [`Welcome${first} 👋 I'm Debra — you're in member mode now, so no sales pitch from me, just help with your training.`,
      "What do you need: your next step, Orientation, login help, or tech help?"],
    buttons: MEMBER_BTNS };
}

function flowMember(msg: string, conv: any, pageKind: string): Out {
  const m = msg.toLowerCase().trim();
  const has = (...ws: string[]) => ws.some((w) => m.includes(w));
  const stage: string = String(conv.stage || "");
  const first = conv.name && conv.name !== "-" ? " " + String(conv.name).split(" ")[0] : "";
  const home = (replies: string[], extra: Btn[] = []): Out => ({ stage: "member_home", replies,
    buttons: [...extra, MB.another, MB.menu] });
  const askEmail = (escalate: string, replies: string[]): Out => ({ stage: "member_ask_email", escalate, replies,
    buttons: [MB.skip, MB.menu] });

  if (stage === "member_ask_email" && /trouble|log ?in|password|welcome email|sign in/i.test(msg) && !/@/.test(msg)) {
    return { stage: "member_login_1", replies: ["Let's back up and fix the login itself — no need to repeat yourself. Which of these is happening?"],
      buttons: [MB.loginForgot, MB.loginNoEmail, MB.loginWrong, MB.loginError] };
  }
  if (stage === "member_ask_email") {
    if (/@/.test(msg)) return home([`Thank you${first} — I've flagged this for Larry with that email. He'll reply personally. Anything else I can help with in your training meanwhile?`]);
    if (has("skip")) return home(["No problem — Larry still has the flag from this chat. You can also email hello@mortgagefreemovement.com anytime. What else can I do for you?"]);
    return { stage: "member_ask_email", replies: ["Just drop the email you used at checkout (like name@example.com) so Larry can verify your access — or tap Skip."],
      buttons: [MB.skip, MB.menu] };
  }
  if (stage === "member_ask_email_optional") {
    if (/@/.test(msg)) return { ...home(["Thank you — I'll have Larry reply personally to that email. Meanwhile, anything about your course I can answer here?"]),
      escalate: "member insisted on Larry follow-up: " + msg.slice(0, 200) };
    if (has("skip")) return { stage: "member_home", replies: ["All good. Tap a topic below or ask me another way."], buttons: MEMBER_BTNS };
    return { stage: "member_ask_email_optional", replies: ["Drop your email and Larry will reply personally — or tap Skip."], buttons: [MB.skip, MB.menu] };
  }

  // Login help: diagnose first, escalate only if still locked after steps.
  const loginIntent = /trouble (logging|signing)|having trouble.*(log|sign)|can'?t (log|sign) in|cannot (log|sign) in|login (help|problem|issue|trouble)|log ?in (help|problem|issue|trouble)|password (not accepted|doesn'?t work|isn'?t working)|forgot (my )?password|never got.*email|no welcome email|welcome email.*(missing|never|didn'?t)|locked out|do i need to create an account|need to create an account|create an account\?/i.test(msg);
  if (stage === "member_login_2" && has("still locked", "tried that", "still can't", "still cant", "still not working", "didn't work", "didnt work")) {
    return askEmail("member still locked after login steps: " + msg.slice(0, 200),
      ["Okay — you've tried the steps and you're still locked out, so I'm flagging Larry to verify your access personally.",
       "Drop the exact email you used at checkout here, and he'll check the account tied to it."]);
  }
  if (has("do i need to create an account", "need to create an account", "should i create an account")) {
    return { stage: "member_login_1", replies: ["If you already enrolled or received a welcome/set-password email, no — don't create a second account. Sign in with that same checkout email, or tap Forgot password on the course page to set/reset your password.",
      "If you opened a welcome/reset link but never tapped Save password, no sign-in password exists yet. Use Forgot password with the exact checkout email and save one. Which part is stopping you?"],
      buttons: [MB.loginForgot, MB.loginNoEmail, MB.loginWrong, MB.loginError, MB.openCourse] };
  }
  if (loginIntent || stage === "member_login_1") {
    if (has("forgot", "don't remember my password", "dont remember my password", "password not accepted", "wrong password", "invalid login", "invalid credentials")) {
      return { stage: "member_login_2", replies: ["Let's reset it cleanly: on the course page, type your checkout email first, then tap Forgot password. Open the newest reset email, tap Continue on the page it opens, and set a password of at least 8 characters.",
        "Your course opens right after you save it. Did that get you in, or are you still locked out?"],
        buttons: [MB.openCourse, MB.loginTried, MB.menu] };
    }
    if (has("never got", "no welcome", "didn't get the email", "didnt get the email", "no email", "missing email")) {
      return { stage: "member_login_2", replies: ["Check spam/promotions for hello@mortgagefreemovement.com, and make sure you're looking in the inbox for the exact email used at checkout.",
        "Still nothing? On the course page enter that checkout email and tap Forgot password — that sends a fresh set-password link even if the welcome email went missing. Tell me if you're still locked out after that."],
        buttons: [MB.openCourse, MB.loginTried, MB.menu] };
    }
    if (has("error", "blank", "not loading", "won't load", "wont load")) {
      return { stage: "member_login_2", replies: ["Try this order: refresh once, sign in with the exact checkout email, then try a private/incognito window. That separates a password issue from a browser-cache issue.",
        "If an error message remains, type the exact words you see here. Or tap below if you're still locked out."],
        buttons: [MB.openCourse, MB.loginTried, MB.menu] };
    }
    if (stage === "member_login_1" && !loginIntent) {
      return { stage: "member_login_1", replies: ["I don't want to send you in circles — tap the closest one and I'll give you the exact next step:"], buttons: [MB.loginForgot, MB.loginNoEmail, MB.loginWrong, MB.loginError] };
    }
    return { stage: "member_login_1", replies: ["Sorry you're hitting that — let's pinpoint it instead of repeating steps. Are you already enrolled with a welcome email? If so, you do not need to create a new account; sign in or reset the password with that same email.",
      "Which of these is happening?"], buttons: [MB.loginForgot, MB.loginNoEmail, MB.loginWrong, MB.loginError] };
  }
  // Escalations: payment/complaint/legal/refund, locked access, explicit Larry.
  if (has("chargeback", "lawyer", "attorney", "complaint", "payment failed", "card declined", "declined", "dispute", "sue", "charged me", "refund my", "i want a refund", "cancel my enrollment", "double charged", "charged twice")) {
    return askEmail("member payment/complaint/legal: " + msg.slice(0, 200),
      ["I'm flagging this for Larry personally right now — he reviews flagged member chats himself. What's the best email for him to reach you?",
       "You can also email hello@mortgagefreemovement.com anytime."]);
  }
  if (has("paid but", "no access", "access denied", "not authorized", "account not found")) {
    return askEmail("member locked access/tech: " + msg.slice(0, 200),
      ["Let's get you sorted — and I'm flagging Larry at the same time so he can verify your access personally.",
       "Quick checks: use the exact email from checkout, check spam/promotions for hello@mortgagefreemovement.com, and try Forgot password at " + COURSE + " . Drop your checkout email here so Larry can check your account."]);
  }
  if (has("talk to larry", "speak to larry", "talk to a human", "real person", "call me", "want larry", "ask larry")) {
    return askEmail("member asked for Larry: " + msg.slice(0, 200),
      ["You got it — I'll flag this for Larry personally. What's the best email for him to reply to?"]);
  }
  // Honest identity
  if (/\bare you (a )?(real|human|ai|a\.?i\.?|bot|robot|person|virtual|automated)\b/.test(m)) {
    return home(["Straight with you: I'm Debra, an automated assistant in chat — a persona Larry set up so members get answers right away. I'm not a human, and I won't pretend to be.",
      "Anything I can't fix here, I flag for Larry personally. Sound fair?"], [MB.talkLarry]);
  }
  // Small talk, member-flavoured
  if (/\bhow are you\b|\bhow'?s it going\b|\bwhat'?s up\b/.test(m) || (/^(hi|hey|hello|yo|good morning|good afternoon|good evening)\b/.test(m) && msg.length < 40 && !msg.includes("?"))) {
    return { stage: "member_home",
      replies: [pageKind === "success"
        ? `Wonderful${first} — especially getting to welcome a new member! 🎉 You're in. Want the set-password steps, or shall we open your course?`
        : `Doing great${first}, thank you! 😊 Ready to help with your training — next step, a module question, or tech help?`],
      buttons: MEMBER_BTNS };
  }
  if (/^(thanks|thank you|thx|appreciate)/.test(m) && msg.length < 60)
    return home([`You're so welcome${first}! 😊 That's what I'm here for. Anything else in your training I can help with?`]);
  if (/\b(bye|goodbye|see you|gotta go|talk later|good ?night)\b/.test(m) && msg.length < 60)
    return home([`Take care${first}! 👋 Your course and I will be right here when you come back. Orientation is a great next stop.`], [MB.openCourse]);
  if (has("tell me a joke", "make me laugh", "any jokes"))
    return home(["One from my desk: Why did the homeowner bring a ladder to the bank? To check on their interest rates. 😄", "Alright — back to your training. What can I help with?"]);
  const nameMatch = msg.match(/^(?:hi|hey|hello)?[,.!]?\s*(?:my name is|call me|i'?m|i am|this is)\s+([A-Za-z][A-Za-z'-]{1,20})\b/i);
  const nameStop = ["ready","in","new","here","just","not","so","very","really","looking","trying","going","a","the","debra","larry","fine","good","great","ok","okay","happy","back","stuck","lost","confused"];
  if (nameMatch && !nameStop.includes(nameMatch[1].toLowerCase())) {
    const nm = nameMatch[1][0].toUpperCase() + nameMatch[1].slice(1);
    return { stage: "member_home", name: nm,
      replies: [`Nice to meet you, ${nm}! 😊 Welcome aboard. Shall we get your login set up, or open Orientation?`],
      buttons: MEMBER_BTNS };
  }

  if (has("member menu", "menu", "options", "what can you do", "help me", "i need help", "another question", "i have questions", "questions")) {
    return { stage: "member_home",
      replies: ["Of course — here's your member menu. Tap one, or just type your question:"],
      buttons: [...MEMBER_BTNS, MB.talkLarry] };
  }
  // Onboarding / access
  if (has("set my password", "set password", "set-password", "create password", "create my account", "username", "how do i log in", "how to log in", "login steps", "get into my course", "getting into", "just enrolled", "i enrolled", "i just bought", "i bought", "welcome email", "forgot my password", "forgot password", "password reset", "reset my password")) {
    return home(["Here's exactly how to get in:",
      "1️⃣ Check your inbox (and spam/promotions) for the welcome email from hello@mortgagefreemovement.com — it has your set-password link.",
      "2️⃣ No email yet, or the link expired? Open " + COURSE + ", enter the SAME email you used at checkout, and tap Forgot password. Open the newest email, choose a password, and tap Save password — opening the link alone does not save one. Do not create a second account.",
      "3️⃣ Once you're in, start Orientation with the Welcome tour before any setup lesson.",
      "Try that and tell me how it goes — if you're still locked out, tap below and I'll flag Larry personally."],
      [MB.openCourse, MB.module0, MB.stillLocked]);
  }
  if (has("open my course", "open course", "course link", "where is the course", "where's the course", "link to the course", "go to course")) {
    return home(["Your course lives here: " + COURSE + " — sign in with your checkout email and password, work Orientation + Modules 1–9 in order, and check off each module as you complete it."],
      [MB.openCourse, MB.module0]);
  }
  if (has("module 0", "orientation", "where do i start", "where to start", "first lesson", "lesson 1", "get started", "start training", "begin")) {
    return home(["Start with Orientation, Lesson 1 — the Welcome tour — before any setup lesson; it orients you first, and the system setup itself is free.",
      "Then work in order: Module 1 foundations, Module 2 positioning, Module 3 building your site and Launch Kit, and so on. One module at a time — check each off as you finish."],
      [MB.openCourse, MB.progress]);
  }
  if (has("agency", "done for you", "done-for-you", "dfy", "$67", "67", "build it for me", "build everything", "build for me", "not technical", "tech challenged")) {
    return home(["That's covered inside the training in Orientation — start there and it will walk you through your options.",
      "The training shows every setup step and the system setup itself is free."],
      [MB.openCourse, MB.module0, MB.tech]);
  }
  if (has("progress", "next step", "checklist", "certificate", "certification", "completed", "completion", "how far", "track", "document", "90 days", "guarantee claim")) {
    return home(["Your progress lives in the course: work Orientation + Modules 1–9 in order and check off each module/lesson as you complete it — that completion record is your proof of finishing.",
      "For the guarantee, keep documenting your activity as you go: complete all modules and the completion checklist, apply the training for 90 days with a documented activity log, and if you've earned no income from it, you may request your $100 back within 90 days of completing the course. Email hello@mortgagefreemovement.com with your documentation to claim.",
      "Next step right now: finish the module you're on, check it off, and move to the next. Want me to point you to a specific module?"],
      [MB.openCourse, MB.module0]);
  }
  const modMatch = m.match(/module\s*([0-9])\b/);
  if (modMatch && MODULES[modMatch[1]]) {
    return home([MODULES[modMatch[1]], "Open your course and pick it up right there — and ask me anything as you work through it."], [MB.openCourse]);
  }
  if (has("what's in the course", "whats in the course", "curriculum", "modules", "what will i learn", "course content", "lessons")) {
    return home(["Here's your map: Orientation · 1 foundations · 2 positioning · 3 build your site & Launch Kit · 4–5 lead generation · 6 capture & nurture · 7 conversations & handoff · 8 numbers & weekly rhythm · 9 completion & certification.",
      "Work them in order and check each off. Which module are you on?"], [MB.openCourse, MB.progress]);
  }
  if (has("tech help", "not working", "won't play", "wont play", "video", "blank page", "error", "broken", "glitch", "stuck", "confused", "don't understand", "dont understand")) {
    return home(["Let's troubleshoot together:",
      "1️⃣ Refresh the page and sign in again with your checkout email. 2️⃣ Try a private/incognito window or a different browser — that clears most cache issues. 3️⃣ For videos, check your connection and let it buffer; your watched percentage is tracked, and seeking past what you've watched won't count. 4️⃣ On a phone, rotate to landscape for lessons.",
      "Tell me exactly what you see — or if it's still not working, tap below and I'll flag Larry with the details."],
      [MB.stillBroken, MB.openCourse, MB.stillLocked]);
  }
  if (has("stripe", "github", "supabase", "brevo", "muse", "telegram", "domain", "dns", "setup", "set up", "accounts")) {
    return home(["That's Module 3 territory — it walks every account and page step by step, with the exact prompts to paste in: Muse, GitHub, Supabase, Brevo, your own Stripe, domain/DNS, checkout and upsell. The system setup itself is free.",
      "If a link inside a lesson looks missing, tell me which lesson and I'll flag Larry."],
      [MB.openCourse, MB.module0]);
  }
  if (has("earn", "make money", "paid", "commission", "$1,000", "1000", "income", "sales")) {
    return home(["Quick refresher from your training: front end, you keep 100% of add-on/upsell sale prices through your own checkout — daily sales are possible depending on setup speed, marketing timing, and effort. Back end, $1,000 per homeowner who enrolls through our partner, paid weekly.",
      "Possible isn't promised — no income is guaranteed, and results vary. Your modules show exactly how to set it up and document your activity. Which module are you working on?"],
      [MB.progress, MB.openCourse]);
  }
  if (has("guarantee", "refund")) {
    return home(["Your 90-day guarantee: complete all modules and the completion checklist, apply the training for 90 days with documented activity, and if you've earned no income from it, request your full $100 back within 90 days of completing the course — email hello@mortgagefreemovement.com with your completion record and activity log. Approved refunds go to your original payment method within 10 business days.",
      "Best move now: keep checking off modules and logging activity as you go, so your documentation is ready either way."],
      [MB.progress, MB.openCourse]);
  }
  if (has("resell", "rights", "sell the course", "sell the book")) {
    return home(["Your resell rights are spelled out in Lesson 0.8: you may resell The FLIP Method - eBook, The FLIP Method - Audiobook, and The FLIP Method - Companion Course as the upsell through your own Stripe — not the Remote MPS training course and keep 100% of front-end sale prices before fees/taxes, with the required disclaimers, no endorsement or income-guarantee claims, and no sublicensing or free giveaways. The final legal terms in the lesson govern.",
      "Want me to point you to the setup module next?"], [MB.openCourse]);
  }
  if (has("homeowner", "handoff", "hand off", "enroll a homeowner", "qualify")) {
    return home(["That's Module 7, your RYU partner back office in Trackdesk: Dashboard for alerts and pending setup, Offers for your exact tracking link, Reports for clicks/conversions/reconciliation, and Settings for billing, payment, alerts, and security. Marketplace and Integrations are unused, Tools is mostly unused, and Affiliates is only for sub-affiliates if enabled.",
      "You stay faceless — homeowners go through your link and the partner's specialists handle every conversation. Where are you in the training?"], [MB.openCourse, MB.progress]);
  }
  const yes = /^(yes|yeah|yep|sure|ok|okay|correct|👍)\b/.test(m);
  const no = /^(no|nope|not really)\b/.test(m);
  if (yes) return { stage: "member_home", replies: [`Perfect${first}! What next — open your course, Orientation, or another question?`], buttons: MEMBER_BTNS };
  if (no) return { stage: "member_home", replies: ["No worries — tell me what part isn't working or what you'd like explained differently, and I'll walk it through with you."], buttons: [...MEMBER_BTNS, MB.talkLarry] };
  if (msg.includes("?") && msg.length > 12) {
    if (stage === "member_unknown" || has("still need", "you didn't answer", "didnt answer", "answer my question")) {
      return { stage: "member_ask_email_optional",
        replies: ["I want you to get a straight answer on that one. Drop your email and I'll have Larry reply personally — or tap Skip and ask me about access, modules, or tech help right here."],
        buttons: [MB.skip, MB.menu] };
    }
    return { stage: "member_unknown",
      replies: ["Good question — I don't want to guess at that one. I can help right here with: getting logged in, Orientation and every module, your progress/next step, and tech troubleshooting. Tap one or rephrase it for me?",
        "If you'd rather Larry answer personally, tap Talk to Larry."],
      buttons: [...MEMBER_BTNS, MB.talkLarry] };
  }
  return { stage: "member_home",
    replies: [`Got it${first}. What would help most right now — getting logged in, your next module, or tech help?`],
    buttons: MEMBER_BTNS };
}

function greeting(reset: boolean, conv: any): Out {
  return { stage: "welcome", watched: reset ? null : (conv.watched ?? null),
    replies: ["Hey 👋 I'm Debra, with Mortgage Free Movement. Thanks for checking us out.",
      "Questions before you decide — or ready to get started?"],
    buttons: [B.questions, TOPIC_BTNS[0], TOPIC_BTNS[2], B.ready] };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: "Bad request." }, 400, origin); }
  if (clean(body.website)) return json({ ok: true, replies: ["Thanks!"], buttons: [] }, 200, origin); // honeypot
  const visitor = clean(body.visitor_id, 80);
  const message = clean(body.message, 2000);
  const action = clean(body.action, 20);
  const page = clean(body.page, 500);
  const modeIn = clean(body.mode, 20);
  const pageKind = /checkout-success/.test(page) ? "success" : /\/course(\/|$|\?)/.test(page) ? "course" : "";
  const member = modeIn === "member" || pageKind !== "";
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
    if (member) {
      out = memberGreeting(pageKind || "course", conv);
    } else {
      if (reset) { conv = { ...conv, stage: "welcome", watched: null, name: null, city: null, source_section: null };
        updates.name = null; updates.city = null; updates.source_section = null; updates.watched = null; }
      out = greeting(reset, conv);
    }
  } else {
    await client.from("chat_messages").insert({ conversation_id: conv.id, role: "visitor", body: message, ip_hash: ipHash });
    const { data: vpRows } = await client.from("video_progress")
      .select("video_id,percent,completed").eq("visitor_id", visitor);
    conv = { ...conv, _video_progress: vpRows ?? [] };
    if (member) {
      // Deterministic paths stay deterministic: email-capture stages,
      // payment/legal/complaint, explicit Larry, still-locked access.
      const stage0 = String(conv.stage || "");
      const hard = stage0.startsWith("member_ask_email") ||
        /chargeback|lawyer|attorney|complaint|payment failed|card declined|dispute|double charged|charged twice|talk to larry|speak to larry|talk to a human|real person|still locked out|paid but (i )?(can'?t|cannot|still can'?t|don'?t have|have no|no|never|didn'?t)|no access|access denied/i.test(message);
      let brain = null;
      if (!hard) {
        const { data: histRows } = await client.from("chat_messages")
          .select("role,body").eq("conversation_id", conv.id)
          .order("created_at", { ascending: false }).limit(13);
        const history = (histRows ?? []).reverse().slice(0, -1);
        // Member progress when the course page sends the member's session token.
        let progressSummary = "";
        const auth = req.headers.get("authorization") || "";
        const token = auth.replace(/^Bearer\s+/i, "");
        if (token && token.length > 40 && !token.startsWith("sb_")) {
          try {
            const { data: u } = await client.auth.getUser(token);
            const em = u?.user?.email;
            if (em) {
              const { data: prog } = await client.from("course_progress")
                .select("module_id").eq("email", em.toLowerCase());
              const done = (prog ?? []).map((r: any) => r.module_id).filter((x: string) => x.startsWith("lesson-"));
              progressSummary = done.length + " lessons marked complete";
            }
          } catch { /* context is optional */ }
        }
        brain = await askDebraBrain({ client, message, history,
          memberName: conv.name && conv.name !== "-" ? String(conv.name).split(" ")[0] : "",
          currentLesson: clean(body.current_lesson, 160), progressSummary,
          mode: pageKind === "success" ? "success" : "member" });
      }
      out = brain
        ? { stage: "member_home", replies: brain.replies, buttons: brain.buttons, escalate: brain.escalate }
        : flowMember(message, conv, pageKind || "course");
      (updates as any)._brain = brain ? brain.model : "fallback" + (lastBrainError ? ":" + lastBrainError : "");
    } else {
      // Sales/checkout: brain answers free-text questions; deterministic
      // stages (name/city/source/email capture), ready-to-buy, and
      // escalation intents stay on the proven rule flow.
      const stage0 = String(conv.stage || "");
      const hardSales = stage0.startsWith("ask_") ||
        /chargeback|lawyer|attorney|complaint|payment failed|card declined|dispute|double charged|charged twice|talk to larry|speak to larry|talk to a human|real person|locked out|already paid|already bought|already enrolled|paid but|no welcome email|password reset|forgot my password|i'?m ready|send checkout|checkout link|no questions,? i'?m ready|sign me up|enroll me/i.test(message);
      let brain = null;
      if (!hardSales) {
        const { data: histRows } = await client.from("chat_messages")
          .select("role,body").eq("conversation_id", conv.id)
          .order("created_at", { ascending: false }).limit(13);
        const history = (histRows ?? []).reverse().slice(0, -1);
        brain = await askDebraBrain({ client, message, history,
          memberName: conv.name && conv.name !== "-" ? String(conv.name).split(" ")[0] : "",
          mode: /checkout/.test(page) ? "checkout" : "sales" });
      }
      if (brain) {
        const btns = [...brain.buttons];
        if (!/checkout/.test(page) && !btns.some((b: any) => /checkout|ready/i.test(String(b.label || "") + String(b.url || ""))))
          btns.push(B.ready);
        out = { stage: "questions", replies: brain.replies, buttons: btns.slice(0, 4), escalate: brain.escalate };
        (updates as any)._brain = brain.model;
      } else {
        out = flow(message, conv);
        (updates as any)._brain = hardSales ? "deterministic" : "fallback" + (lastBrainError ? ":" + lastBrainError : "");
      }
    }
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
  const _bm = (updates as any)._brain; delete (updates as any)._brain;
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
    const tags = member ? ["mfm-chat", "mfm-member"] : ["mfm-chat", "remote-mps-prospect"];
    const { data: existing } = await client.from("leads").select("*").eq("email", finalEmail).maybeSingle();
    const rec = { email: finalEmail, first_name: (updates.name as string) || conv.name || existing?.first_name || null,
      source: existing?.source || "chat", page: page || SITE, tags: Array.from(new Set([...(existing?.tags ?? []), ...tags])),
      consent: existing?.consent || false, ip_hash: ipHash, updated_at: new Date().toISOString() };
    if (existing) await client.from("leads").update(rec).eq("id", existing.id);
    else await client.from("leads").insert(rec);
    const { data: cfgRows } = await client.from("app_config").select("value").eq("key", "BREVO_API_KEY").maybeSingle();
    await addBrevoContact(finalEmail, rec.first_name || "", "", tags, 6, (cfgRows?.value || "").trim() || undefined);
  }
  const brainMode = _bm;
  return json({ ok: true, replies: out.replies, reply: out.replies.join("\n\n"), buttons: out.buttons, brain: brainMode,
    stage: out.stage, escalated: !!out.escalate, conversation_id: conv.id }, 200, origin);
});
