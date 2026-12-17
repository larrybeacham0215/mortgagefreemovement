// Gated course content for Remote MPS Certification Training + Launch Kit.
// Model taught: Larry's book site (the root mortgagefreemovement.com model) is
// what MPSs learn to build for themselves using Muse/Ace, step by step.
// Larry grants MPSs resell rights to The FLIP Method book, the add-on(s), and
// this course, sold through the MPS's OWN Stripe account, keeping 100% of
// front-end sale prices before processor fees, refunds, and taxes (terms
// summary in Lesson 0.8; final legal terms govern). Orientation Lesson 2 (0.1) is the
// optional 'Done For You' agency setup offer ($67 one-time; checkout in Lesson 0.1 — set by
// Larry]) for non-technical MPSs. Back end unchanged: $1,000 per homeowner
// enrolled through Replace Your University, paid weekly by RYU. All earnings
// are conditional; nothing here guarantees sales, income, or payoff results.
import { clean, cors, db, json } from "../_shared/http.ts";

const MODULES = [
 {
  "id": "module-0",
  "title": "Orientation — You Are Opening a Business",
  "lessons": [
   {
    "id": "lesson-orientation-welcome",
    "title": "Welcome — your tour of the training",
    "point": "Welcome in — I'm Debra, your guide through every lesson. This tour shows you what you are building (a faceless business: position The FLIP Method book as the bait, earn daily on the front end, $1,000 per homeowner who enrolls with our preferred partner on the back end), how the classroom works (modules and lessons on the left, video and notes on the right, mark each lesson complete and watch your progress bar move, checklist at the end of every module), and what is coming: Orientation (your build decision, how you get paid, your first 7 days, the guarantee, tools, resell rights), Module 1 Foundations, Module 2 Positioning, Module 3 Build Your Book Site, Modules 4–5 Lead Generation, Module 6 Capture and Nurture, Module 7 Conversations and Handoff, Module 8 Your Operating System, and Module 9 Graduation and Certification. Start today: finish Orientation, make your build decision, start your dated activity log, and block your calendar. You are never alone — Larry and Debra are with you every step."
   },
   {
    "id": "lesson-orientation-agency",
    "title": "Done For You agency setup — optional ($67)",
    "point": "Agency setup is NOT required. The training videos walk the entire build step by step, and Module 3 gives you the exact prompts, so you can build it yourself and learn the skill. This optional Done For You offer is for MPSs who are scared of the tech, are non-technical, or would rather leverage their time selling than configuring accounts, DNS, and webhooks. For a one-time $67, Larry's agency builds your book-site funnel for you on your own accounts: a duplicate of Larry’s standard setup edited with your details — no custom redesign, copy, pricing, or features: sales/book page, checkout and upsell wired to your own Stripe (book $4.99, audiobook add-on $12, companion-course upsell $37), personalized book QR code and checkout/access/course next steps carrying your RYU appointment link, email and delivery setup in Brevo, leads/orders in Supabase, Debra live chat, privacy/terms pages, and publishing on your domain or a free GitHub Pages address. Everything is tested end to end before handover \u2014 test purchase, delivery emails, lead capture, chat, and a test refund \u2014 so your site goes live working, with no issues left for you to debug. You own every account and keep 100% of your front-end sales before processor fees, refunds, and taxes; access is by invite/collaborator only and you never send passwords. Stripe identity, bank, and tax verification can only be completed by you. What it does not include: your daily activity, content, ads or ad spend, lead generation, ongoing edits after handover unless separately agreed in writing, third-party fees (domain, email, Stripe/processor fees, taxes), or any guarantee of sales, income, enrollments, or payoff results. HOW IT WORKS: use the checkout button below this video to purchase first. Right after payment you land on a thank-you page requesting your full details \u2014 complete that short intake form (business/legal/support details, domain choice, RYU appointment link, and account invite status — never logins or passwords) and your order enters our queue. Larry is notified on payment and again when your intake arrives. Your timeline is confirmed once your intake and account access are complete, and nothing goes live and no DNS changes without your approval. If you would rather build it yourself, skip this lesson and go to Module 3 \u2014 either path leads to the same business. Pick the one you will actually finish, and do not stall in between."
   },
   {
    "title": "0.2 Mindset: welcome to the mindset of freedom",
    "point": "This lesson is coaching, not mechanics: get mentally ready for success before the tactics. Two people can get the same training and tools — the one who builds a business is rarely more talented; they follow through. Name what is coming: fear (what if it does not work for me), doubt (who am I to do this), overwhelm, impatience, and comparison. None of it means you are on the wrong path; it means you are on a real one. Courage is not the absence of fear — it is action with the fear still in the room. Calm mind. Clear next step. Repeat. Do not let this be one more thing that never gets set up or finished because you got scared or lazy: scared is a feeling, lazy is a choice. Real entrepreneurs who want their freedom feel the same stuff, push it aside, and keep their word to themselves first. Your four anchors for hard days: remember your why (write it down), shrink the step until it is doable, no zero days, and ask for help before you stall — Larry and Debra are here. An employee waits to feel ready; an owner moves, then learns. Commit out loud: I will finish what I start. I will do the next step today. I will not quit on a feeling. Then write your why and weekly hours, block your calendar, and go to the next lesson."
   },
   {
    "id": "lesson-orientation-ryu",
    "title": "Meet Replace Your University — your preferred partner",
    "point": "Replace Your University (also known publicly as Replace Your Mortgage) is the preferred partner behind your back end. It was founded by Michael Lush, who spent 17 years in the mortgage industry, tried to prove this cash-flow strategy wrong, then used it on his own mortgage before teaching it. The company reports 10,000+ homeowners served and an A+ BBB rating; Larry, their Senior Director of Partner Development, counts 2,000+ homeowners helped this year alone and nearly 15 years in business. What they do: a personalized cash-flow strategy — not extra payments — helping qualified homeowners use money they already earn more efficiently, with education, community, and a researched bank list (fewer than 100 of thousands interviewed meet their standards). YOUR ACCOUNT: you will set up your own Replace Your University partner account; your unique partner link is connected into your system and inside your book, so every homeowner who takes the next step tracks back to you for back-end sales. THE TOUR: (1) the homeowner completes a form from your book; (2) if qualified, they book a discovery specialist who deep-dives their situation and gives a projected payoff timeline and interest savings; (3) an enrollment specialist explains the full RYU program, answers questions, and takes payment. Once payment is made and the homeowner onboards, you earn $1,000 commission per homeowner, paid weekly — not per lead, book sale, or appointment, and never guaranteed. TAKE THE JOURNEY YOURSELF: if you are a homeowner, go through the process so you understand it from the inside; if you qualify, you could potentially be positioned to pay off your mortgage in as little as 7 years (results depend on your situation). Use the button below this video to take that step through Larry's link."
   },
   {
    "title": "0.3 How the pieces fit — and the site you are copying",
    "point": "Larry's front end brings people in, this course trains you, and you then build your own version of Larry's book site — the root mortgagefreemovement.com model — using Muse/Ace (Module 3), or Larry's agency builds it for you (Orientation Lesson 2). The FLIP Method book opens homeowner conversations and produces your daily front-end sales under your resell rights (Lesson 0.8), the course itself is also yours to resell through your own Stripe, and qualified homeowners are handed into the Replace Your University process for the back end."
   },
   {
    "title": "0.4 How you get paid — front end and back end",
    "point": "Front end (daily sales): under Larry's resell-rights grant (Lesson 0.8), sell the book ($4.99), add-ons/upsells — audio add-on $12, other add-ons/upsells at prices you set — and this course at [COURSE RESELL PRICE — to be set/confirmed by Larry], all through your own Stripe checkout (Module 3). You keep 100% of the sale price, before Stripe/processor fees, refunds/chargebacks, taxes, and your tool/ad costs. Back end: $1,000 for each homeowner who enrolls through Replace Your University, paid weekly by RYU. The $1,000 is not paid for a lead, a book buyer, a course buyer, a booked call, or a handoff that does not enroll. Both sides are conditional on your activity, buyer/homeowner decisions, RYU acceptance/enrollment, and RYU's written terms; complete any RYU payout/tax onboarding exactly as RYU directs and confirm payout details in writing. Nothing in this course guarantees sales, income, enrollments, or payoff results."
   },
   {
    "title": "0.5 Your first 7 days, hour by hour",
    "point": "Day 1: watch Orientation Lesson 2 and choose Done For You or DIY; if DFY, complete the $67 agency-setup checkout below that video and the intake form, then create the accounts the agency needs access to. Days 1–7 otherwise: your homeowner message is clear, your basic profiles and contact paths are ready, CRM and email list are created, accounts are created (Lesson 0.7), and you know exactly where you will position the book for motivated homeowners, then your front-end funnel build starts in Module 3 — or, on DFY, you supply accounts/domain/Stripe/business info and approve drafts while you work Modules 1, 2, 4, and 5."
   },
   {
    "title": "0.6 The guarantee, in plain terms — and what it is not",
    "point": "Guarantee conditions: complete all modules and the completion checklist, then actively apply the training for 90 days with documented activity. If you have earned no income from applying it, you may request a full refund of your $100 enrollment within 90 days of completing the course, by emailing hello@mortgagefreemovement.com or using live chat on this site with your documentation; approved refunds go back to your original payment method within 10 business days. It is a conditional refund of the enrollment fee — it is not a guarantee of income, earnings, sales, enrollments, or any mortgage payoff timeline, and the Done For You fee, if you chose it, is governed by its own written terms [DFY REFUND TERMS — to be set by Larry]. The current terms page controls if wording ever differs, so keep your activity log from day one."
   },
   {
    "title": "0.7 Tools and account setup",
    "point": "Phone, social profiles, a simple CRM/pipeline, and Brevo (or your email tool) ready before Module 2. Then create — in your own name and email, with two-factor authentication on — every account Module 3 needs: Muse (your Ace builder), GitHub, Supabase, Brevo, Stripe (activate it fully: identity, bank, and tax details only you can complete), your domain registrar, and your text-number provider. On the Done For You path you still create and own these accounts and invite the agency in; never share passwords with anyone, including the agency. Log every account, plan, and renewal date in your asset tracker; keep secret keys out of chat, email, and code repositories. SET UP MUSE (DO THIS FIRST): (1) Sign up for Muse using Larry's affiliate link: [MUSE AFFILIATE LINK / ID — to be provided by Larry]. AFFILIATE DISCLOSURE: that is Larry's affiliate link — if you sign up through it, Larry may earn a commission or credit at no extra cost to you; you may also sign up directly without the link, and the training works either way. (2) Create your account with the same business email you use for GitHub/Supabase/Brevo/Stripe, verify your email, turn on two-factor authentication if offered, and choose the plan Larry specifies [MUSE PLAN — to be confirmed by Larry]. (3) Name your assistant and start your first project/chat for the book-site build; confirm you can send a message and get a reply before moving on. (4) Connect/pair your computer and accounts only as each lesson directs, approving each permission yourself — never share passwords or secret keys in chat. JOIN THE TELEGRAM GROUP TO GET YOUR TOKENS: (5) Install Telegram, create your account, then join Larry's group here: [TELEGRAM GROUP LINK — to be provided by Larry]. (6) Follow the pinned instructions in the group to request/receive your tokens [TOKEN TYPE/AMOUNT AND CLAIM STEPS — to be confirmed by Larry]; use only the official link from this lesson — never pay anyone in DMs claiming to sell tokens, never share your password, recovery codes, or wallet seed phrase with anyone, including admins. (7) Confirm your tokens arrived per the pinned instructions and log the date/amount in your asset tracker; if they have not arrived within [TIMEFRAME — to be confirmed by Larry], ask in the group or email hello@mortgagefreemovement.com. Tokens, if any, are a training/setup benefit only — they are not income, not a guarantee of earnings, and their value/availability can change or end under the provider's terms."
   },
   {
    "title": "0.8 Resell rights terms — summary (final legal terms govern)",
    "point": "TERMS SUMMARY — read this before you list anything for sale. This lesson summarizes the resell-rights terms in plain language; it is not the legal agreement. The final written legal terms Larry issues govern, and if this summary and those terms ever differ, the legal terms control. (1) WHAT YOU MAY RESELL: Larry grants you, as an enrolled MPS in good standing, the right to resell The FLIP Method book, the authorized add-on(s) (for example the audio add-on), and this course, using the sales model taught here — your own version of the root mortgagefreemovement.com book site, built by you with Muse/Ace or for you under Done For You. (2) YOUR STRIPE, YOUR 100%: all resales run through your OWN Stripe account (and your own GitHub, Supabase, Brevo, domain, and text number). You keep 100% of front-end sale prices — book, add-ons/upsells, and course — before Stripe/processor fees, refunds/chargebacks, taxes, and your own costs. Larry does not take a cut of your front-end sales, and Larry is not responsible for your fees, refunds, taxes, or customer service on your sales. (3) PRICES: sell the book at $4.99 and the audio add-on at $12 as taught; further add-ons/upsells at prices you set [SET YOUR PRICE]; course resale at [COURSE RESELL PRICE — to be set/confirmed by Larry]. Do not change the book/audio prices or invent a course price unless Larry confirms it in writing. (4) NO ENDORSEMENT CLAIMS: you may state factually that you are a Remote MPS / Remote Mortgage Payoff Specialist trained through this course and that the book/course are Larry's materials you are authorized to resell. You may not claim that Larry, Mortgage Free Movement, or Replace Your University endorses you, your business, your prices, or your results beyond that authorized statement, and you may not use their names, logos, or likenesses in ads or pages except as the legal terms expressly allow. (5) NO GUARANTEES, EVER: you may not guarantee income, earnings, book/course sales, homeowner enrollments, savings, or any mortgage payoff date or amount — to buyers, homeowners, or recruits. Every earnings or results statement must carry a clear conditional disclaimer: results depend on daily activity, buyer/homeowner decisions, and (for the back end) actual RYU enrollment. (6) COMPLIANCE AND DISCLAIMERS REQUIRED: your pages, checkout, emails, texts, and posts must carry the required disclaimers (education only; not a lender/broker/licensed financial advisor unless you hold that license; no guaranteed payoff or income; compensation disclosure where required, including that you may be compensated if a homeowner enrolls through RYU), plus working privacy, terms, refund, and contact pages. You are responsible for your own marketing compliance, email/text consent (opt-in, STOP/HELP, honoring opt-outs), platform rules, and taxes. (7) NO SUBLICENSING: your resell rights are yours alone. You may not resell, transfer, rent, or sublicense the resell rights themselves, sell 'master resell rights,' give the book/add-on/course files away free as a lead magnet unless Larry authorizes it in writing, or enroll others as resellers — unless Larry gives you prior written permission for that specific arrangement. Someone who buys the course from you gets their rights, if any, only under Larry's terms as issued to them. (8) BACK END UNCHANGED: resell rights do not change the back end. You still earn $1,000 for each homeowner who actually enrolls through Replace Your University, paid weekly by RYU, under RYU's written terms — not per lead, book sale, course sale, call, or handoff, and never guaranteed. (9) REVOCATION FOR MISUSE: Larry may suspend or revoke your resell rights (and course access) for misuse — including guarantee/income/payoff claims, false endorsement claims, sublicensing, spam or non-consented texting/email, selling altered or pirated copies, or other breaches of the legal terms or compliance rules. If rights are revoked, you must stop selling and remove the offers as directed; sales already completed through your Stripe remain your responsibility for delivery, refunds, and taxes. (10) OWNERSHIP: the book, add-ons, course content, and brand remain Larry's (or the respective owners') intellectual property; resell rights are a license to sell, not ownership. Do not edit the book/course content and present it as the original, and do not remove copyright or disclaimer notices. If any part of this summary is unclear, ask before you sell — 'I did not know' does not cure a guarantee claim or an unauthorized sublicense."
   }
  ],
  "checklist": [
   "Watch the Welcome tour (Orientation Lesson 1) and mark it complete",
   "Watch Orientation Lesson 2 and record your decision: Done For You ($67 one-time, checkout below the video, then the intake form) or DIY with Muse/Ace in Module 3 — no stalling between paths",
   "If DFY: complete the intake form and provide accounts (invited access, never passwords), domain, activated Stripe, business info, and your approval contact; your timeline is confirmed after intake and account access are complete",
   "Meet Replace Your University in Orientation and note: you will set up your RYU partner account and connect your partner link into your book/system; if you are a homeowner, take the journey yourself via the button below that video",
   "Write your 90-day 'why' and your weekly hours commitment",
   "Draw your funnel from the template in the lesson, labeling front-end sales vs. the RYU back end, and mark which site you are modeling: the root mortgagefreemovement.com book site",
   "Save the one-page compensation summary: resell book/add-on/course through your own Stripe, keep 100% front end before fees/taxes; $1,000 per RYU-enrolled homeowner, paid weekly by RYU; nothing guaranteed",
   "Read Lesson 0.8 and sign/date your resell-rights acknowledgment: own accounts only, no endorsement claims beyond what is authorized, no income/payoff guarantees, disclaimers required, no sublicensing without Larry's prior written permission, revocable for misuse; final legal terms govern",
   "Block your calendar and complete the Day 1–7 checklist",
   "Create every tool account (Muse, GitHub, Supabase, Brevo, Stripe, domain registrar, text number, CRM, profiles) in your own name and log them in your asset tracker",
   "Start your dated activity log today — it is your guarantee documentation"
  ]
 },
 {
  "id": "module-1",
  "title": "Module 1 — Foundations: The Homeowner Problem and Your Lane",
  "lessons": [
   {
    "title": "1.1 How mortgage interest really works",
    "point": "Most homeowners have never looked at Total of Payments or TIP on their loan documents. Your job is to make that visible, simply."
   },
   {
    "title": "1.2 What The FLIP Method teaches",
    "point": "Walk the book chapter by chapter so you can summarize it honestly in conversation and sell it daily without hype."
   },
   {
    "title": "1.3 Your role — educator and connector, not lender",
    "point": "Education and introduction, not advice. Never present as a lender, broker, loan officer, or licensed advisor unless you hold that license. You do not take loan applications, collect sensitive financial documents, quote rates/terms, or decide eligibility — RYU handles its own process and enrollment decision directly with the homeowner."
   },
   {
    "title": "1.4 Compliance from day one",
    "point": "No guaranteed payoff dates, savings amounts, enrollment, or income claims — for homeowners or for yourself. Disclose at three moments: first conversation, book offer, and handoff. At handoff, disclose that you may receive compensation from Replace Your University if they enroll. The same rules bind your resell marketing (Lesson 0.8): no claim that Larry, Mortgage Free Movement, or RYU endorses you or your results beyond what is authorized, no sublicensing your resell rights, and conditional-earnings disclaimers on every earnings statement."
   },
   {
    "title": "1.5 What never to promise",
    "point": "Never promise: a payoff date or amount saved; that RYU will accept or enroll them; any price, term, or guarantee on RYU's behalf beyond RYU's own written terms; that the book alone will produce a result; or that front-end sales / $1,000 enrollments are typical or guaranteed for any MPS. If it is not in writing from the source, do not say it — say 'that is determined in the next step' and hand off."
   }
  ],
  "checklist": [
   "Record a compliant 60-second explanation and teach it back",
   "Complete the book summary worksheet",
   "Sign the role-boundaries checklist (educator/connector, not lender)",
   "Save the disclosure scripts — including the compensation disclosure — where you will actually use them",
   "Save the 'never promise' list next to your call notes"
  ]
 },
 {
  "id": "module-2",
  "title": "Module 2 — Positioning: The Homeowner Message",
  "lessons": [
   {
    "title": "2.1 The homeowner you are here to help",
    "point": "You do not have to choose who this is for. The homeowner is already defined: a motivated homeowner who wants to accelerate mortgage payoff without extra payments or changing their lifestyle. Your job is to position The FLIP Method book where that homeowner can find it, let the book educate them, and let the built-in next steps lead qualified homeowners to Replace Your University. You stay faceless — no chasing friends and family, talking to strangers, cold calling, or direct selling."
   },
   {
    "title": "2.2 The one-sentence homeowner message",
    "point": "Say it simply: I help homeowners learn how mortgage interest really works and explore a cash-flow strategy that may help the right homeowner accelerate payoff without extra payments or changing their lifestyle. Keep it honest and conditional — no payoff date, savings amount, enrollment, or income is promised."
   },
   {
    "title": "2.3 Profile basics that build trust",
    "point": "You are faceless by design, so this is not personal-brand building. Where a platform needs a profile, keep it clean and consistent: your name or business name, a plain-English line about homeowner mortgage education, and the correct book-site link. No hype, no earnings claims, and no pressure to be present, seen, or available."
   },
   {
    "title": "2.4 Your why: why this, why now",
    "point": "Write a short, honest why you can use where a platform asks for an introduction: homeowners deserve to understand how much interest they are paying and to learn about another path. Credibility without earnings claims, lifestyle-as-proof, or pretending to be a lender or financial advisor."
   }
  ],
  "checklist": [
   "Complete the homeowner-message worksheet: the motivated homeowner, the interest problem, and the book as the next step",
   "Write and review your one-sentence homeowner message against the examples",
   "Check every profile you will actually use: clean name, plain-English homeowner-education line, correct book-site link, no hype",
   "Save your short why where you can reuse it; publish it only where an introduction is useful"
  ]
 },
 {
  "id": "module-3",
  "title": "Module 3 — Build Your Book Site with Muse/Ace: The Offer and Front-End Funnel (Launch Kit Build)",
  "lessons": [
   {
    "title": "3.1 The model you are copying: Larry's book site, rebuilt as yours",
    "point": "Open the root mortgagefreemovement.com book site and study it as your template — not to copy Larry's identity, but to copy the model: a focused book sales page, a low-ticket checkout, an add-on/upsell step, email capture and delivery, a text 'Ready To Go' call to action, and a clear next step for qualified homeowners. Your version runs on your domain, your GitHub, your Supabase, your Brevo, and your Stripe, under your name and positioning (Module 2), selling under the resell rights in Lesson 0.8. Why a $4.99 book beats a free PDF: a buyer has raised a hand and paid — that conversation is warmer than a free-download list, and the sale itself is front-end income you keep. Nothing about the model guarantees sales; it gives your daily activity somewhere effective to point."
   },
   {
    "title": "3.2 The offer stack, pricing, and your resell rights",
    "point": "Core offer: The FLIP Method ebook, $4.99. Add-on at checkout: audiobook, $12. Course resale: this course at [COURSE RESELL PRICE — to be set/confirmed by Larry] — do not list the course until Larry confirms the price and terms in writing. Further add-ons/upsells are yours to price — mark them [SET YOUR PRICE] until you decide, for example a printable workbook/tracker bundle [SET YOUR PRICE] or a group education/book-club session [SET YOUR PRICE]. Only sell what Larry's resell-rights grant covers (book, authorized add-on(s), course) or what you created yourself; never sell personalized financial advice as an upsell, never give the book/course files away free, and never sublicense your resell rights (Lesson 0.8). You keep 100% of each front-end sale price before Stripe/processor fees, refunds/chargebacks, taxes, and your own tool/ad costs — price with those costs in mind, and decide your refund policy before launch and publish it on your terms page."
   },
   {
    "title": "3.3 Account setup, step by step (do this before any building)",
    "point": "Create every account yourself, in your own name and a business email you control, with a unique password in a password manager and two-factor authentication on. Never share passwords — not with Muse/Ace, not with Larry's agency on Done For You; use collaborator/invite access where a tool offers it. (1) Muse: create your account and confirm you can start a chat/project for the build; this is 'Ace,' your builder for the whole module. (2) GitHub: create your account, verify email, turn on 2FA; your site code and GitHub Pages hosting live here. (3) Supabase: create your account and one project for this funnel; note the project URL and publishable/anon key for public pages, and keep the service-role/secret keys server-side only. (4) Brevo: create your account, add your sender name/email, and start domain authentication (Lesson 3.5) so delivery email does not land in spam. (5) Stripe: create your account and complete activation fully — legal/business name, tax ID details, bank account for payouts, identity verification; only the owner can do this, on DIY and DFY alike. Confirm payouts are enabled before you sell. (6) Domain registrar: buy/confirm your domain in your name with auto-renew on. (7) Text-number provider: get your own texting number and confirm keyword/autoresponder and STOP/HELP handling (Lesson 3.12). (8) Log every account, plan, cost, and renewal date in your asset tracker, and record which email owns each account. Budget note: domain, texting, email tiers, and Stripe fees are your business costs; keeping 100% of the sale price means these costs are yours too. MUSE + TELEGRAM, BEFORE BUILDING: sign up for Muse through Larry's affiliate link [MUSE AFFILIATE LINK / ID — to be provided by Larry] (affiliate disclosure: Larry may earn a commission/credit at no extra cost to you; direct signup also works), set up your account/assistant/project, then join the Telegram group [TELEGRAM GROUP LINK — to be provided by Larry] and follow the pinned steps to get your tokens [TOKEN DETAILS — to be confirmed by Larry], verifying receipt in your asset tracker. Never share passwords, recovery codes, seed phrases, or secret keys in Telegram, chat, or code."
   },
   {
    "title": "3.4 Building with Muse/Ace: workflow and example prompts",
    "point": "Work like a client directing a builder: one step at a time, review before anything publishes, and never paste secret keys (Stripe secret key, Supabase service-role key, Brevo API key) into chat or code — tell Ace the name of the secret and where it will be stored server-side instead. Keep a build log: date, prompt, what changed, link/commit. EXAMPLE PROMPTS — copy, then replace the brackets: (A) Plan first: 'Ace, I am building my own version of a book sales site modeled on mortgagefreemovement.com. My domain is [yourdomain.com], my positioning is [one sentence from Module 2], and my stack is GitHub Pages, Supabase, Brevo, and my own Stripe. Before building anything, give me a step-by-step build plan: pages, tables, emails, checkout/upsell flow, text flow, and a test checklist. Flag anything that needs my decision, and do not publish or change DNS without my approval.' (B) Build the pages: 'Build the static pages for my book site: home/book sales page, checkout page linking to Stripe hosted Checkout, add-on/upsell page, thank-you page, privacy, terms, refund, disclaimer, and contact pages. Book $4.99, audio add-on $12, other add-ons [SET YOUR PRICE]. Mobile-first, one call to action per page, text Ready To Go option on the sales page. Include these disclaimers verbatim: [paste required disclaimers]. No income, savings, or payoff guarantees anywhere. Show me a private preview first.' (C) Wire the backend: 'Create the Supabase schema for leads and orders (fields, tags, consent, source, status) with row-level security so public pages can only insert leads, and an Edge Function that: verifies the Stripe webhook signature, marks orders paid, tags buyers in Brevo, and triggers the delivery email. Secrets must live in server-side environment/config only, never in the repo. Explain each table and function before I approve.' (D) Stripe checkout and upsell: 'Set up Stripe products/prices for the book ($4.99), audio add-on ($12), my upsell [name, SET YOUR PRICE], and course resale [COURSE RESELL PRICE — to be set/confirmed by Larry], using hosted Checkout so card details never touch my site. Add the order-bump/upsell step and the decline path, success/cancel URLs, receipts, and the webhook events for paid, refunded, and chargeback. Test mode first; list exactly what I must click in Stripe myself.' (E) Email and text: 'Draft and wire my Brevo emails — welcome, purchase delivery with access link, post-purchase next step — with buyer tags for book/audio/upsell/course, and my inbound text flow: keyword Ready To Go, immediate confirmation text with STOP/HELP, consent logging to Supabase, and my follow-up templates. Show me every message for approval before it can send.' (F) Test and launch audit: 'Run an end-to-end test with me: test purchase, webhook, Supabase order row, Brevo tag, delivery email, Ready To Go confirmation text, and test refund. Then audit the site for broken links, missing disclaimers, guarantee language, exposed secrets, and mobile layout, and give me a launch checklist with go/no-go on each item. Do not go live until I say so.' Rule for every prompt: if Ace's output invents a price, term, link, or claim you did not give it, stop and correct it — placeholders stay placeholders until you or Larry set them."
   },
   {
    "title": "3.5 Domain and DNS, step by step",
    "point": "(1) Decide your address: your root domain (yourdomain.com) for the book site, mirroring Larry's root-site model, or a subdomain (join./book.yourdomain.com) if the root already does another job. (2) In GitHub, open your repo's Pages settings and enter the custom domain first, so GitHub can verify it. (3) At your registrar, add exactly the DNS records GitHub's Pages settings instruct for your choice — typically a CNAME record pointing a subdomain to your GitHub Pages host, or the A/ALIAS records GitHub lists for a root domain; copy values character for character, never from memory. (4) Wait for propagation, confirm GitHub shows the domain verified, then enable 'Enforce HTTPS' and confirm the padlock on every page. (5) Brevo sending authentication: add the SPF, DKIM, and DMARC records Brevo gives you for your domain, then verify inside Brevo before sending delivery email. (6) Do not delete or overwrite existing MX (email) records while adding web/sending records — screenshot your DNS before changing anything so you can roll back. (7) Test: root and www both resolve to the right place, http redirects to https, and a test email from Brevo passes authentication. On Done For You, the agency prepares the exact records and you approve/enter them at your registrar; DNS is never changed without your sign-off."
   },
   {
    "title": "3.6 The pages: what each one must contain",
    "point": "Build these pages, modeled on the root book site, in your own words and positioning: (1) Home/book sales page — who it helps, the interest problem, what the book teaches (chapter-level honesty, no hype), price ($4.99), what they get and how it is delivered, the audio add-on mention, one buy call to action, the text 'Ready To Go' option, your photo/name and educator-not-lender positioning, and the required disclaimers in the footer. (2) Checkout — Stripe hosted Checkout (Lesson 3.10); your site never collects card details. (3) Add-on/upsell page or order bump — audio $12 and/or your [SET YOUR PRICE] upsell, with a clear yes and an equally clear no/decline path; no pre-checked boxes, no countdown lies. (4) Course resale page (when Larry confirms [COURSE RESELL PRICE]) — what the course teaches, who it is for, conditional-earnings disclaimer, guarantee terms exactly as written, and your checkout; no income claims, no endorsement claims beyond Lesson 0.8. (5) Thank-you page — confirm the purchase, say the delivery email is coming and from what sender, give the next step, and repeat the text option. (6) Privacy policy — what you collect (name/email/phone/order data), why, which processors handle it (Stripe, Supabase, Brevo, text provider), and how to contact you. (7) Terms + refund policy — what is sold, delivery method, resell-rights limits for buyers, your refund terms, and the final-legal-terms-govern line. (8) Disclaimer page/footer — education only; not a lender, broker, or licensed financial advisor (unless you are); no guaranteed savings, payoff date, enrollment, or income; you may be compensated if a homeowner enrolls through Replace Your University. (9) Contact page — working email and text number. Every page: mobile-first, readable type, working links, your name/business on it — a buyer must always know who they paid, because through your Stripe, that is you."
   },
   {
    "title": "3.7 Build step 1 — GitHub repo and GitHub Pages",
    "point": "(1) Create a repository for the site (for example yourdomain-site) under your GitHub account. (2) Have Muse/Ace build the pages from Lesson 3.6 into the repo in small, reviewed commits — you approve the private preview before anything is public. (3) In repo Settings → Pages, publish from the branch/folder Ace specifies and confirm the temporary GitHub Pages URL loads every page. (4) Connect your custom domain and DNS (Lesson 3.5) and enforce HTTPS. (5) Confirm no secret keys are anywhere in the repo or page code — public pages may hold only public/publishable keys and public checkout links. (6) Keep a simple change habit: every edit is a commit with a plain-English message, so any bad change can be rolled back. If you are on Done For You, the agency builds in your repo (invited access) and hands over the repo, the Pages settings, and the change log."
   },
   {
    "title": "3.8 Build step 2 — Supabase leads, orders, and auth",
    "point": "(1) Create your Supabase project (Lesson 3.3) and note the project URL and publishable/anon key. (2) Tables: leads (id, name, email, phone, source, tags, consent and consent timestamp, created_at) and orders (id, email, items, amount, currency, Stripe session/payment id, status — pending/paid/refunded/chargeback, source, created_at). Add a course_access table if course buyers get gated login access (email, status, course, created_at). (3) Turn on row-level security: public pages may insert a lead and nothing else; order/access changes happen only server-side. Test that an anonymous visitor cannot read your leads or orders. (4) Use Supabase Auth if buyers log in for gated delivery, tied to the email used at checkout, with a password-reset flow tested. (5) Edge Functions do the server work: lead capture (validate, store, tag in Brevo, send welcome), the Stripe webhook handler (Lesson 3.10), and any gated-content check. (6) Secrets — service-role key, Stripe secret/webhook keys, Brevo API key — live only in Edge Function environment/config, never in the repo, page code, chat, or screenshots. (7) Test with dummy data first, then delete the dummy rows or tag them test so your numbers stay clean."
   },
   {
    "title": "3.9 Build step 3 — Brevo email",
    "point": "(1) Verify your sender identity and authenticate your domain (SPF/DKIM/DMARC, Lesson 3.5) before any real send. (2) Create your list and tags: lead, book buyer, audio buyer, upsell buyer, course buyer, handed off, test. (3) Build and approve three emails first: welcome/lead email (who you are, what happens next, book link), purchase delivery email (access/download link for exactly what they bought, support contact, refund terms line), and post-purchase next-step email (invitation to a conversation, disclosure, text option). (4) Wire the triggers: lead form → welcome; Stripe webhook paid → buyer tags + delivery; refund/chargeback → tags/access removed and a courteous notice. (5) Send every email to yourself first: check spam folder, links, mobile layout, unsubscribe footer, and your physical/business contact details as Brevo requires. (6) Module 6 loads the 7-email nurture sequence on top of this foundation. Only email people who opted in or bought from you, and honor unsubscribes immediately — your sender reputation is a business asset."
   },
   {
    "title": "3.10 Build step 4 — Stripe products, checkout, and webhook",
    "point": "All of this is your Stripe account; you keep 100% of sale prices before fees/refunds/taxes. (1) Products/prices: book $4.99, audio add-on $12, your add-ons/upsells [SET YOUR PRICE], course resale [COURSE RESELL PRICE — to be set/confirmed by Larry]. Name products exactly as buyers should see them on receipts/statements, and set your statement descriptor to something buyers will recognize (unrecognized descriptors cause chargebacks). (2) Use Stripe hosted Checkout / payment links so card details never touch your site; set success URL to your thank-you page and cancel URL back to the sales page, collect email (and phone only if you will use it compliantly), enable receipts, and decide tax settings with your tax advisor. (3) Webhook: point a Stripe webhook at your Supabase Edge Function; it must verify the webhook signature, then on payment success mark the Supabase order paid with items/amount, apply Brevo buyer tags, grant access, and trigger the delivery email. On refund/chargeback events it updates order status, removes tags/access, and logs the event. Make the handler idempotent — Stripe can send the same event twice, and a buyer must never be double-tagged, double-emailed, or double-granted. (4) Build everything in Stripe test mode first: test purchase, declined card, refund, and webhook delivery all verified in the Stripe dashboard event log. (5) Switch to live keys only after the Lesson 3.13 test matrix passes in test mode, then repeat one small real purchase on your own card and refund it. (6) Keep the Stripe secret key and webhook signing secret server-side only (Lesson 3.8); the publishable key is the only Stripe key that may appear in page code."
   },
   {
    "title": "3.11 The upsell step: order bump and post-purchase offer",
    "point": "Sequence: book ($4.99) → audio add-on ($12) as an order bump or immediate post-purchase offer → your [SET YOUR PRICE] upsell → thank-you/delivery. Rules: (1) one clear offer per step, price stated before the yes button, and a decline link as easy to find as the accept button; (2) only offer what your resell rights cover or what you created, and deliver every accepted item automatically via the webhook/Brevo path — test each combination (book only; book+audio; book+audio+upsell; declined upsell); (3) use one-click post-purchase charging only if your Stripe setup properly supports it with the buyer's clear consent to the additional charge — otherwise send them through a normal checkout for the add-on; never charge a card for anything the buyer did not explicitly accept; (4) the order record, receipt, tags, and delivery email must match exactly what was accepted; (5) no fake scarcity, no pre-checked add-ons, no guarantee language on the upsell page. Track attach rate (Lesson 3.16): the upsell raises order value, but daily activity is what creates orders in the first place."
   },
   {
    "title": "3.12 Build step 5 — Inbound text 'Ready To Go' flow and confirmation",
    "point": "Publish your own text number (placeholder until yours is live: [YOUR TEXT NUMBER]) with the call to action everywhere: Text 'Ready To Go' to [YOUR TEXT NUMBER]. Add an sms: link that pre-fills 'Ready To Go' for mobile visitors, and put the same call to action on the sales page, thank-you page, emails, profiles, and partner materials (with a source tag per partner where your tool allows). The inbound flow, step by step: (1) the homeowner texts 'Ready To Go' — that inbound text is their opt-in; never text people who have not opted in, and never buy or scrape numbers. (2) They immediately receive a confirmation text, for example: 'Thanks for texting Ready To Go — this is [Your Name]. Next step: [book page link / what happens next]. I may follow up here about the book and next steps. Msg & data rates may apply. Reply STOP to opt out, HELP for help.' (3) The contact, keyword, source, and consent timestamp are logged in Supabase/CRM automatically. (4) You follow up personally within your stated window — the automation confirms, the human converses. (5) STOP is honored immediately and permanently for marketing texts; HELP returns your contact info; consent is never a condition of purchase. (6) Test the whole flow from your own phone before launch: opt-in, confirmation copy and link, logging, STOP, and re-opt-in. Keep texting compliant and human — it is a conversation channel, not a blast channel."
   },
   {
    "title": "3.13 Test end to end: the pre-launch test matrix",
    "point": "Do not sell until every row passes, in Stripe test mode first and then with one small live purchase you refund: (1) sales page loads on mobile and desktop, HTTPS padlock, all links work, disclaimers present, no guarantee language; (2) lead form submits → Supabase lead row with source/tags/consent → Brevo tag + welcome email received; (3) checkout completes for each offer combination (Lesson 3.11) → webhook fires and signature verifies → Supabase order row paid with right items/amount → Brevo buyer tags applied → delivery email arrives with working access/download → receipt received with a recognizable descriptor; (4) declined card fails gracefully with no access granted; (5) duplicate webhook event does not double-deliver; (6) text 'Ready To Go' → confirmation text, consent log, STOP honored; (7) refund updates order status, removes tags/access, and the buyer is notified; (8) privacy/terms/refund/disclaimer/contact pages live and accurate; (9) no secret keys in repo or page source; anonymous access cannot read leads/orders; (10) domain, www, and http→https redirects all correct. Log each test with date and result; fix failures now, not after a real buyer hits them. On Done For You, the agency runs this matrix and shows you the results before handover — still run your own test purchase after handover."
   },
   {
    "title": "3.14 Launch checklist: going live in the right order",
    "point": "(1) Prices final: book $4.99, audio $12, add-ons/upsells priced (no [SET YOUR PRICE] left on a live page), course resale only if Larry has confirmed [COURSE RESELL PRICE]. (2) Stripe live mode: products/prices recreated or confirmed live, live webhook endpoint active, payouts enabled, statement descriptor set. (3) DNS final, HTTPS enforced, Brevo domain authenticated, delivery/welcome emails approved by you. (4) Text flow live on [YOUR TEXT NUMBER] with confirmation and STOP tested. (5) Disclaimers, privacy, terms, refund, and contact pages reviewed against Lesson 0.8 and Module 1 — no income/payoff guarantees, no unauthorized endorsement claims. (6) One real purchase + refund on your own card, verified in Stripe, Supabase, and Brevo. (7) Soft launch: announce to your sphere (Module 4) and watch the first orders, emails, and texts personally; fix friction before driving wider traffic. (8) Daily monitoring for week one: Stripe payments/disputes, webhook failures, Brevo bounces, text opt-outs, and your scorecard. (9) Backups and access: asset tracker updated, 2FA on everywhere, recovery codes stored, agency/collaborator access reviewed (remove build access you no longer need). Launch is a checklist, not a feeling — and a live funnel with no daily activity still sells nothing."
   },
   {
    "title": "3.15 Daily sales activity: the book offer, every day",
    "point": "Front-end income comes from daily activity, not from having a funnel. A working day includes: new touches (sphere, social, partners), follow-ups to prior conversations, one piece of content or short video teaching one idea from the book, and a clear book call to action with your page link and 'Ready To Go' text option. Log touches, conversations, and sales daily (Module 8). Activity is controllable; sales are not guaranteed — judge the day by activity completed, and the week by results."
   },
   {
    "title": "3.16 Tracking the sales backend",
    "point": "Reconcile three views weekly: Stripe (gross sales by product — book, audio, upsell, course — processor fees, refunds/chargebacks, payouts), Supabase orders/leads (items, source/tags, buyer list), and your scorecard (book sales, add-on/upsell attach rate, course sales, gross vs. net after fees, conversion by source). Tag every link by source so you know which channel produced each sale. Keep records for taxes; keeping 100% of the sale price means the fees, refunds, and taxes are also yours."
   },
   {
    "title": "3.17 Talking about the book without hype — and what happens after the book",
    "point": "A 30-second compliant pitch, practiced out loud: the interest problem, what the book teaches, the $4.99 price, and the next step. No payoff-date, savings, income, or endorsement promises. After the sale: delivery email + confirmation text, then the nurture sequence (Module 6) and a personal follow-up inviting qualified homeowners into a discovery conversation and, where there is fit, the Replace Your University handoff (Module 7). Course buyers get their course access and onboarding next step. The book sale is the front door — the conversation is where the back end begins."
   }
  ],
  "checklist": [
   "Study the root mortgagefreemovement.com book site and map your version page by page (Lesson 3.6)",
   "Map your offer stack on one page: book $4.99, audio add-on $12, add-ons/upsells [SET YOUR PRICE] until priced, course resale [COURSE RESELL PRICE — to be set/confirmed by Larry]; confirm every item is covered by your resell rights (Lesson 0.8)",
   "Create and secure every account in your own name with 2FA: Muse, GitHub, Supabase, Brevo, Stripe (fully activated, payouts enabled), domain registrar, text-number provider; log them in your asset tracker; never share passwords or secret keys",
   "Run the Muse/Ace workflow (Lesson 3.4): plan prompt first, build in reviewed steps, private preview before publishing, build log kept",
   "Connect domain/DNS: GitHub Pages custom domain verified, registrar records copied exactly, HTTPS enforced, Brevo SPF/DKIM/DMARC verified, existing MX records untouched",
   "Publish all pages on GitHub Pages: sales, checkout link, add-on/upsell, thank-you, privacy, terms/refund, disclaimer, contact — mobile-checked, disclaimers present, no guarantee or unauthorized endorsement language",
   "Create Supabase leads/orders (and course_access/auth if you gate delivery) with row-level security; secrets server-side only, never in the repo or page code",
   "Set up Brevo: verified sender and authenticated domain, list and buyer tags, welcome + delivery + next-step emails approved and self-tested",
   "Create Stripe products/prices and hosted Checkout in your own Stripe; wire the signature-verified, idempotent webhook to Supabase orders + Brevo tags/delivery, including refund/chargeback handling; test mode first",
   "Build the upsell step (audio $12, then your upsell) with explicit accept/decline and delivery tested for every combination",
   "Launch your inbound text 'Ready To Go' flow on [YOUR TEXT NUMBER]: sms: link, immediate confirmation text with STOP/HELP, consent logging, personal follow-up window",
   "Pass the full Lesson 3.13 test matrix, then the Lesson 3.14 launch checklist including one real purchase + refund, before real traffic",
   "Roleplay the 30-second pitch and record your final take",
   "Set your daily sales activity target and log day one",
   "Set up the sales tracker: Stripe vs. Supabase vs. scorecard, gross/fees/refunds/net by product and source"
  ]
 },
 {
  "id": "module-4",
  "title": "Module 4 — Lead Generation I: Sphere and Social Content",
  "lessons": [
   {
    "title": "4.1 Build your sphere list (100 names)",
    "point": "Everyone you know is a starting database."
   },
   {
    "title": "4.2 The sphere announcement sequence",
    "point": "Tell your world what you now do, in plain words."
   },
   {
    "title": "4.3 Content pillars",
    "point": "Teach interest, share book ideas, and — only with permission and no typical-results framing — homeowner stories."
   },
   {
    "title": "4.4 Short video without being an influencer",
    "point": "Phone-first, one idea per video."
   },
   {
    "title": "4.5 Daily engagement routine (20 minutes)",
    "point": "Comments and DMs that position the bait."
   },
   {
    "title": "4.6 Daily sales close-out",
    "point": "Before you log off: follow up every open conversation, send the book link to anyone who showed interest, and record touches, conversations, and sales. Front-end sales you keep at 100% before fees/taxes are built one day of activity at a time — no day, no sales."
   },
   {
    "title": "4.7 The classifieds playbook: sell the book as a product",
    "point": "WHY THIS WORKS — BAIT FOR HUNGRY FISH: the FLIP Method book is your primary tool because it speaks to homeowners already seeking payoff without extra payments or a lifestyle change. Larry created it to give homeowners clarity on what their mortgage really costs and a path designed to accelerate payoff. Homeowners who want the next step are led right from the book to Replace Your University (our preferred partner — name reserved for training), tracked back to you as the Remote MPS; you do not participate in that process, you watch the journey: yes, onboarding, enrollment, $1,000 per enrolled homeowner paid weekly. Our preferred partner has helped over 2,000 homeowners this year alone and has been in business nearly 15 years. FINDING HOMEOWNERS: never chase friends and family, strangers, or cold call — the beauty of the system is you may never have to speak to anyone; the book, site, and chat do the talking. SETUP VS TRAINING: business setup is free (free site in place); professional training and real human support are what the $100 pays for. THE DISTINCTION THAT KEEPS YOU POSTING: classified sites ban selling an opportunity, services, and business pitches — but selling a book is selling a product. On classifieds you are a bookseller, full stop. No income claims, no recruiting, no 'join my team', no opportunity language in the listing, title, photos, or first message. The opportunity conversation, if it ever happens, happens later on your own site through your own funnel — never in the classified ad. THE SITES, IN ORDER OF REAL TRAFFIC: (1) Facebook Marketplace + Facebook Groups — Marketplace is for products, so list the book honestly as a digital ebook; Groups (local, homeowner, community, book groups) follow each group's own rules — read them, ask an admin if unsure, and never spam. (2) Nextdoor — For Sale & Free plus a free business page; homeowner-heavy, high-trust, hyperlocal. (3) OfferUp — mobile-first product listings. (4) Craigslist — books/media and general for-sale categories in your city; follow its posting rules, one ad per category per city, no duplicate or keyword-stuffed ads. (5) ClassifiedAds.com — free general classifieds, long run times. (6) Geebo — human-moderated, scam-conscious. (7) Locanto, Oodle, Adlandpro — smaller/international reach; worth a listing for extra exposure, expect modest traffic. Start with Marketplace, Nextdoor, and Craigslist in your city; add the rest once your listing copy is proven. HONEST DIGITAL DISCLOSURE (non-negotiable): title and description must say ebook / digital download, delivered by email/link after checkout on your site — never imply a physical book ships, never use a photo that suggests otherwise, and state the real price ($4.99). If a site requires a physical item or bans digital goods in that category, do not list there — a removed listing or banned account costs more than one sale earns. RULES THAT PROTECT YOUR ACCOUNTS: one account, your real name/details; no duplicate ads across cities you don't serve; no bait pricing ($1 / free when it costs $4.99); no income, savings, payoff, or endorsement claims; answer messages like a bookseller ('Yes, it's a digital ebook, here's what it covers, checkout is on my site'); move buyers to your book site for checkout so delivery, add-ons, and follow-up happen in your system; honor every site's terms and remove/refresh listings per its rules instead of reposting around them."
   },
   {
    "title": "4.8 Classified listing templates, lead flow, and source tracking",
    "point": "TEMPLATE A — MARKETPLACE / OFFERUP / NEXTDOOR (product listing): Title: 'The FLIP Method — Ebook (Digital Download) — Mortgage Payoff Education'. Description: 'Digital ebook, delivered by email after checkout — no physical book ships. The FLIP Method explains, in plain language, how mortgage interest works and the questions to ask your lender about paying your home off sooner. 15 chapters plus worksheets and a loan calculator. $4.99, instant access. Message me and I'll send the checkout link on my site.' TEMPLATE B — CRAIGSLIST / CLASSIFIEDADS / GEEBO / LOCANTO / OODLE / ADLANDPRO: Title: 'Homeowner ebook: how mortgage interest really works (digital, $4.99)'. Body: 'I'm a local [city] homeowner educator. I sell a short ebook, The FLIP Method, that walks through how interest is calculated on a 30-year mortgage, why early payments are mostly interest, and eleven questions to ask your lender. It's a digital download (PDF by email), $4.99 on my website — reply and I'll send the link. Education only, not financial advice; no payoff is promised or guaranteed.' TEMPLATE C — FACEBOOK GROUP (only where group rules allow product posts): 'Neighbors — I put together access to an ebook I use with homeowners, The FLIP Method, on how mortgage interest works and paying a home off sooner. It's digital, $4.99, happy to send the link if useful. Admins, please remove if not allowed.' PHOTOS: real book cover image, one inside-page/worksheet screenshot, no stock lifestyle or money imagery, no before/after or income screenshots. LEAD FLOW: listing → message/reply → your reply sends your book-site link with a source tag → buyer checks out on your site (book, audio add-on, upsell) → delivery email + nurture (Module 6) → personal follow-up → qualified homeowner conversation and RYU handoff (Module 7). Never take payment inside a classified app for a digital good unless that platform explicitly supports it and you can still deliver and track the buyer. SOURCE TRACKING: one tagged link per site — yoursite.com/?src=marketplace, ?src=nextdoor, ?src=offerup, ?src=craigslist-[city], ?src=classifiedads, ?src=geebo, ?src=locanto, ?src=oodle, ?src=adlandpro, ?src=fbgroup-[name] — and a matching tag in Supabase/Brevo so every lead, sale, and handoff proves which site produced it. Log weekly by source: listings live, messages, link clicks if available, book sales, conversations. Keep posting where sales prove out; retire sites that only produce spam. Refresh cadence: follow each site's renewal rules (typically weekly), update the description seasonally, and never let a stale listing promise a price or format that changed. Watch the lesson videos above, then work from this text and the templates as your reference."
   }
  ],
  "checklist": [
   "Build the 100-name list in your CRM with tags",
   "Make 25 announcement touches in week one and log them",
   "Draft 3 pillars and 12 post hooks",
   "Publish 3 short videos and log the links",
   "Keep a 7-day engagement log",
   "Log 7 straight days of touches, conversations, and book sales (zero is a valid entry — an unlogged day is not)",
   "Publish classified book listings on Marketplace, Nextdoor, and Craigslist (then ClassifiedAds/Geebo/Locanto/Oodle/Adlandpro) using the Lesson 4.8 templates, each with its own ?src= tagged link",
   "Verify a test click/message from each listing carries the right source tag into Supabase/Brevo"
  ]
 },
 {
  "id": "module-5",
  "title": "Module 5 — Lead Generation II: Partners and Outreach",
  "lessons": [
   {
    "title": "5.1 Referral partners who meet homeowners",
    "point": "Realtors, lenders, insurers, employers, community groups."
   },
   {
    "title": "5.2 The partner pitch",
    "point": "Offer a homeowner education session or book copies — value first."
   },
   {
    "title": "5.3 Community and local/remote outreach",
    "point": "Groups, events, and workshops."
   },
   {
    "title": "5.4 Outreach that respects the rules",
    "point": "Permission-based DM/email; platform terms and opt-outs honored immediately."
   },
   {
    "title": "5.5 Paid ads — later, and only with approval",
    "point": "Ads come after organic proof, never before."
   },
   {
    "title": "5.6 Track partner-sourced sales and handoffs",
    "point": "Give each partner a tagged link/keyword (including their own 'Ready To Go' source tag where your text tool allows). Review partner touches → conversations → book sales → handoffs monthly and invest more time where the numbers — not the compliments — are best."
   }
  ],
  "checklist": [
   "List 20 partners with contact routes",
   "Roleplay the partner pitch and book your first partner meeting",
   "Schedule one education session",
   "Send 20 compliant outreach messages and log replies",
   "Write your go/no-go criteria for ever running ads",
   "Create source tags/links for your first 5 partners and verify a test lead carries the right tag"
  ]
 },
 {
  "id": "module-6",
  "title": "Module 6 — Capture and Nurture: The Follow-Up Machine",
  "lessons": [
   {
    "title": "6.1 Capture",
    "point": "One front door for every channel; every form and inbound 'Ready To Go' text lands in Supabase/CRM with source, tags, keyword, and consent timestamp (Lesson 3.12). Useful Muse/Ace prompt: 'Ace, audit my capture: submit a test lead through every form and a test Ready To Go text, and show me the Supabase row, Brevo tag, welcome email, and confirmation text for each, flagging any missing source, tag, or consent field.' Test a lead end to end yourself as well — trust, then verify."
   },
   {
    "title": "6.2 Orders and buyer tags stay automatic",
    "point": "The Stripe webhook is the source of truth for payment: paid orders update Supabase and apply Brevo buyer tags (book/audio/upsell); refunds/chargebacks update status and remove access/tags. If you are hand-editing buyer status, the automation is broken — fix the webhook."
   },
   {
    "title": "6.3 The 7-email book nurture sequence",
    "point": "Teach, story, invite — loaded in Brevo and tested. Buyers and non-buyers get different next steps: buyers toward a conversation, non-buyers back to the book."
   },
   {
    "title": "6.4 Text confirmation and SMS/DM follow-up cadence",
    "point": "Every inbound 'Ready To Go' opt-in gets an immediate confirmation text (thanks, who you are, what happens next, book/next-step link, msg & data rates may apply, STOP/HELP), then short, helpful follow-ups inside the window you promised. Consent and source logged in Supabase/CRM, opt-outs honored immediately and permanently for marketing texts, no texting without opt-in, no purchased/scraped numbers. Review opt-outs weekly: a rising STOP rate means your follow-up is too much, too salesy, or too slow."
   },
   {
    "title": "6.5 Long-term nurture: the monthly touch",
    "point": "Stay top of mind for 12+ months."
   },
   {
    "title": "6.6 Pipeline stages and daily CRM hygiene",
    "point": "New → contacted → conversation → book buyer → qualified → handed off → RYU-enrolled. If it is not in the CRM, it did not happen. Notes same day, next step always dated. Only RYU moves someone to 'enrolled' — you record their confirmation, you do not assume it."
   }
  ],
  "checklist": [
   "Send a test lead through your funnel end to end and confirm the Supabase record, source, and consent fields",
   "Run a test purchase and refund; confirm order status and Brevo buyer tags update automatically via webhook",
   "Load the 7-email sequence in Brevo and test it",
   "Text 'Ready To Go' to your own number; confirm the confirmation text, logging, and STOP handling",
   "Set your follow-up cadence calendar",
   "Draft your first monthly value email",
   "Review your pipeline until there are zero stale leads"
  ]
 },
 {
  "id": "module-7",
  "title": "Module 7 — Conversations: Discovery, Objections, Handoff",
  "lessons": [
   {
    "title": "7.1 The discovery conversation framework",
    "point": "Situation → concern → education → next step."
   },
   {
    "title": "7.2 Qualification: fit for the next step, not a financial plan",
    "point": "Qualify on basics only: they own a home with a mortgage, interest cost is a real concern, they want education and a next step, decision-makers can be part of the conversation, and they consent to be contacted/introduced. Do not assess credit or affordability, do not collect bank logins, account numbers, or sensitive documents, and do not tell them whether they qualify for anything — that determination belongs to RYU in its own process."
   },
   {
    "title": "7.3 The five objections",
    "point": "'Too good to be true,' cost, spouse, timing, and 'my bank said…' — answered with education and honesty, never with a bigger promise."
   },
   {
    "title": "7.4 Booking and handing off to Replace Your University, step by step",
    "point": "(1) Confirm fit with the qualification checklist. (2) Get explicit consent to share their name, contact details, and brief notes with Replace Your University. (3) Disclose your role: 'I am an educator and connector, not your lender or financial advisor, and I may receive compensation from Replace Your University if you enroll.' (4) Submit the handoff through the official RYU intake link/channel issued to you — placeholder until issued: [RYU INTAKE LINK/CHANNEL]; never invent a link or send homeowner details anywhere else. (5) Book the intro/next-step call exactly as RYU instructs. (6) Send the homeowner a confirmation text and email: date/time, who will contact them, and what happens next. (7) Log the handoff in your CRM the same day: source, date, consent, status. (8) Follow up same-day after the scheduled step, and run the no-show rescue sequence if needed. RYU then works directly with the homeowner and decides enrollment."
   },
   {
    "title": "7.5 What not to promise at handoff",
    "point": "Never promise enrollment or acceptance by RYU, a payoff date, an amount saved, any RYU price/term/guarantee beyond RYU's own written terms, or a timeline for results. If asked, say: 'Replace Your University will walk through their process and terms with you directly, and you decide.' Your $1,000 is between you and RYU — it is never a reason to pressure a homeowner, and the compensation disclosure in Step 3 is not optional."
   },
   {
    "title": "7.6 The back-end pay: $1,000 per enrolled homeowner, weekly",
    "point": "You earn $1,000 for each homeowner who enrolls through Replace Your University, and RYU pays weekly. No enrollment, no $1,000 — book sales and handoffs alone do not trigger it. Payment is conditional on actual enrollment, your good standing, and RYU's written terms; confirm in writing how cancellations/refunds, payout method, tax forms, and pay-week cutoffs are handled rather than assuming. This is conditional compensation, not guaranteed income: your results depend on activity, qualification quality, and homeowner decisions."
   },
   {
    "title": "7.7 Tracking enrollments and reconciling weekly pay",
    "point": "Keep an enrollment tracker: homeowner (initials/ID), handoff date, RYU status, enrollment date as confirmed by RYU, expected $1,000, pay week, amount and date received, and any discrepancy and its resolution. Reconcile every week against RYU's report/payment; raise mismatches promptly with your records attached. Keep payout records for taxes."
   },
   {
    "title": "7.8 After the call",
    "point": "Same-day notes, follow-up, and the no-show rescue sequence."
   }
  ],
  "checklist": [
   "Save/print your framework card",
   "Complete the qualification checklist on a mock lead, including consent and what you will not collect",
   "Pass the five objection roleplays",
   "Rehearse the full RYU handoff end to end: consent → disclosure → official intake → confirmation text/email → CRM log → follow-up",
   "Save your 'never promise' and compensation-disclosure scripts with your call notes",
   "Build the enrollment tracker (handoff → RYU-confirmed enrollment → expected $1,000 → weekly pay received) and confirm your RYU payout/tax onboarding in writing",
   "Load your no-show follow-up templates"
  ]
 },
 {
  "id": "module-8",
  "title": "Module 8 — The Operating System: Numbers and Weekly Rhythm",
  "lessons": [
   {
    "title": "8.1 The numbers that matter, front end and back end",
    "point": "Front end: touches, conversations, book sales, add-on/upsell sales and attach rate, gross and net after processor fees/refunds. Back end: calls booked, qualified handoffs, RYU-confirmed enrollments, $1,000 payouts expected vs. received. Front-end sales and back-end enrollments are both conditional results — activity is the input you control."
   },
   {
    "title": "8.2 The MPS week",
    "point": "Time blocks that produce pipeline: daily touches/follow-ups and the book offer first, content second, admin last. A week with no daily sales activity is a week with no front-end income, whatever the funnel looks like."
   },
   {
    "title": "8.3 Weekly reconciliation",
    "point": "Once a week, tie out the money: Stripe payouts vs. Supabase orders vs. scorecard net; enrollment tracker vs. RYU's weekly payment. Investigate every mismatch while it is small, and file records for taxes."
   },
   {
    "title": "8.4 Reading your funnel",
    "point": "Diagnose by stage, not by mood: traffic without sales is an offer/page problem; sales without conversations is a follow-up problem; handoffs without enrollments is a qualification/expectation problem to review honestly — never fix it by promising more."
   },
   {
    "title": "8.5 The 30/60/90 review",
    "point": "Next-phase plan based on your numbers. Keep the dated activity log complete through day 90 and beyond: it is your business record and, if you ever claim it, the documentation the guarantee conditions require (all modules + checklist complete, 90 days of documented active application, no income earned, request it within 90 days of completing the course)."
   }
  ],
  "checklist": [
   "Set up the scorecard (front-end sales/net + back-end handoffs/enrollments/payouts) and log your baseline week",
   "Adopt the weekly calendar template with daily sales activity blocked first",
   "Complete your first weekly reconciliation: Stripe/Supabase/scorecard and enrollment tracker/RYU pay",
   "Complete your first funnel review",
   "Submit your 90-day review to yourself and set the next phase; confirm your activity log is complete and dated"
  ]
 },
 {
  "id": "module-9",
  "title": "Module 9 — Graduation: Certification and What Is Next",
  "lessons": [
   {
    "title": "9.1 Asset audit",
    "point": "Verify profiles, GitHub Pages site and domain/HTTPS, Supabase leads/orders/auth, Brevo sequences and buyer tags, Stripe checkout/upsell/webhook with a fresh test purchase and refund, 'Ready To Go' text confirmation and STOP handling, CRM pipeline, and both trackers (sales backend and enrollments/weekly pay). Confirm every account is owned by you (including after a Done For You handover: repo, Supabase, Brevo, Stripe, domain, text number in your name, agency build access removed or intentionally kept), your signed resell-rights acknowledgment is on file, and your pages still carry the required disclaimers with no guarantee or unauthorized endorsement language."
   },
   {
    "title": "9.2 Final roleplay assessment",
    "point": "Discovery, objection, and disclosure, live — including educator/connector-not-lender positioning, compensation disclosure, and refusing to promise enrollment, savings, or payoff dates."
   },
   {
    "title": "9.3 Guarantee conditions, restated",
    "point": "Complete all modules and the completion checklist, actively apply the training for 90 days with documented activity, and if you earned no income from applying it, request the $100 enrollment refund within 90 days of completing the course, with documentation, by email to hello@mortgagefreemovement.com or live chat on this site; approved refunds return to the original payment method within 10 business days. The guarantee is that conditional refund only — never a guarantee of income, sales, enrollments, or payoff timelines."
   },
   {
    "title": "9.4 Ongoing training and community rhythm",
    "point": "Office hours, updates, compliance refreshers. RYU terms, intake process, and payout details can change — work from RYU's current written terms, not memory."
   },
   {
    "title": "9.5 Mentoring the next MPS (optional)",
    "point": "Teach-back as leadership — including teaching the compliance boundaries, not just the sales activity."
   }
  ],
  "checklist": [
   "Sign off your asset audit checklist, including a fresh end-to-end test purchase, delivery, confirmation text, and refund",
   "Pass the final roleplay rubric",
   "Confirm in writing: official RYU intake channel, payout method/schedule for the weekly $1,000-per-enrollment pay, and tax onboarding",
   "File your completed modules/checklist record and dated 90-day activity log where you can produce them",
   "Subscribe to the training calendar",
   "Write your next-90-days plan with daily sales activity and handoff targets"
  ]
 }
];

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return json({ ok: false, error: "Please sign in." }, 401, origin);
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const userRes = await fetch(url + "/auth/v1/user", { headers: { apikey: anon, Authorization: "Bearer " + token } });
  if (!userRes.ok) return json({ ok: false, error: "Your session has expired. Please sign in again." }, 401, origin);
  const user = await userRes.json().catch(() => ({}));
  const email = String(user.email || "").toLowerCase();
  if (!email) return json({ ok: false, error: "Please sign in." }, 401, origin);

  const client = db();
  const { data: access } = await client.from("course_access").select("status, course").eq("email", email).maybeSingle();
  if (!access || !["active", "test"].includes(access.status)) {
    return json({ ok: false, error: "This account does not have course access yet. Enroll with this same email address, or contact hello@mortgagefreemovement.com.", code: "no_access" }, 403, origin);
  }
  // Link the auth user id on first successful entry.
  await client.from("course_access").update({ user_id: user.id, updated_at: new Date().toISOString() }).eq("email", email);

  // Lesson completions live in course_progress alongside module completions:
  // module rows use "module-N", lesson rows use "lesson-N-M" (same id as the
  // lesson video). Module completion rolls up from its lessons both ways.
  const lessonIdOf = (lesson: { id?: string; title: string } | string) => {
    if (typeof lesson === "object" && lesson.id) return lesson.id;
    const title = typeof lesson === "string" ? lesson : lesson.title;
    const m = /^(\d+)\.(\d+)/.exec(title || "");
    return m ? `lesson-${m[1]}-${m[2]}` : "";
  };
  const moduleLessons = new Map<string, string[]>();
  const lessonModule = new Map<string, string>();
  for (const mod of MODULES as { id: string; lessons: { id?: string; title: string }[] }[]) {
    const ids = mod.lessons.map((l) => lessonIdOf(l)).filter(Boolean);
    moduleLessons.set(mod.id, ids);
    ids.forEach((id) => lessonModule.set(id, mod.id));
  }
  const nowIso = () => new Date().toISOString();
  const markRows = async (ids: string[]) => {
    if (!ids.length) return;
    await client.from("course_progress").upsert(
      ids.map((id) => ({ email, user_id: user.id, module_id: id, completed_at: nowIso() })),
      { onConflict: "email,module_id" },
    );
  };
  const clearRows = async (ids: string[]) => {
    if (!ids.length) return;
    await client.from("course_progress").delete().eq("email", email).in("module_id", ids);
  };

  // A lesson can only be marked complete once the tracker confirms this
  // member actually watched its video in full (>=95%).
  const NO_VIDEO_LESSONS = new Set<string>([]);
  const watchedComplete = async (ids: string[]) => {
    const need = ids.filter((id) => !NO_VIDEO_LESSONS.has(id));
    if (!need.length) return true;
    const { data } = await client.from("video_progress")
      .select("video_id").eq("email", email).eq("completed", true).in("video_id", need);
    return (data ?? []).length >= need.length;
  };
  let reject: string | null = null;

  if (req.method === "POST") {
    let body: Record<string, unknown> = {};
    try { body = await req.json(); } catch { /* fall through to read */ }
    const moduleId = clean(body.module_id, 40);
    const lessonId = clean(body.lesson_id, 40);
    if (body.action === "complete_lesson" && lessonModule.has(lessonId)) {
      if (!(await watchedComplete([lessonId]))) {
        reject = "Watch the lesson video in full before marking it complete.";
      } else {
      await markRows([lessonId]);
      // Roll up: module completes when every lesson in it is complete.
      const modId = lessonModule.get(lessonId) as string;
      const siblings = moduleLessons.get(modId) ?? [];
      const { data: rows } = await client.from("course_progress")
        .select("module_id").eq("email", email).in("module_id", siblings);
      if ((rows ?? []).length >= siblings.length) await markRows([modId]);
      }
    } else if (body.action === "uncomplete_lesson" && lessonModule.has(lessonId)) {
      await clearRows([lessonId, lessonModule.get(lessonId) as string]);
    } else if (body.action === "complete" && moduleLessons.has(moduleId)) {
      // Module check unlocks only when every lesson video was watched in
      // full; then it also marks its lessons so progress stays in sync.
      if (!(await watchedComplete(moduleLessons.get(moduleId) ?? []))) {
        reject = "Complete every lesson in this module before checking it off.";
      } else {
        await markRows([moduleId, ...(moduleLessons.get(moduleId) ?? [])]);
      }
    } else if (body.action === "uncomplete" && moduleLessons.has(moduleId)) {
      await clearRows([moduleId, ...(moduleLessons.get(moduleId) ?? [])]);
    }
  }

  // Retroactive credit: lessons whose video the tracker already recorded as
  // fully watched count as complete, even if finished before this shipped.
  const { data: watched } = await client.from("video_progress")
    .select("video_id").eq("email", email).eq("completed", true).like("video_id", "lesson-%");
  const watchedIds = (watched ?? [])
    .map((r: { video_id: string }) => r.video_id)
    .filter((id: string) => lessonModule.has(id));
  if (watchedIds.length) {
    await markRows(watchedIds);
    for (const modId of new Set(watchedIds.map((id) => lessonModule.get(id) as string))) {
      const siblings = moduleLessons.get(modId) ?? [];
      const { data: rows } = await client.from("course_progress")
        .select("module_id").eq("email", email).in("module_id", siblings);
      if ((rows ?? []).length >= siblings.length) await markRows([modId]);
    }
  }

  const { data: progress } = await client.from("course_progress").select("module_id, completed_at").eq("email", email);
  const doneIds = (progress ?? []).map((p: { module_id: string }) => p.module_id);
  return json({
    ok: !reject, ...(reject ? { error: reject } : {}),
    email, access_status: access.status,
    course: "Remote MPS Certification Training + Launch Kit",
    modules: MODULES,
    completed: doneIds.filter((id: string) => moduleLessons.has(id)),
    completed_lessons: doneIds.filter((id: string) => lessonModule.has(id)),
  }, reject ? 409 : 200, origin);
});
