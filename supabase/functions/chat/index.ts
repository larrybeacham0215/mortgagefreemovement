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

// ---- Debra Q&A bank: 50 prospect question groups + variations ----
// Generated from the reviewed 50-question list; order = most specific first.
type QA = { id: number; patterns: RegExp[]; replies: string[]; noFollow?: boolean };
const QA_BANK: QA[] = [
 {
  id: 5,
  patterns: [/\btoday\b/i, /same[- ]day/i, /right away/i, /\bimmediately\b/i, /how soon can i earn/i, /first (sale|dollar)/i, /make money fast/i],
  replies: [
   "It is possible to make money the same day — depending on how fast you get set up, what time of day you start your marketing, and a few other details you'll learn in the training.",
   "It's really up to you, your effort, and how well you follow the instructions in your training. Isn't that exciting? 😊",
   "Just so I'm straight with you: possible isn't promised — no income or timeline is guaranteed, and results vary. Some people may earn little or nothing."
  ],
  noFollow: false
 },
 {
  id: 8,
  patterns: [/\$?1,?000/i, /back[- ]end (pay|money|commission)/i, /per homeowner/i],
  replies: [
   "When a homeowner you connected actually enrolls through our back-end partner, you earn $1,000 for that enrollment, paid weekly.",
   "Your role is educator/connector: start the conversation, qualify interest, and hand off with consent. Enrollment isn't guaranteed, so that $1,000 is earned per enrolled homeowner — not per lead."
  ],
  noFollow: false
 },
 {
  id: 9,
  patterns: [/keep(ing)? 100/i, /100\s?%/i, /revenue split/i, /what cut/i, /your cut/i, /keep everything/i],
  replies: [
   "On front-end add-on and upsell sales through your own checkout, you keep 100% of the sale price — before Stripe processing fees and your taxes. We don't take a cut of those sales.",
   "You have resell rights to the book, add-on, and course connected to your own Stripe, exactly as the Launch Kit lays out."
  ],
  noFollow: false
 },
 {
  id: 41,
  patterns: [/dfy (price|cost|timeline)/i, /done[- ]for[- ]you (price|cost)/i, /how much is done/i, /site be ready/i, /setup cost/i],
  replies: [
   "The DFY price and timeline are laid out in Module 0 Lesson 1, and Larry confirms the details with you there before anything is charged — I don't want to quote you a number that isn't final.",
   "You'd enroll in the $100 training first, watch Lesson 1, and then decide. No obligation to take DFY."
  ],
  noFollow: false
 },
 {
  id: 40,
  patterns: [/done[- ]for[- ]you/i, /\bdfy\b/i, /build it for me/i, /agency setup/i, /what do you build/i],
  replies: [
   "Done-For-You is Larry's agency option in Module 0 Lesson 1: your book site, checkout, upsell, email, and chat flow built and connected to your own Stripe — you own every account.",
   "It's for the folks who'd rather skip the technical setup. You enroll first, then decide in Lesson 1 with full details in front of you."
  ],
  noFollow: false
 },
 {
  id: 15,
  patterns: [/refund (policy|if|when)/i, /what if i make nothing/i, /claim.*refund/i, /change my mind/i],
  replies: [
   "If you complete the training, apply it 90 days with documented activity, and earn no income from it, yes — request the full $100 back within 12 months of completing, by emailing hello@mortgagefreemovement.com with your completion record and activity log.",
   "It isn't a no-questions change-of-mind refund; it's protection for people who genuinely do the work. Approved refunds go back to your original payment method within 10 business days."
  ],
  noFollow: false
 },
 {
  id: 14,
  patterns: [/\bguarantee\b/i, /money[- ]back/i, /am i protected/i],
  replies: [
   "Complete all modules and the completion checklist, actively apply the training for 90 days with documented activity, and if you've earned no income from applying it, you can request a full refund of your $100 within 12 months of completing the course.",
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
   "No hidden training fees and no required upsell to access what you bought. Like any small business, you may choose optional tools as you grow — your own domain, for example — and the training shows what's needed vs. optional before you spend.",
   "The optional Done-For-You setup is exactly that: optional, priced in Module 0 Lesson 1, and Larry confirms the details there."
  ],
  noFollow: false
 },
 {
  id: 12,
  patterns: [/monthly/i, /subscription/i, /\brenew/i, /membership fee/i, /annual fee/i, /every month/i],
  replies: [
   "No subscription, no monthly fee, no renewal on the training. $100 one-time, and the course is yours to work through."
  ],
  noFollow: false
 },
 {
  id: 13,
  patterns: [/why (charge|isn'?t it free|not free|so cheap|sell)/i, /what'?s the catch/i, /why \$?100/i],
  replies: [
   "Two reasons: training, support, and the Launch Kit cost real time to build and deliver — and people who invest something tend to actually do the work.",
   "$100 keeps it reachable while still being a real commitment, and the conditional guarantee means you're protected while you prove it to yourself."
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
   "Right after checkout you land on a congratulations page with your login steps, and a welcome email arrives with set-password access to the course. You can start Module 0 immediately.",
   "I'll be with you every step of the way — and once you get to that congratulations page, I'll be right there to assist if you have any issues. 😊"
  ],
  noFollow: false
 },
 {
  id: 42,
  patterns: [/resell/i, /what can i sell/i, /own the products/i],
  replies: [
   "You get resell rights to the book, the add-on, and the course, connected to your own Stripe — you keep 100% of add-on/upsell sale prices before fees/taxes.",
   "The Launch Kit covers the terms: approved positioning, required disclaimers, no income guarantees in your marketing, and no giving the products away free."
  ],
  noFollow: false
 },
 {
  id: 43,
  patterns: [/\bstripe\b/i, /get paid front/i],
  replies: [
   "Stripe is the payment processor that lets your book site take cards. Your own Stripe means front-end sales pay YOU directly — that's how daily sales and keeping 100% of add-on/upsell sale prices works.",
   "The training walks you through opening and connecting it step by step; Done-For-You can handle the connection if you prefer."
  ],
  noFollow: false
 },
 {
  id: 25,
  patterns: [/\bmuse\b/i],
  replies: [
   "Muse is the AI assistant the training teaches you to build your book site and setup with — think of it as your on-call builder, the same way Larry built his.",
   "The course walks you through setting up your account step by step, including joining the group for your tokens. Plan details are covered in that lesson so you see exactly what's needed before you commit to anything."
  ],
  noFollow: false
 },
 {
  id: 29,
  patterns: [/\bmlm\b/i, /pyramid/i, /\brecruit/i, /\bdownline\b/i, /network marketing/i],
  replies: [
   "No — there's no downline and your income isn't built on recruiting. You earn from your own front-end sales (keep 100% of add-on/upsell sale prices before fees/taxes) and $1,000 per homeowner who enrolls through the back-end partner, paid weekly.",
   "If you later share the training, that's your choice under the resell terms — not a recruiting structure."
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
  id: 2,
  patterns: [/who (is|are) (larry|you|debra)/i, /who runs/i, /who is the owner/i, /\bbeacham\b/i],
  replies: [
   "I'm Debra, Larry's assistant here at Mortgage Free Movement. Larry Beacham is the owner — it's operated by Beacham Enterprises in Odessa, Florida, and Larry wrote The FLIP Method book and built this training.",
   "Want Larry to answer anything personally? Tap Talk to Larry and leave your email, and I'll flag it for him."
  ],
  noFollow: false
 },
 {
  id: 10,
  patterns: [/how much (is it|does it cost|do i pay)/i, /what('s| is) the (price|cost)/i, /\bcost\b/i, /\bprice\b/i, /\$100/i, /what do i pay/i],
  replies: [
   "Remote MPA Certification Training + Launch Kit is $100, one-time. That's the training price to get started.",
   "Checkout is through Stripe, so your card details go to Stripe — never to us or this chat."
  ],
  noFollow: false
 },
 {
  id: 1,
  patterns: [/\bscam\b/i, /\blegit(imate)?\b/i, /is (this|it) real\b/i, /real (company|business|training)/i, /\btrust(worthy)?\b/i],
  replies: [
   "No — and I'm glad you asked straight out. 😊 This is Mortgage Free Movement, run by Larry Beacham through Beacham Enterprises here in Odessa, Florida. What you're buying is real training: the Remote MPA Certification Training + Launch Kit for $100 one-time, with a written guarantee — complete the training, put it to work for 90 days with documented effort, and if you haven't earned income from it, you can request a full refund within 12 months. What I won't do is promise you'll make money, because nobody honest can. Your results depend on your effort and how well you follow the training. That's exactly why the guarantee is there — so you're not taking Larry's word for it, you're protected while you prove it to yourself. Sound fair?"
  ],
  noFollow: true
 },
 {
  id: 3,
  patterns: [/\breviews?\b/i, /\btestimonials?\b/i, /success stor/i, /show me (proof|results)/i, /anyone (actually )?(made|making) money/i, /\bproof\b/i],
  replies: [
   "Fair question. I won't point you to cherry-picked income screenshots — those don't prove what YOU would do, and results vary with effort. Some people may earn little or nothing.",
   "What protects you is the written guarantee: complete the training, apply it 90 days with documented activity, and if you've earned no income from it, request your $100 back within 12 months of completing. Judge it by doing it, protected."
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
   "The structure is: front-end daily book/add-on/upsell sales through your own checkout (keep 100% of add-on/upsell sale prices before fees/taxes), plus $1,000 per homeowner who enrolls through our back-end partner, paid weekly. What you do with that structure is up to you."
  ],
  noFollow: false
 },
 {
  id: 6,
  patterns: [/how long (until|before).*(result|earn|paid|money)/i, /first (check|paycheck|payment)/i, /\btimeline\b/i, /how quickly does this pay/i, /how long does it take/i],
  replies: [
   "There's no guaranteed timeline — setup speed, daily activity, and follow-through decide it. The front end can produce daily sales once your site and marketing are live; the back end pays weekly per enrolled homeowner.",
   "That's why the guarantee window is built around 90 days of documented application: enough time to actually work it."
  ],
  noFollow: false
 },
 {
  id: 7,
  patterns: [/paid daily/i, /pay(s|ing)? (me )?daily/i, /daily (pay|sales|income)/i, /who pays me/i, /front[- ]end money/i],
  replies: [
   "Front-end sales happen through YOUR OWN checkout — your book site, your Stripe — so daily sales land in your account on Stripe's payout schedule, not ours. You keep 100% of add-on/upsell sale prices before processing fees and taxes.",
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
  patterns: [/\bremote\b/i, /work from home/i, /outside the (us|usa|united states)/i, /my state/i, /be local/i, /where can i do/i],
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
   "You set the pace. Many people start part-time around a job — what matters is consistent daily activity: learning, posting, and starting conversations.",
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
   "Yes — the modules spell out every step in plain language, and about 20–30% of people still prefer not to do setup themselves. For them, Module 0 Lesson 1 offers our Done-For-You agency setup.",
   "Either way you own your accounts; DFY just means Larry's agency builds it with you."
  ],
  noFollow: false
 },
 {
  id: 24,
  patterns: [/\bequipment\b/i, /need a laptop/i, /from my phone/i, /\binternet\b/i, /what tools/i],
  replies: [
   "A phone or laptop and internet access. That's the starting kit — the course walks you through every account and page, and Done-For-You exists if you'd rather we build the technical side."
  ],
  noFollow: false
 },
 {
  id: 26,
  patterns: [/what exactly (will|do) i/i, /actual work/i, /day in the life/i, /daily tasks/i, /walk me through the job/i],
  replies: [
   "Daily, it's three things: (1) marketing activity that starts conversations with homeowners, (2) sharing the book/education front end through your own site, and (3) connecting qualified, interested homeowners into the back-end process with their consent.",
   "The Launch Kit gives you the checklists, words, and setup so you're following a system, not improvising."
  ],
  noFollow: false
 },
 {
  id: 28,
  patterns: [/cold call/i, /knock on doors/i, /face to face/i, /telemarketing/i, /talk to homeowners/i, /phone sales/i],
  replies: [
   "No door-knocking and no cold-call script mill. You market online, people raise their hand, and you have real conversations — chat, message, or call — with homeowners who showed interest.",
   "You do talk with people; that's the human part. The training gives you the words so you're educating, not pressuring."
  ],
  noFollow: false
 },
 {
  id: 35,
  patterns: [/why would homeowners/i, /who is this for/i, /real demand/i, /who'?s the customer/i, /care about payoff/i],
  replies: [
   "Because most homeowners have never seen, in plain numbers, how much interest they'll pay over 30 years — the book shows them and offers a payoff approach. Curiosity plus a $4.99 price point makes it an easy first step.",
   "Demand still has to be earned with your marketing activity; no sales volume is guaranteed."
  ],
  noFollow: false
 },
 {
  id: 27,
  patterns: [/flip method/i, /what'?s in the book/i, /\bbook\b/i, /\baudiobook\b/i, /\bebook\b/i, /homeowners get/i],
  replies: [
   "The FLIP Method is Larry's book helping homeowners see what their mortgage interest is really costing them and how a payoff approach can work. On Larry's site it's $4.99, with a $12 audiobook add-on and a $37 companion course upsell.",
   "Your training teaches you to build your own version with resell rights on your own Stripe — that's your daily-sales front end. Sales depend on your activity and aren't guaranteed."
  ],
  noFollow: false
 },
 {
  id: 30,
  patterns: [/\bsupport\b/i, /\bcoaching\b/i, /\bmentor/i, /on my own/i, /\bcommunity\b/i, /who helps/i],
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
  patterns: [/watch the videos/i, /skip the videos/i, /how long are (the )?videos/i, /where are step/i, /video length/i, /why watch/i],
  replies: [
   "Step One and Step Two are right here on this page — tap Watch Step One, then Watch Step Two — and yes, please watch both in full before enrolling. They reveal the full picture so your decision is informed, and Larry asks everyone to confirm they've watched before checkout. Direct links if you need them: Step One https://myanlehtftniumeemlhr.supabase.co/storage/v1/object/public/mfm-videos/step-one-v6-7f3a9c.mp4 and Step Two https://myanlehtftniumeemlhr.supabase.co/storage/v1/object/public/mfm-videos/step-two-v6-7f3a9c.mp4",
   "Questions while you watch? I'm right here."
  ],
  noFollow: false
 },
 {
  id: 44,
  patterns: [/where do i get (leads|customers)/i, /find homeowners/i, /\bcraigslist\b/i, /lead generation/i, /customers come from/i],
  replies: [
   "The training teaches lead generation step by step — including the same channels that likely brought you here, like Craigslist sections, social posts, and your book site as the front door.",
   "You're learning to start conversations daily, not buying mystery lead lists. Results depend on your activity."
  ],
  noFollow: false
 },
 {
  id: 45,
  patterns: [/spend.*ads/i, /advertising budget/i, /free marketing/i, /ad (costs|spend)/i, /no ad spend/i],
  replies: [
   "You can start with free/organic activity — posts, listings, conversations — and the training shows those first. Paid ads are optional later, at a budget you choose; nobody requires ad spend to begin.",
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
  id: 0,
  patterns: [/how does it work/i, /how it works/i, /what is this/i, /\bexplain\b/i],
  replies: [
   "Here's the short version: you learn to help everyday homeowners understand what their mortgage is really costing them — and earn two ways doing it.",
   "Front-end daily book/add-on/upsell sales through your own checkout (keep 100% of add-on/upsell sale prices before fees/taxes), plus $1,000 per homeowner who enrolls through our back-end partner, paid weekly. The training walks you through positioning, conversations, setup, and handoff step by step."
  ],
  noFollow: false
 },
 {
  id: 0,
  patterns: [/what do i get/i, /what'?s included/i, /course include/i, /\bmodules\b/i, /training include/i],
  replies: [
   "You get Remote MPA Certification Training + Launch Kit: Modules 0–9, step-by-step setup of your own book site/checkout with resell rights to the book, add-on and course on your own Stripe, conversation guides, checklists, and community support.",
   "One-time $100, with the conditional guarantee I can walk you through."
  ],
  noFollow: false
 },
 {
  id: 0,
  patterns: [/\bhomeowners?\b.*(pay|interest|mortgage)/i, /pay ?off.*mortgage/i, /\bheloc\b/i],
  replies: [
   "For homeowners, the approach helps families see their true interest cost and build a payoff plan using cash flow more efficiently — education, not lending, and no payoff timeline is guaranteed.",
   "You learn to start those conversations and connect qualified homeowners into the back-end process ($1,000 per enrolled homeowner, paid weekly)."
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
  return /\bscam\b|\blegit(imate)?\b|is (this|it) real|real (company|business|training)|\btrust(worthy)?\b/.test(m);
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
    if (/(how does it work|what is this|explain|experience|time|hours|schedule|done for you|included|modules)/.test(question))
      return pick(["Make sense so far?", "Does that help?", "Sound doable?", "What else would you like to know?",
        "Want me to go deeper on any of that?"], question);
    return pick(["Does that help?", "Sound good?", "Make sense?", "What else can I answer for you?",
      "Anything else you're curious about?", "Helpful? What else is on your mind?"], question);
  };
  const afterAnswer = (replies: string[], question = ""): Out => ({
    stage: "questions", replies: [...replies, followUp(question)],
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
      "After checkout you'll land on a congratulations page with your login steps, and a welcome email with set-password access. I'll be with you every step of the way — and once you get to that congratulations page, I'll be right there to assist if you have any issues. 😊"],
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
  if (has("chargeback", "lawyer", "attorney", "complaint", "payment failed", "card declined", "declined", "dispute", "sue", "charged me", "refund my", "i want a refund", "cancel my enrollment")) {
    return { stage: "ask_email", escalate: "payment/complaint/legal: " + msg.slice(0, 200),
      replies: ["I'm flagging this for Larry personally — he reviews flagged chats himself. What's the best email for him to reach you?",
        "You can also email hello@mortgagefreemovement.com anytime."],
      buttons: [B.skip] };
  }
  if (has("can't get in", "cant get in", "can't log in", "cant log in", "locked out", "already paid", "already bought", "already enrolled", "paid but", "no welcome email", "didn't get the email", "didnt get the email", "password reset", "forgot my password")) {
    return { stage: "ask_email", escalate: "access/login help: " + msg.slice(0, 200),
      replies: ["Let's get you in: (1) check inbox/spam for the welcome email from hello@mortgagefreemovement.com with your set-password link; (2) or open https://join.mortgagefreemovement.com/course/ and sign in / create your account with the same email you used at checkout.",
        "I'm also flagging Larry — drop your checkout email here so he can verify your access personally."],
      buttons: [B.skip] };
  }
  if (has("talk to larry", "speak to larry", "talk to a human", "real person", "call me", "larry to answer", "want larry")) {
    return { stage: "ask_email", escalate: "asked for Larry: " + msg.slice(0, 200),
      replies: ["You got it — I'll flag this for Larry personally. What's the best email for him to reply to?"], buttons: [B.skip] };
  }

  // Email capture context
  if (stage === "ask_email") {
    if (/@/.test(msg)) return { stage: "questions",
      replies: ["Got it — Larry will follow up at that email. While you wait, anything I can answer right here?"],
      buttons: [B.another, ...(watched ? [B.ready] : [B.watchedYes, B.notYet])] };
    if (has("skip", "no thanks", "never mind")) return menu("No problem. What else can I answer for you?");
    return { stage: "ask_email", replies: ["Just drop your email here (like name@example.com) and Larry will reply personally — or tap Skip."],
      buttons: [B.skip] };
  }

  // Optional-email escalation: only escalates when visitor insists/provides email.
  if (stage === "ask_email_optional") {
    if (/@/.test(msg)) return { stage: "questions", escalate: "visitor insisted on Larry follow-up: " + msg.slice(0, 200),
      replies: ["Got it — I've flagged that for Larry and he'll follow up at that email. Anything else I can answer right here meanwhile?"],
      buttons: [B.another, ...(watched ? [B.ready] : [B.watchedYes, B.notYet])] };
    if (has("skip", "no thanks", "never mind")) return menu("No problem at all. What else can I answer for you?");
    // fall through to topic handling below if they asked something new
  }

  // Questions menu — from anywhere, never loops back to watched if answered.
  if (has("i have questions", "another question", "have a question", "ask a question") || m === "questions") {
    return menu(stage === "questions" ? pick(["Sure — what else would you like to know?","Of course — fire away, or tap a topic:","Absolutely. What's next on your mind?"]) : undefined);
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
  const saysNotYet = has("not yet", "haven't watched", "havent watched", "didn't watch", "didnt watch", "haven't seen", "not watched", "show me the videos", "where are the videos");
  if (saysWatched) return watchedYesOut();
  if (saysNotYet) return notYetOut();

  // Topic questions anywhere (typed free text or topic buttons) — but never
  // hijack a capture answer (e.g. source "Facebook" contains "book").
  const capturing = ["ask_name","ask_city","ask_source","ask_source_other"].includes(stage);
  const topic = capturing ? null : topicAnswer(m);
  if (topic && topic.noFollow) return { stage: "questions", replies: topic.replies,
    buttons: [B.another, ...(watched ? [B.ready] : [B.watchedYes, B.notYet, B.ready])] };
  if (topic) return afterAnswer(topic.replies, m);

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
    return { stage: "questions", replies: [pick(["Glad that helps! Another question, or are you ready for the checkout link?","Perfect. Want to ask anything else, or shall I drop the checkout link?","Love it. Anything else first, or ready to get your training kit?"])],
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
    return { stage, replies: [pick(["You're so welcome! 😊 Another question, or ready for your checkout link?","Anytime! What else can I do for you — or are you ready to get started?","Of course! Want to keep chatting, or shall I send the checkout link?"])],
      buttons: [B.another, ...(watched ? [B.ready] : [B.watchedYes, B.notYet])] };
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
      replies: ["Good question — I don't want to guess at that one. Here's what I can answer right here: how it works, how you earn, cost, guarantee, experience, time, and Done-For-You. Tap a topic or rephrase it for me?",
        "If you'd rather Larry answer personally, tap Talk to Larry."],
      buttons: [...TOPIC_BTNS, ...(watched ? [B.ready] : [B.watchedYes, B.notYet])] };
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
