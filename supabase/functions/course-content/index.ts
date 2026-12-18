// Gated course content for Remote MPS Certification Training + Launch Kit.
// Lesson 3.1: students recognize Larry's book page; theirs will look very
// similar with their name/domain/links, built for them by Muse.
// Larry grants MPSs resell rights to The FLIP Method - eBook, the add-on(s) incl. The FLIP Method - Audiobook, and the
// The FLIP Method - Companion Course upsell — not this MPS training course, sold through the MPS's OWN Stripe account, keeping 100% of
// front-end sale prices before processor fees, refunds, and taxes (terms
// summary in Lesson 0.8; final legal terms govern). Orientation Lesson 2 (0.1) is the
// optional 'Done For You' agency setup offer ($67 one-time; checkout in Lesson 0.1 — set by
// Larry]) for non-technical MPSs. Back end unchanged: $1,000 per homeowner
// enrolled through Replace Your University, paid weekly by RYU. All earnings
// are conditional; nothing here guarantees sales, income, or payoff results.
import { clean, cors, db, esc, json } from "../_shared/http.ts";
import { sendEmail } from "../_shared/brevo.ts";
import { base64, certificatePdf } from "../_shared/certificate.ts";

const MODULES = [
 {
  "id": "module-0",
  "title": "Orientation — You Are Opening a Business",
  "lessons": [
   {
    "id": "lesson-orientation-welcome",
    "title": "Welcome — your tour of the training",
    "point": "Welcome in — I'm Debra, your guide through every lesson. This tour shows you what you are building (a faceless business: position The FLIP Method book as the front door, make conditional front-end product sales, $1,000 per homeowner who qualifies and enrolls with our preferred partner on the back end), how the classroom works (modules and lessons on the left, video and notes on the right, mark each lesson complete and watch your progress bar move, checklist at the end of every module), and what is coming: Orientation (your build decision, how you get paid, your first 7 days, the guarantee, tools, resell rights), Module 1 Foundations, Module 2 Positioning: Position the Book, Stay Faceless, Module 3 Your Accounts, Muse Builds Everything, Test Green, Launch — including joining Replace Your University in the partner step and, immediately after joining RYU, joining the RYU Partner Community and direct-messaging Larry Beacham — Module 4 Classifieds First and Faceless Content, Module 5 Partner Placements (written and link only), Module 6 Buyer Capture and Nurture: Day 1 delivery, 30 days of buyer email, then at least twice weekly, closing with your RYU back office walkthrough, Module 7 Run the Business, and Module 8 Graduation: Certification and System Audit. YOUR FINISH LINE: Larry’s actual Certified MPS certificate is shown below this video — yours will look just like it, with your name on it. Final Lesson 8.5 stays locked while you work; complete every lesson above it and that section automatically opens. Then enter your full name exactly as you want it printed and your personalized PDF certificate is emailed to your account email. Picture that email arriving — then keep going, lesson by lesson. Start today: finish Orientation, make your build decision, start your dated activity log, and block your calendar. You are never alone — Debra is here now, and Larry becomes reachable in the Partner Community as soon as you join RYU in Module 3."
   },
   {
    "id": "lesson-orientation-agency",
    "title": "Done For You agency setup — optional ($67)",
    "point": "Agency setup is NOT required. Module 3 walks you through setting up your accounts yourself, then gives you the exact prompts so your own Muse builds and tests everything for you. This optional Done For You offer is for MPSs who are scared of the tech, are non-technical, or would rather leverage their time selling than configuring accounts, DNS, and webhooks. For a one-time $67, Larry's agency builds your book-site funnel for you on your own accounts: an exact clone of Larry’s standard setup installed on your own structure — your GitHub, Supabase, Brevo, Stripe, and domain or free GitHub Pages address — edited with your details. It is not a subdomain of Larry’s site and does not depend on Larry’s accounts: your business stands on its own. No custom redesign, copy, pricing, or features: sales/book page, checkout and upsell wired to your own Stripe (The FLIP Method - eBook $4.99, The FLIP Method - Audiobook add-on $12, The FLIP Method - Companion Course upsell $37), your QR code added to Larry's clean no-QR book edition and checkout/access/course next steps carrying your RYU appointment link, email and delivery setup in Brevo, buyers/orders in Supabase, Debra live chat, privacy/terms pages, and publishing on your domain or a free GitHub Pages address. Everything is tested end to end before handover — test purchase, delivery emails, buyer capture, chat, and a test refund — so your site goes live working, with no issues left for you to debug. You own every account and keep 100% of your front-end sales before processor fees, refunds, and taxes; access is by invite/collaborator only and you never send passwords. Stripe identity, bank, and tax verification can only be completed by you. What it does not include: your daily activity, content, ads or ad spend, lead generation, ongoing edits after handover unless separately agreed in writing, third-party fees (domain, email, Stripe/processor fees, taxes), or any guarantee of sales, income, enrollments, or payoff results. HOW IT WORKS: use the checkout button below this video to purchase first. Right after payment you land on a thank-you page requesting your full details — complete that short intake form (your details, domain/address choice, RYU appointment link, and account invite status — never logins or passwords) and your order enters our queue. Larry is notified on payment and again when your intake arrives. Once your intake, account invites, verified RYU link, and Stripe activation are complete, allow up to 2 business days for completion — you will receive an email when your site is ready, with your live link. Nothing goes live and no DNS changes without your approval. If you would rather build it yourself, skip this lesson and go to Module 3 — either path leads to the same business. Pick the one you will actually finish, and do not stall in between. Refund policy: once your site has been built, the $67 fee is non-refundable, because custom setup work has been performed specifically for your business and accounts, and that completed work cannot be returned or resold."
   },
   {
    "title": "0.2 Mindset: welcome to the mindset of freedom",
    "point": "This lesson is coaching, not mechanics: get mentally ready for success before the tactics. Two people can get the same training and tools — the one who builds a business is rarely more talented; they follow through. Name what is coming: fear (what if it does not work for me), doubt (who am I to do this), overwhelm, impatience, and comparison. None of it means you are on the wrong path; it means you are on a real one. Courage is not the absence of fear — it is action with the fear still in the room. Calm mind. Clear next step. Repeat. Do not let this be one more thing that never gets set up or finished because you got scared or lazy: scared is a feeling, lazy is a choice. Real entrepreneurs who want their freedom feel the same stuff, push it aside, and keep their word to themselves first. Your four anchors for hard days: remember your why (write it down), shrink the step until it is doable, no zero days, and ask for help before you stall — Larry and Debra are here. An employee waits to feel ready; an owner moves, then learns. Commit out loud: I will finish what I start. I will do the next step today. I will not quit on a feeling. Then write your why and weekly hours, block your calendar, and go to the next lesson."
   },
   {
    "id": "lesson-orientation-ryu",
    "title": "Meet Replace Your University — your preferred partner",
    "point": "Replace Your University (also known publicly as Replace Your Mortgage) is the preferred partner behind your back end. It was founded by Michael Lush, who spent 17 years in the mortgage industry, tried to prove this cash-flow strategy wrong, then used it on his own mortgage before teaching it. The company reports 10,000+ homeowners served and an A+ BBB rating; Do not publish partner track-record numbers in your marketing unless you have current written substantiation. What they do: a personalized cash-flow strategy — not extra payments — helping qualified homeowners use money they already earn more efficiently, with education, community, and a researched bank list (fewer than 100 of thousands interviewed meet their standards). YOUR ACCOUNT: you will set up your own Replace Your University partner account; your unique partner link is connected into your system and inside your book, so every homeowner who takes the next step tracks back to you for back-end sales. THE TOUR: (1) the homeowner completes a form from your book; (2) if qualified, they book a discovery specialist who deep-dives their situation and gives a projected payoff timeline and interest savings; (3) an enrollment specialist explains the full RYU program, answers questions, and takes payment. Once payment is made and the homeowner onboards, you earn $1,000 commission per homeowner, paid weekly — not per lead, book sale, or appointment, and never guaranteed. TAKE THE JOURNEY YOURSELF: if you are a homeowner, go through the process so you understand it from the inside; if you qualify, the partner can project a timeline for your situation; no payoff date or savings amount is promised. Use the button below this video to take that step through Larry's link."
   },
   {
    "title": "0.3 How the pieces fit — and the site you are copying",
    "point": "Larry's front end brings people in, this course trains you, and you then build your own version of Larry's book site — the root mortgagefreemovement.com model — using Muse (Module 3), or Larry's agency builds it for you (Orientation Lesson 2). The FLIP Method book educates motivated homeowners and produces your daily front-end sales under your resell rights (Lesson 0.8), the homeowner companion-course upsell ($37) is also yours to resell through your own Stripe; this MPS training course itself is not yours to resell, and qualified homeowners are handed into the Replace Your University process for the back end."
   },
   {
    "title": "0.4 How you get paid — front end and back end",
    "point": "Front end (product sales, paid through your own Stripe on its payout schedule): under Larry's resell-rights grant (Lesson 0.8), sell The FLIP Method - eBook ($4.99), add-ons/upsells — The FLIP Method - Audiobook add-on $12, other add-ons/upsells at prices you set — and The FLIP Method - Companion Course as the upsell at $37, all through your own Stripe checkout (Module 3). You keep 100% of the sale price, before Stripe/processor fees, refunds/chargebacks, taxes, and your tool/ad costs. Back end: $1,000 for each homeowner who enrolls through Replace Your University, paid weekly by RYU. The $1,000 is not paid for a lead, a book buyer, a homeowner companion-course buyer, a booked call, or a handoff that does not enroll. Both sides are conditional on your activity, buyer/homeowner decisions, RYU acceptance/enrollment, and RYU's written terms; complete any RYU payout/tax onboarding exactly as RYU directs and confirm payout details in writing. Nothing in this course guarantees sales, income, enrollments, or payoff results."
   },
   {
    "title": "0.5 Your first 7 days, hour by hour",
    "point": "Day 1: watch Orientation Lesson 2 and make your build decision — Done For You ($67) or DIY with Muse. DIY path, Days 1–7: work Modules 1–2 to get your homeowner message and your why clear; meet Muse and redeem code BRCJL1 within 48 hours of joining; create your own accounts in Module 3 order — domain, GitHub, Supabase, Brevo, Stripe, and your Replace Your University partner account; paste the master prompt so Muse builds everything on your accounts; test until every box in the test-until-green gate passes; and launch only on your explicit go. DFY path: complete the $67 checkout and intake form, create the accounts the agency needs invited access to, and approve drafts as they come — while you work Modules 1, 2, 4, and 5 so your positioning and placements are ready when your site is handed over. Either way, you stay faceless: you position the book as the front door, and the book, site, email, chat, and partner handle the homeowner from there."
   },
   {
    "title": "0.6 The guarantee, in plain terms — and what it is not",
    "point": "Guarantee conditions: complete all modules and the completion checklist, then actively apply the training for 90 days with documented activity. If you have earned no income from applying it, you may request a full refund of your $100 enrollment within 90 days of completing the course, by emailing hello@mortgagefreemovement.com or using live chat on this site with your documentation; approved refunds go back to your original payment method within 10 business days. It is a conditional refund of the enrollment fee — it is not a guarantee of income, earnings, sales, enrollments, or any mortgage payoff timeline, and the Done For You fee, if you chose it, follows its own policy: once your site has been built, the $67 fee is non-refundable, because custom setup work has been performed specifically for your business and accounts and that completed work cannot be returned or resold. The current terms page controls if wording ever differs, so keep your activity log from day one."
   },
   {
    "title": "0.7 Tools and account setup",
    "point": "Keep Orientation light: you do not need a phone for this business, and you will not be calling, texting, or directly contacting homeowners. This is faceless by design — you position The FLIP Method book, the book educates the homeowner, and Replace Your University's specialists handle every homeowner conversation. For now, in Module 3 you first meet Muse and enroll with Larry's code BRCJL1 (redeem within 48 hours), then you personally set up every other account — domain, GitHub, Supabase, Brevo, Stripe, and your RYU partner account — following the enrollment videos. Muse does not open accounts; it connects by secure invite afterward to build your site. Three ground rules: every account stays in your own name and email, two-factor authentication goes on, and you never share passwords or secret keys with anyone — invite/collaborator access only. That is the whole checklist for Orientation. Finish the module, then let Module 3 handle the setup."
   },
   {
    "title": "0.8 Resell rights terms — summary (final legal terms govern)",
    "point": "TERMS SUMMARY — read this before you list anything for sale. This lesson summarizes the resell-rights terms in plain language; it is not the legal agreement. The final written legal terms Larry issues govern, and if this summary and those terms ever differ, the legal terms control. (1) WHAT YOU MAY RESELL: Larry grants you, as an enrolled MPS in good standing, the right to resell The FLIP Method - eBook, the authorized add-on(s) (for example The FLIP Method - Audiobook), and The FLIP Method - Companion Course as the upsell ($37). You do not receive rights to resell, share, or sublicense this Remote MPS Certification Training + Launch Kit. Sell the authorized homeowner offers using the sales model taught here — your own version of the root mortgagefreemovement.com book site, built by you with Muse or for you under Done For You. (2) YOUR STRIPE, YOUR 100%: all resales run through your OWN Stripe account (and your own GitHub, Supabase, Brevo, domain). You keep 100% of front-end sale prices — book, add-ons/upsells, and homeowner companion course — before Stripe/processor fees, refunds/chargebacks, taxes, and your own costs. Larry does not take a cut of your front-end sales, and Larry is not responsible for your fees, refunds, taxes, or customer service on your sales. (3) PRICES: sell The FLIP Method - eBook at $4.99 and The FLIP Method - Audiobook add-on at $12 as taught; further add-ons/upsells at prices you set [SET YOUR PRICE]; The FLIP Method - Companion Course upsell at $37. Do not change the book, audio, or homeowner companion-course prices unless Larry confirms a change in writing. (4) NO ENDORSEMENT CLAIMS: you may state factually that you are a Remote MPS / Remote Mortgage Payoff Specialist trained through this course and that the book and homeowner companion course are Larry's materials you are authorized to resell. You may not claim that Larry, Mortgage Free Movement, or Replace Your University endorses you, your business, your prices, or your results beyond that authorized statement, and you may not use their names, logos, or likenesses in ads or pages except as the legal terms expressly allow. (5) NO GUARANTEES, EVER: you may not guarantee income, earnings, book or homeowner companion-course sales, homeowner enrollments, savings, or any mortgage payoff date or amount — to buyers, homeowners, or recruits. Every earnings or results statement must carry a clear conditional disclaimer: results depend on daily activity, buyer/homeowner decisions, and (for the back end) actual RYU enrollment. (6) COMPLIANCE AND DISCLAIMERS REQUIRED: your pages, checkout, emails, and posts must carry the required disclaimers (education only; not a lender/broker/licensed financial advisor unless you hold that license; no guaranteed payoff or income; compensation disclosure where required, including that you may be compensated if a homeowner enrolls through RYU), plus working privacy, terms, refund, and contact pages. You are responsible for your own marketing compliance, email consent (checkout consent for purchasers and honoring opt-outs/unsubscribes), platform rules, and taxes. (7) NO SUBLICENSING: your resell rights are yours alone. You may not resell, transfer, rent, or sublicense the resell rights themselves, sell 'master resell rights,' give the book, add-on, or homeowner companion-course files away free as a lead magnet unless Larry authorizes it in writing, or enroll others as resellers — unless Larry gives you prior written permission for that specific arrangement. No buyer receives rights to this MPS training course from you, because you have no right to sell, share, transfer, or sublicense it. (8) BACK END UNCHANGED: resell rights do not change the back end. You still earn $1,000 for each homeowner who actually enrolls through Replace Your University, paid weekly by RYU, under RYU's written terms — not per lead, book sale, homeowner companion-course sale, call, or handoff, and never guaranteed. (9) REVOCATION FOR MISUSE: Larry may suspend or revoke your resell rights (and course access) for misuse — including guarantee/income/payoff claims, false endorsement claims, sublicensing, spam or non-consented email, selling altered or pirated copies, or other breaches of the legal terms or compliance rules. If rights are revoked, you must stop selling and remove the offers as directed; sales already completed through your Stripe remain your responsibility for delivery, refunds, and taxes. (10) OWNERSHIP: the book, add-ons, homeowner companion-course content, MPS training content, and brand remain Larry's (or the respective owners') intellectual property; resell rights are a license to sell, not ownership. Do not edit the book or homeowner companion-course content and present it as the original, and do not remove copyright or disclaimer notices. If any part of this summary is unclear, ask before you sell — 'I did not know' does not cure a guarantee claim or an unauthorized sublicense."
   }
  ],
  "checklist": [
   "Watch the Welcome tour (Orientation Lesson 1) and mark it complete",
   "Watch Orientation Lesson 2 and record your decision: Done For You ($67 one-time, checkout below the video, then the intake form) or DIY with Muse in Module 3 — no stalling between paths",
   "If DFY: complete the intake form and provide accounts (invited access, never passwords), domain, activated Stripe, business info, and your approval contact; your timeline is confirmed after intake and account access are complete",
   "Meet Replace Your University in Orientation and note the order: your actual RYU partner enrollment is the Module 3 partner step; immediately after joining RYU there, join the RYU Partner Community and DM Larry. If you are a homeowner, you may also take the homeowner journey yourself",
   "Write your 90-day 'why' and your weekly hours commitment",
   "Draw your funnel from the template in the lesson, labeling front-end sales vs. the RYU back end, and mark which site you are modeling: the root mortgagefreemovement.com book site",
   "Save the one-page compensation summary: resell The FLIP Method - eBook, The FLIP Method - Audiobook, and The FLIP Method - Companion Course through your own Stripe — not this MPS training, keep 100% front end before fees/taxes; $1,000 per RYU-enrolled homeowner, paid weekly by RYU; nothing guaranteed",
   "Read Lesson 0.8 and sign/date your resell-rights acknowledgment: own accounts only, no endorsement claims beyond what is authorized, no income/payoff guarantees, disclaimers required, no sublicensing without Larry's prior written permission, revocable for misuse; final legal terms govern",
   "Block your calendar and complete the Day 1–7 checklist",
   "Note the accounts you will open just in time in Module 3 (Muse, GitHub, Supabase, Brevo, Stripe, domain) — no phone or homeowner contact needed; Lesson 3.3 walks through setup later",
   "Start your dated activity log today — it is your guarantee documentation"
  ]
 },
 {
  "id": "module-1",
  "title": "Module 1 — Foundations: The Interest Problem and Your Faceless Lane",
  "lessons": [
   {
    "title": "1.1 How mortgage interest really works",
    "point": "WELCOME TO MODULE 1 — FOUNDATIONS: THE INTEREST PROBLEM AND YOUR FACELESS LANE. This module covers how mortgage interest really works, what The FLIP Method teaches, your faceless role, and the compliance lines you never cross. Lesson 1.1 starts with the problem itself. Learn this for your own understanding, so you can position the book accurately and create honest content around it — not so you can explain it to a homeowner yourself. Most homeowners have never looked at the Total of Payments or TIP (Total Interest Percentage) on their loan documents, and many do not realize how much of each early payment goes to interest rather than principal, or how the interest portion changes over the life of the loan. Understand the basics well enough to recognize the problem the book addresses: a homeowner can pay on time for years and still send a very large share of their money to interest. That understanding shapes everything you publish — the headline on your book page, the angle of a post or short video, the words you use to describe who the book is for. The book itself does the educating. Your job is to position that education where a motivated homeowner can find it, accurately and without exaggeration, and let the book, the site, and the built-in next steps carry it from there."
   },
   {
    "title": "1.2 What The FLIP Method teaches",
    "point": "Read the book and know what is actually in it, chapter by chapter, so everything you publish about it is true. You are positioning this book as the front door for a motivated homeowner who wants to understand payoff options; timelines/savings vary and are not promised, so your page copy, posts, and short content should describe the book's real contents: how mortgage interest really works, why the standard path costs so much, and the cash-flow strategy the book lays out for the right homeowner. When you know the book, you can write an honest book page, choose content angles that match its chapters, and point to the right chapter in a post without inventing claims the book never makes. You never need to summarize it live for anyone — the book educates the homeowner, your site presents the offer, and the next steps built into the funnel lead qualified homeowners onward. Know the book, position the book, and let the book do the teaching."
   },
   {
    "title": "1.3 Your role — position the book, stay faceless",
    "point": "Your role is faceless by design: you position The FLIP Method book where motivated homeowners can find it, and the system does the rest. The book educates the homeowner. Your book site presents the offer and takes the order. On-site chat and email answer the routine questions and deliver what was purchased. The built-in next steps lead qualified homeowners to our preferred partner, whose own specialists handle every homeowner conversation from there. You are not a lender, broker, loan officer, or licensed advisor, and you never present yourself as one unless you hold that license. You do not take loan applications, collect sensitive financial documents, quote rates or terms, or decide eligibility — the partner runs its own process and makes its own enrollment decision directly with the homeowner. There is no chasing friends and family, no talking to strangers, no cold calling, and no direct selling in this model. You position the front door, you watch the journey through your dashboards, and you earn on the front end when the book sells and on the back end when a homeowner enrolls through the partner."
   },
   {
    "title": "1.4 Compliance from day one",
    "point": "Because your marketing is published content — a book page, posts, short videos, emails — compliance lives in what you publish. No guaranteed payoff dates, savings amounts, enrollment, or income claims, for homeowners or for yourself, anywhere in your copy. Keep the required disclosures where a homeowner will actually see them: on the book page, at the offer and checkout, and at the next step that leads to our preferred partner, including the disclosure that you may receive compensation if a homeowner enrolls through the partner. The same rules bind your resell marketing (Lesson 0.8): no claim that Larry, Mortgage Free Movement, or the partner endorses you or your results beyond what is authorized, no sublicensing your resell rights, and conditional-earnings language on every earnings statement. Before anything goes live, read it once as a regulator would: every claim conditional, every disclosure visible, nothing promised that is not in writing from the source."
   },
   {
    "title": "1.5 What never to promise",
    "point": "Never promise, in any page, post, video, or email: a payoff date or an amount saved; that our preferred partner will accept or enroll any particular homeowner; any price, term, or guarantee on the partner's behalf beyond the partner's own written terms; that the book alone will produce a result; or that front-end sales or $1,000 enrollments are typical or guaranteed for any MPS. If it is not in writing from the source, it does not go in your copy — the honest line is that the details are determined in the next step, and the funnel's next step is where the homeowner gets them. This protects the homeowner, protects you, and keeps your positioning clean: the book is the front door, the interest problem is real, and the next step decides the rest."
   }
  ],
  "checklist": [
   "Read The FLIP Method and complete the book summary worksheet, so your positioning and content describe the book accurately",
   "Write down, in your own words, how mortgage interest and TIP work — for your positioning and content, not for explaining to homeowners",
   "Sign the role-boundaries checklist (you position the book and stay faceless; you are not a lender, broker, or licensed advisor)",
   "Save the required disclosure language — including the partner compensation disclosure — where it will appear on your book page, at checkout, and at the partner next step",
   "Save the 'never promise' list next to your content and page-copy drafts, and check every draft against it before publishing"
  ]
 },
 {
  "id": "module-2",
  "title": "Module 2 — Positioning: Position the Book, Stay Faceless",
  "lessons": [
   {
    "title": "2.1 The homeowner you are here to help",
    "point": "WELCOME TO MODULE 2 — POSITIONING: POSITION THE BOOK, STAY FACELESS. This module covers who the book is for, your one-sentence homeowner message, the profiles that carry your link, and your published why — clear, honest positioning that works while you are offline, with no personal brand to build. Lesson 2.1 starts with the homeowner. You do not have to choose who this is for. The homeowner is already defined: a motivated homeowner who wants to accelerate mortgage payoff without extra payments or changing their lifestyle. That homeowner is already looking — searching, scrolling, watching — for a way to get out from under the interest they are paying. Your job is to position The FLIP Method book where that homeowner can find it, let the book educate them, and let the built-in next steps on your site, in your emails, and through your partner link lead qualified homeowners to our preferred partner. You stay faceless throughout: no chasing friends and family, no talking to strangers, no cold calling, no direct selling. Everything in this module is about positioning — the message on the page, the profile that carries the link, the content that points to the book — so the right homeowner finds the front door on their own."
   },
   {
    "title": "2.2 The one-sentence homeowner message",
    "point": "Write one sentence that carries your positioning everywhere it appears — your book page, your profiles, your posts, your email signature. Something like: this book shows homeowners how mortgage interest really works and lays out a cash-flow strategy that may help the right homeowner accelerate payoff without extra payments or changing their lifestyle. Notice what the sentence does: it names the problem, names the book as the education, and keeps the outcome conditional with the words may and the right homeowner. No payoff date, no savings amount, no enrollment, and no income is promised. Write your version, check it against the examples, and then use it consistently, so every place your link appears says the same honest thing and points to the same book."
   },
   {
    "title": "2.3 Profile basics that build trust",
    "point": "You are faceless by design, so this is not personal-brand building and it does not require you to be seen, present, or available. Where a platform needs a profile to carry your book link, keep it clean and consistent: your business name, a plain-English line about homeowner mortgage education built from your one-sentence message, and the correct link to your book site. That is the whole job of the profile — it tells a homeowner who found your content what this is and where the book lives. No hype, no earnings claims, no lifestyle-as-proof, and nothing that presents you as a lender or financial advisor. Set each profile up once, check the link works, and let it quietly do its job while your content and your site carry the homeowner the rest of the way."
   },
   {
    "title": "2.4 Your why: why this, why now",
    "point": "Write a short, honest why you can publish where it helps your positioning — an about section on your book site, a profile bio, the opening line of a piece of content. The heart of it is simple: homeowners deserve to understand how much interest they are paying and to learn that another path may exist, and the book is how they learn it. Keep it credible and grounded in the interest problem, with no earnings claims, no lifestyle-as-proof, and nothing that pretends you are a lender or financial advisor. You are not performing this why for anyone; you are publishing it once, in writing, so a homeowner who finds your book understands the mission behind it — and so you remember, on the slow days, exactly who the front door is positioned for."
   }
  ],
  "checklist": [
   "Complete the homeowner-message worksheet: the motivated homeowner, the interest problem, and the book as the front door and next step",
   "Write and review your one-sentence homeowner message against the examples, ready to publish on your book page, profiles, and content",
   "Check every profile that will carry your book link: clean business name, plain-English homeowner-education line, correct book-site link, no hype",
   "Save your short why where you can publish it — book-site about section, profile bio, or content — with no earnings claims or lender/advisor positioning"
  ]
 },
 {
  "id": "module-3",
  "title": "Module 3 — Your Accounts, Muse Builds Everything, Test Green, Launch",
  "lessons": [
   {
    "title": "3.1 Your book page will look like this",
    "point": "YOUR BOOK PAGE WILL LOOK LIKE THIS. The page scrolling in the video is Larry's book page at mortgagefreemovement.com. Yours will look very similar — the same focused book page homeowners will see, with your name, your domain, and your links. You do not need to study it, copy it, or build it yourself: Muse builds your version for you, including the checkout with the audiobook add-on and companion-course upsell, delivery, email, on-site chat, and the clear tracked next step to our preferred partner. Your only job here is recognition: know what homeowners will see, so when Muse shows you the private preview you can check your name, domain, links, and prices look right and approve it before anything goes live. Behind the page, everything runs on your accounts, under your name and positioning (Module 2), selling under the resell rights in Lesson 0.8. It stays faceless — the book educates, the site sells, chat and email support, and our preferred partner's specialists handle every homeowner conversation. Nothing here guarantees sales; it gives your daily positioning somewhere effective to point."
   },
   {
    "title": "3.2 The offer stack, pricing, and your resell rights",
    "point": "THE COMPLETE OFFER STACK — all three pieces together: (1) Core offer: The FLIP Method - eBook, $4.99. (2) Add-on at checkout: The FLIP Method - Audiobook, $12. (3) The FLIP Method - Companion Course upsell after the book purchase: $37. You keep 100% of each front-end sale price before fees and costs (below). This is the homeowner course offered after the book purchase — it is not this Remote MPS training, which you may not resell. Further add-ons and upsells are yours to price — mark them [SET YOUR PRICE] until you decide, for example a printable workbook and tracker bundle [SET YOUR PRICE] that is delivered automatically like everything else in the funnel. Only sell what Larry's resell-rights grant covers (the book, authorized add-on(s), and the homeowner companion course — not this MPS training) or what you created yourself; never sell personalized financial advice as an upsell, never give the book or homeowner companion-course files away free, and never sublicense your resell rights (Lesson 0.8). You keep 100% of each front-end sale price before Stripe and processor fees, refunds and chargebacks, taxes, and your own tool and ad costs — price with those costs in mind, and decide your refund policy before launch and publish it on your terms page."
   },
   {
    "id": "lesson-3-muse-intro",
    "title": "Meet Muse — your AI builder (enroll here first)",
    "point": "MEET MUSE — YOUR AI BUILDER. Before you set up any other account, meet the builder who does the heavy lifting: Muse. You do not have to learn to code, learn to build a website, wire a checkout, or test everything yourself. You direct in plain English, review, and approve — Muse builds. A LITTLE SECRET: this whole training platform — the websites, this course, the checkout, the live chat, the emails, and the tracking — was built by Muse, directed step by step by Larry. The same builder is about to build yours. WHAT MUSE BUILDS FOR YOU: your book site and sales pages, checkout with the audiobook add-on and $37 companion-course upsell, delivery, email, on-site chat, adding your QR code to Larry's clean no-QR book edition, your partner-link connection, and end-to-end testing and fixes. WHAT STAYS YOURS: you create your own accounts yourself (next lesson, including your Replace Your University partner account), identity/bank/tax verification is owner-only, passwords stay private with secure invite access only, and every decision and approval stays with you. Muse is the builder; you are the owner. ENROLL NOW: click the gold Muse button below this video. It opens muse.ai/join and copies Larry's referral code BRCJL1. Create your account and finish joining. THEN ENTER THE CODE: joining alone does not add it — redeem BRCJL1 within 48 hours of joining. In the Muse app: Settings > Redeem referral code. On muse.ai: Settings > General > Usage > Redeem invite code. Paste BRCJL1 and confirm; if paste fails, type it exactly. Referral disclosure: Larry may earn a commission, credit, or other referral benefit when you redeem his code, at no extra cost to you. NAME YOUR ASSISTANT: Muse is the platform; Larry named his own Muse assistant Ace — name yours whatever you like, and talk to it like a person. You are not doing this alone and you do not need to be technical: this module gives you the exact prompts, Muse plans first and builds in reviewed steps with a private preview before anything goes live, and it tests and fixes its own work. Action: enroll and redeem the code now, then move to Lesson 3.3 for your other platform accounts."
   },
   {
    "title": "3.3 You set up every account yourself — Muse builds everything after",
    "point": "SETUP SOP — YOU CREATE THE ACCOUNTS, MUSE DOES ALL THE BUILDING. You already enrolled in Muse and redeemed Larry's code in the Meet Muse lesson just before this one — the Muse button lives there, not here. Muse does not open your remaining accounts for you. You personally enroll in each one, in your own name, using your account email (the existing email you control — Gmail is fine; never buy a mailbox to enroll), following the enrollment buttons below this video and the on-screen walkthrough in each account lesson. ORDER: (1) Domain/registrar — Lesson 3.4, (2) Email step — hello@yourdomain.com set up free by Muse, forwarding to your inbox, (3) GitHub — Lesson 3.5, (4) Supabase — Lesson 3.6, (5) Brevo — Lesson 3.7, (6) Stripe — Lesson 3.8. THREE EMAILS: account email (your existing inbox, for logins), support email hello@yourdomain.com (public address, Email step), and Brevo sending from that hello@ address authenticated during the build — authentication is not an inbox, forwarding receives mail. Already have an account? Sign in and confirm it is in your name instead of duplicating it. (7) Replace Your University partner account — the partner step after Lesson 3.8; you enroll yourself through Larry's link, copy your personal homeowner referral link, and complete payout details. RYU is separate from the build platforms and there is nothing to build inside it, but the account and link are yours to set up. THAT IS THE WHOLE MANUAL PART. There are no lessons teaching you to build anything technical — in Lesson 3.9 you paste one master prompt and Muse builds everything on your accounts — including adding your QR code to Larry's clean no-QR book edition — then Lesson 3.10 tests the whole system until every go-forward box is green, and Lesson 3.11 is launch. SECURITY: unique passwords in a password manager, two-factor authentication on, identity/tax/bank/payment verification is owner-only. Never share passwords or secret keys with Muse, Larry, or the Done-For-You agency. After your accounts exist, Muse connects only through official invite/collaborator/connector/secure-vault flows. Too difficult? Order the Done For You full site setup ($67 one-time) with the button below — we clone Larry's exact setup onto your own accounts, install the book, audiobook add-on and companion-course upsell with your RYU partner link connected, and test it end to end. Accounts stay in your name either way."
   },
   {
    "id": "lesson-3-5",
    "title": "3.4 Your domain — buy it yourself, Muse connects it",
    "point": "YOUR DOMAIN — START HERE, EVEN IF YOU HAVE NEVER BOUGHT ONE. ACCOUNT STEP — YOU DO THIS YOURSELF: you buy/register the domain personally, in your own name; Muse does not open accounts, and once yours exists Muse connects it through secure flows. Never share passwords. WHY YOU NEED A DOMAIN: it is your storefront address on the internet — homeowners type it, your ads/classified listings point to it, and a real address builds trust. Your checkout pages live under it, and it gives you your public support address, hello@yourdomain.com, set up free in the Email step right after this lesson. Most importantly you OWN it, registered in your name on your account: change builders, hosts, or tools later and your address, links, and customers come with you. PICKING YOUR NAME: short, simple, easy to say out loud and spell after hearing it once; prefer .com if available; avoid hyphens, numbers, and clever spellings (each is a chance a homeowner lands on the wrong site); use your own business name or a plain phrase about helping homeowners — never Larry's name, Mortgage Free Movement, Replace Your University, or any bank/lender name. Stuck? Ask your Muse assistant to brainstorm 20 options and check availability. WHAT IT SHOULD COST — HONESTLY: a .com has a wholesale floor of about $11/year, so $1–$2 deals are usually odd endings or a cheap first year that renews much higher — always check the RENEWAL price. Flat no-games pricing: Porkbun about $11.81/year, Cloudflare Registrar about $11.17/year. GoDaddy is simple and familiar and perfectly fine to buy from (gold button below); a .com there renews about $22.99/year and its penny first-year deal requires a 3-year purchase, so decline that term and choose 1 year. Prices change; budget roughly $12–$23/year either way. BUY IT THE RIGHT WAY: 1 YEAR ONLY, the cheapest term; say NO to every checkout upsell — no hosting, website builder, email package, or security add-ons (Muse builds your site; this module covers the rest); domain privacy should be free/included, skip it if it costs extra; register in your own name with an email you control, auto-renew ON, two-factor authentication on, and click the registrar's verification email or the domain can be suspended. Already own a domain? Sign in at your registrar and confirm it is in your name instead of buying another. AFTER YOU BUY — GO BACK TO MUSE (DO NOT CONNECT IT YOURSELF): the moment checkout is done, return to this lesson, copy the Domain Prompt below the video, and paste it to your Muse with your domain and registrar filled in. That is your whole job. Muse records your domain, backs up its current DNS settings, and connects it to your site — right away if your site exists, or as soon as it is built in Lesson 3.9, without you having to remember to ask again. Muse connects your domain and email for you, protects any email you already have, asks only for secure access or approval at the exact moment needed, and verifies your site loads securely and a test email arrives. You never connect anything yourself. The master build prompt in Lesson 3.9 checks the domain connection again, and the Lesson 3.10 green gate verifies it. NO DOMAIN YET? Free fallback is yourname.github.io — it works as a starting line, but a real domain builds more trust and your hello@yourdomain.com address needs your own domain; you can add one later. YOUR MOVE: click the gold GoDaddy button below this video, search your name, pick the .com, 1 year, decline every upsell, auto-renew ON, check out in your own name — or use the Porkbun button for flat ~$11.81/year pricing. Then immediately copy the Domain Prompt below this video, paste it to your Muse with your domain and registrar filled in — Muse connects it, you do not — and check this lesson off. On Done For You, the agency connects it for you and nothing changes without your sign-off. Too difficult? Order the Done For You full site setup ($67 one-time) with the button below — we clone Larry's exact setup onto your own accounts, domain included in the plan, and test end to end."
   },
   {
    "id": "lesson-3-email",
    "title": "Email step — Your hello@yourdomain.com address, set up free by Muse",
    "point": "EMAIL STEP — RIGHT AFTER YOUR DOMAIN, BEFORE YOUR OTHER ACCOUNTS. You do NOT buy an email package (you declined that upsell at the registrar on purpose), and no step before this created a business mailbox — this is the step that creates your public address, free. THREE EMAILS, THREE JOBS: (1) ACCOUNT EMAIL — the existing email you control, like your Gmail. Use it to enroll in Muse, your domain registrar, GitHub, Supabase, Brevo, Stripe, and your RYU partner account. Never buy a mailbox just to sign up. (2) SUPPORT EMAIL — hello@yourdomain.com (support@yourdomain.com also works; hello@ is the default). This is your public address: site footer and contact page, Stripe receipts, and the reply-to on every email. (3) BREVO SENDING IDENTITY — that same hello@ address, made trusted for sending by Muse during the build (Lesson 3.9) so automated welcome, delivery, and nurture email lands in the inbox. That approval step is Muse's job later — forwarding is what receives mail. FREE FORWARDING, SET UP BY CLAUDE: copy the prompt below this video, paste it to your Muse with your domain, registrar, and the inbox you already use. Muse sets up hello@yourdomain.com forwarding to your existing inbox using your registrar's free email forwarding or Cloudflare Email Routing where available — no paid mailbox, no monthly email bill. Muse guides your exact clicks, protects any email you already have, and sends a test message so you see it arrive in your inbox. If your registrar truly has no free forwarding, Muse presents the cheapest mailbox option and waits for your approval — it never buys anything. SENDING VS REPLYING, HONESTLY: automated email sends from hello@yourdomain.com through Brevo. Buyer replies forward into your regular inbox, and you reply from there. Sending manual email AS hello@yourdomain.com needs a paid mailbox or send-as setup — optional later, not needed to launch. COST: $0 with free forwarding. Done when Muse reports the test email arrived and you saw it yourself — then continue to Lesson 3.5 GitHub, signing up with your account email. Too difficult? Order the Done For You full site setup ($67 one-time) with the button below — accounts and domain stay in your name either way."
   },
   {
    "id": "lesson-3-7",
    "title": "3.5 GitHub account — you enroll, Muse builds in it",
    "point": "ACCOUNT STEP — YOU DO THIS YOURSELF: create/verify your GitHub account personally, following this lesson's on-screen enrollment walkthrough, the step list, and screenshots below the video. Muse does not open accounts; never share your password. GitHub is where Muse will build and host your site — in your account, under your control. Your jobs in this lesson: sign up with your account email (the existing email you control — Gmail is fine), choose a clean username (your business name is ideal), verify your email, and turn on two-factor authentication with recovery codes saved offline. That is all. You do not build or publish anything yourself — in Lesson 3.9 Muse builds the site inside your GitHub in small reviewed steps, shows you a private preview for approval before anything is public, and connects your domain. Nothing goes live without your explicit go. Too difficult? Order the Done For You full site setup ($67 one-time) with the button below — we clone Larry's exact setup onto your own accounts, install the book, audiobook add-on and companion-course upsell with your RYU partner link connected, and test it end to end. Accounts stay in your name either way."
   },
   {
    "id": "lesson-3-8",
    "title": "3.6 Supabase account — you enroll, Muse builds the backend",
    "point": "ACCOUNT STEP — YOU DO THIS YOURSELF: create/verify your Supabase account personally, following this lesson's on-screen enrollment walkthrough, the step list, and screenshots below the video. Muse does not open accounts; never share your password or secret keys. Supabase safely stores your leads, orders, and buyer access behind the scenes. Your jobs in this lesson: sign up with your account email (the existing email you control), verify your email, create one project for this business, and save the password only if the screen asks you to create one. That is all — stop there. You do not need API keys or settings now. Muse will ask for what it needs and guide you securely when it is time to build in Lesson 3.9, set everything up inside your project, protect your customer information, and prove it in testing. Too difficult? Order the Done For You full site setup ($67 one-time) with the button below — we clone Larry's exact setup onto your own accounts, install the book, audiobook add-on and companion-course upsell with your RYU partner link connected, and test it end to end. Accounts stay in your name either way."
   },
   {
    "id": "lesson-3-9",
    "title": "3.7 Brevo account — you enroll, Muse wires the email",
    "point": "ACCOUNT STEP — YOU DO THIS YOURSELF: create/verify your Brevo account personally, following this lesson's on-screen enrollment walkthrough, the step list, and screenshots below the video. Muse does not open accounts; never share your password or any secret key in chat or screenshots. Brevo sends your welcome, delivery, and follow-up email for you. Your jobs in this lesson: sign up with your account email (the existing email you control — this login stays private), answer the profile questions honestly, and verify your email. That is all — stop there. Muse will prompt and guide you through your sending address, email approval, and access securely at build time in Lesson 3.9, connect welcome, delivery, and post-purchase email to your checkout, and test every send. Only email people who opted in or bought from you, and honor unsubscribes immediately. Too difficult? Order the Done For You full site setup ($67 one-time) with the button below — we clone Larry's exact setup onto your own accounts, install the book, audiobook add-on and companion-course upsell with your RYU partner link connected, and test it end to end. Accounts stay in your name either way."
   },
   {
    "id": "lesson-3-10",
    "title": "3.8 Stripe account — you enroll and activate, Muse installs checkout",
    "point": "ACCOUNT STEP — YOU DO THIS YOURSELF: create/verify your Stripe account personally, following this lesson's on-screen enrollment walkthrough, the step list, and screenshots below the video. Muse does not open accounts, and only you, the owner, can complete identity, bank, and tax verification — on the do-it-yourself path and Done For You alike. Never share your password or secret keys. All of this is your Stripe account; you keep 100% of sale prices before fees, refunds, and taxes, and payouts land in your bank. Your jobs in this lesson: register in your own legal name, verify your email, activate payments with accurate business/identity/bank/tax details, confirm you can take payments and receive payouts. That is all — stop there. In Lesson 3.9 Muse installs The FLIP Method - eBook at $4.99, The FLIP Method - Audiobook add-on at $12, and The FLIP Method - Companion Course upsell at $37 in your Stripe, makes sure buyers recognize the charge and see hello@yourdomain.com for support, connects payment to delivery, and proves every combination in testing (Lesson 3.10) before live money moves. Too difficult? Order the Done For You full site setup ($67 one-time) with the button below — we clone Larry's exact setup onto your own accounts, install the book, audiobook add-on and companion-course upsell with your RYU partner link connected, and test it end to end. Accounts stay in your name either way."
   },
   {
    "id": "lesson-3-ryu",
    "title": "Partner step — Join Replace Your University's partner program",
    "point": "This is the partner step that makes the back end pay. Replace Your University is separate from the build platforms — there is nothing to build inside it — but you must be enrolled as a partner before your book and system can track homeowners back to you. (1) Click the Enroll as a RYU partner button below the video: it opens Larry's partner link, so your enrollment is connected to Larry. Joining is 100% free, with no purchase required. (2) Click Get Started FREE and complete the partner enrollment exactly as prompted, in your own legal name with your account email (the existing email you control) and a strong password in your password manager — never share it, including with anyone building your site. (3) Verify your email if prompted and sign in. Inside, find your personal referral links and resources and copy them somewhere safe. The homeowner link — the one sending homeowners to the payoff-strategy video presentation — is the critical one. (4) That homeowner link is what Muse puts behind your QR code in Larry's clean no-QR book edition and through your site, checkout, thank-you page, and emails when it builds from the master prompt in Lesson 3.9 — there is no separate QR lesson or manual QR step, so every homeowner who comes through you tracks back to you. Test your own link before launch and confirm the presentation opens with your tracking attached. Never deliver Larry's original book, the clean no-QR edition, or Larry's links as yours; buyers receive only your finished edition with your QR code added. (5) Complete any payout details RYU asks for so commissions reach you by ACH direct deposit: $1,000 for every homeowner you refer who becomes a qualifying client once payment is collected, paid weekly, RYU’s separate partner terms may also describe a $300 override when a partner you directly referred generates a qualifying client. That override is not required, is not part of the two ways to earn taught in this training, and must never be marketed with income or recruiting claims; confirm current terms in writing with RYU before relying on it. (6) NOW — immediately after joining RYU — join the RYU Partner Community with the gold community button below this video, then find Larry Beacham inside and send him a direct message introducing yourself as a Remote MPS from Mortgage Free Movement and saying you just joined RYU. This invitation belongs here, with your RYU enrollment, not before you are a partner and not months later. That DM thread is your direct line to Larry. Faceless, as always: you make the introduction through your links, and RYU's team handles every homeowner conversation, call, and close. If the setup steps feel too difficult at any point, the Done For You button below orders the full site setup with your RYU link connected for you — enrollment itself stays in your name either way."
   },
   {
    "id": "lesson-3-4",
    "title": "3.9 Prompt Muse to build everything — workflow and master prompt",
    "point": "ACCOUNTS DONE? NOW MUSE BUILDS. You enrolled in Muse in the Meet Muse lesson, then set up your domain (3.4), your free hello@yourdomain.com forwarding with Muse (Email step), and your GitHub, Supabase, Brevo, and Stripe accounts yourself in Lessons 3.5–3.8 and your RYU partner account in the partner step. Muse's job starts here: building. Paste the master build prompt below this video. It directs Muse to build your faceless book site on your own structure — sales page, checkout, audiobook add-on, companion-course upsell, delivery, email nurture, on-site chat, and your RYU partner link connected throughout — then add your QR code to Larry's clean no-QR book edition and install your finished edition in checkout delivery, test end to end, and keep the setup notes. SETUP NOTES (SOMETIMES CALLED A BUILD LOG) — MUSE DOES THIS, YOU DO NOT: Muse writes down the accounts, web addresses, products, prices, and decisions, plus where each secret is stored (by name only, never the secret itself), and updates those notes as it builds. Why: if you pause, something breaks, or testing finds a problem, Muse uses its notes to pick up exactly where things stand instead of losing track or asking you to remember. You maintain nothing — no log, no tracker, no list. SECURE ACCESS FOR BUILDING: connect Muse only through official invite/collaborator/connector/secure-vault sign-in flows. Explain/approve each permission. Never paste passwords or secret keys into chat or code. Muse will prompt for access at the right time and guide you securely — you do not need to find keys or settings yourself. Muse never creates accounts, completes identity/tax/bank verification, or approves payments for you. BUILD RHYTHM: plan first, one reviewed step at a time, private preview before publishing, no go-live change without your approval. Correct Muse if it invents a price, term, link, or claim — placeholders stay placeholders. The account lessons before this one remain your reference for enrollment screens; Muse is your builder, not your account opener. There are no manual build lessons after this — Muse builds the pages, checkout, upsell, delivery, chat, email, and tracking from this prompt, and Lessons 3.10–3.11 cover testing until every gate box is green and launch. The QR work is inside this master prompt: the clean master book (no QR codes and no printed web addresses) is in your Product Library under 'Your clean master for setup' — download it, give that file and your RYU link to Muse with the prompt, and Muse places your QR code in the blank square at each of the 18 Scan callouts, verifies every code, and installs your edition in delivery. Your personal reading copy in the library stays Larry's edition; buyers receive only your finished edition, never the clean master itself. Never substitute an edition carrying Larry's QR codes and never cover or replace codes by hand. You do not need example prompts — the copyable prompts below this video are the ones to use. You do not need to understand them; just fill in your inputs, copy, and paste to Muse. If any part of this setup step feels too difficult, you can order the Done For You full site setup ($67 one-time) with the button below this video — we clone Larry's exact setup onto your own accounts, install the book, audiobook add-on and companion-course upsell with your RYU partner link connected, and test it end to end. THREE PROMPTS, ONE GATE: below this video are (1) the Master Build Prompt — fill in your inputs at the top (name, business name, domain, account email, support email hello@yourdomain.com and its forwarding destination, mailing address, your RYU link pasted exactly, one-sentence message, refund terms, master files) and paste it to Muse; it specifies every page, the calculator, checkout/upsell mechanics, backend, Stripe, email, chat, adding your QR code to the clean master from your Product Library (first verify the source truly contains zero QR codes and zero printed URLs, then place yours in the blank square at all 18 Scan callouts and decode-verify every finished code), partner-link tracking, and the no-Larry-identity scan. (2) The System-Wide Testing Prompt — paste it when Muse says the build is complete; Muse tests everything like a stranger trying to break it and reports DONE / NEEDS YOU / FAIL item by item in the exact order of the 22 green-gate checkboxes in Lesson 3.10, fixes failures, and re-tests with evidence. Muse never checks your boxes — you spot-check the proof and check them yourself. (3) Rescue prompts for later — something broken, a buyer missing their book, a change you want — so you never have to figure out what to say. THE GREEN GATE LIVES IN LESSON 3.10: Muse reports every check DONE with proof, NEEDS YOU with exact steps, or FAIL until fixed and re-tested; then you spot-check behind Muse and check each of the 22 boxes green yourself in Lesson 3.10. One unchecked box = NOT READY, no rounding up, no 'probably fine.' Only when every box is green may Muse say READY TO GO LIVE, and even then it waits for your explicit go before publishing, DNS, or traffic."
   },
   {
    "id": "lesson-3-13",
    "title": "3.10 Test until green: Muse tests everything, you check the gate",
    "point": "TESTING IS CLAUDE'S JOB; THE GREEN GATE IS YOURS. You do not need to understand the technical list, and you do not test the system yourself. STEP 1: copy the testing prompt below this video and paste it to your Muse. Muse tests everything — your site, buyer capture, every checkout combination (book, audiobook add-on, $37 companion course), delivery, emails, chat, partner link, security, and one real live test purchase — and reports back item by item in the exact order of the checkboxes below: DONE means tested with proof you can spot-check; NEEDS YOU means Muse cannot finish that check alone, so it gives you the exact click or action, then tests again; FAIL means Muse fixes it and re-tests until it passes. STEP 2: go behind Muse and spot-check the proof — open the page, look at the email, scan the QR code, try the link. This is a two-key system: Muse tests and shows proof; you verify and check. Check a box only when Muse reported DONE and you saw it work with your own eyes. The box turns green and saves to your account. Muse never checks your boxes for you. If something does not work, leave it unchecked and tell Muse what you saw. THE GATE: all 22 boxes green = READY TO GO LIVE, and even then Muse waits for your explicit go in Lesson 3.11. Any box unchecked = NOT READY — that is the system protecting you, not a problem. Keep the dated test log Muse produces; it is your proof the system was verified before real buyers touched it. On Done For You, the agency runs this testing and shows you the results before handover — still spot-check and run your own test purchase after handover. Too difficult? Order the Done For You full site setup ($67 one-time) with the button below — we clone Larry's exact setup onto your own accounts, install the book, audiobook add-on and companion-course upsell with your RYU partner link connected, and test it end to end. Accounts stay in your name either way."
   },
   {
    "id": "lesson-3-14",
    "title": "3.11 Congratulations — setup complete, now go for your first sale",
    "point": "CONGRATULATIONS — SETUP COMPLETE. Look at what you just did: your accounts are yours, Muse built your system inside them, and you tested it until every box in Lesson 3.10 turned green. If you have not given Muse your explicit go yet, copy the Go-Live Prompt below this video and paste it to your Muse now. Muse publishes and verifies your system live, and you spot-check your own site, checkout, and email with your own eyes. Nothing launches without your go — and once Muse confirms you are live, setup is behind you. REMEMBER THE MINDSET: you did not have to become technical. You directed, reviewed, and approved, one step at a time. Scared is a feeling; stopping is a choice. You kept moving — that is the mindset that builds a business, and it is the same mindset marketing takes. WHAT MAKES THE MONEY: a live site by itself does not sell anything. Homeowners have to find the book. The book is the front door, your site and email do the explaining, and our preferred partner handles every homeowner conversation. Your job is to put that front door where motivated homeowners already look, honestly and consistently. YOUR DAILY JOB IS SIMPLE AND FACELESS: position the book in one good place each day, log what you did, notice what gets clicks and sales, and repeat what works. No chasing friends and family, no cold calling, no direct selling. MODULE 4 IS WHERE IT STARTS: classifieds and faceless content, step by step. Do not just watch it — build your first listing as you go, publish your first placement today, and point it to your book page. Maybe your first sale comes today; maybe it takes longer. Sales are never guaranteed, but activity is in your control, and nothing can sell until the book is positioned. Setup done. Marketing begins. Head into Module 4 and let us go get your first homeowner through that front door."
   }
  ],
  "checklist": [
   "Watch Lesson 3.1 and recognize what homeowners will see: your book page will look very similar to Larry's, with your name, domain, and links — Muse builds it, you approve the preview",
   "Map your complete offer stack on one page: The FLIP Method - eBook $4.99, The FLIP Method - Audiobook add-on $12, The FLIP Method - Companion Course upsell $37; confirm every item is covered by your resell rights (Lesson 3.2)",
   "Meet Muse first: click the gold button, join Muse, redeem code BRCJL1 within 48 hours",
   "YOU set up every account yourself, in order: domain (Lesson 3.4), Email step (hello@yourdomain.com free forwarding — Muse sets it up), GitHub (3.5), Supabase (3.6), Brevo (3.7), Stripe (3.8) — account email you control for logins, own name, 2FA on, never share passwords or secret keys. Right after buying your domain, go back to Muse and paste the Domain Prompt from Lesson 3.4 (domain + registrar filled in) — Muse connects it; you never connect anything yourself",
   "Email step done: test email to hello@yourdomain.com arrived in your inbox via free forwarding (no paid mailbox); sender/reply-to will be hello@yourdomain.com, authenticated by Muse in the build",
   "Enroll in Replace Your University's partner program through Larry's link (partner step): copy your personal homeowner referral link, complete payout details for weekly ACH, then immediately join the RYU Partner Community and DM Larry Beacham introducing yourself",
   "Prompt Muse to build everything (Lesson 3.9): fill inputs, paste Master Build Prompt, secure invites only, plan first, private preview approved by you, setup notes kept by Muse (you maintain nothing) — Muse builds pages, checkout, upsell, delivery, chat, email, and tracking, connects your domain and hello@yourdomain.com, and adds YOUR QR code (your RYU link) at the end of EVERY chapter of Larry's clean no-QR book edition, verifies every code, and installs your finished edition in checkout delivery; you build nothing manually and there is no separate QR step",
   "Paste the testing prompt to Muse (Lesson 3.10), spot-check its DONE proof item by item, and check all 22 green-gate boxes yourself — including every QR code decoded from the delivered book = your RYU link; one unchecked box = NOT READY, do not go forward",
   "Congratulations — setup complete (Lesson 3.11): give Muse your explicit go with the Go-Live Prompt, spot-check your live site/checkout/email, then start Module 4 and publish your first placement today — first sale possible today, never promised",
   "Set your daily positioning target — content or placements pointing to the book page (Modules 4–5) — log day one, and reconcile Stripe vs. Supabase vs. scorecard weekly (Module 7)"
  ]
 },
 {
  "id": "module-4",
  "title": "Module 4 — Lead Generation I: Classifieds and Faceless Content",
  "lessons": [
   {
    "id": "lesson-4-1",
    "title": "4.1 Your faceless traffic map: where homeowners find the book",
    "point": "WELCOME TO MODULE 4 — LEAD GENERATION I: CLASSIFIEDS AND FACELESS CONTENT. Setup is behind you and your system is live; this module is marketing — how to generate leads and book sales without ever being seen: classified listings first (buyer intent is already there), then faceless content, search pages, and social signposts that keep working while you are offline, ending with a daily rhythm. That is the path to your first sale. LESSON 4.1 — YOUR FACELESS TRAFFIC MAP (the map is on screen in the video): four roads bring homeowners in — (1) classified listings on sites whose rules allow a digital book, selling the book as a product (Lessons 4.2–4.4; skip Facebook Marketplace, OfferUp, and Nextdoor for the ebook — downloads prohibited / personal property only); (2) search pages a homeowner finds by asking mortgage-interest questions (Lesson 4.7); (3) social profiles and posts that act as permanent signposts to your book page (Lessons 4.5–4.7); (4) partner resource pages, newsletters, and bulletins that carry your link (Module 5). Every road leads to the same front door — your book page — each placement carrying its own source-tagged link (for example yoursite.com/?src=craigslist-[city]) so you know which road a buyer came down. After the click the system takes over: purchase and delivery through your own checkout, automated email nurture, and the book’s built-in next step leading qualified homeowners to our preferred partner, tracked back to you. You do not build a list of people — you build a list of places. A motivated homeowner who wants to accelerate mortgage payoff without extra payments or changing their lifestyle is already searching; your job is to position The FLIP Method book where that search lands. Map four placement types: (1) classified listings on sites whose rules allow a digital book, selling the book as a product (Lessons 4.2–4.4); (2) search pages — your book site plus simple education pages a homeowner can find by searching mortgage-interest questions (Lesson 4.7); (3) social profiles and posts that act as permanent signposts to your book page (Lessons 4.5–4.7); (4) partner resource pages, newsletters, and bulletins that carry your link (Module 5). For every placement, record the site, category or page, city if local, the rules for digital goods and outside links, renewal date, and its own source-tagged link (for example yoursite.com/?src=craigslist-[city]). The homeowner finds the book, reads, and checks out on their own schedule — the listing, the site, and the automated email do the work, and you stay faceless."
   },
   {
    "id": "lesson-4-7",
    "title": "4.2 The classifieds playbook: sell the book as a product",
    "point": "START HERE — CLASSIFIEDS FIRST, ESPECIALLY CRAIGSLIST: in Larry's judgment classified ads are the best place to begin, because people browsing classified sites are already looking to buy something. Many students found this very opportunity through a classified site — Craigslist in particular — so you being here is proof that real people respond to classified ads. That is evidence the channel reaches people, not a guarantee of sales. VOLUME IS LEVERAGE: every honest placement is another door a homeowner can walk through, working while you are offline. Build volume the compliant way — presence across several platforms, each listing renewed on schedule, fresh honest angles over time. Never volume by copies: Craigslist allows the same or similar ad in only one category and one local area, no more than once every 48 hours, and duplicate, cross-posted, or miscategorized ads are prohibited and get removed. WHERE THE BOOK BELONGS ON CRAIGSLIST: For Sale > Books, by dealer (you sell as a business; paid category in the US), city closest to you only. Gigs is for offering a gig and Services > Financial is for an actual financial service — a book listing is neither, so do not post it there; miscategorized ads violate Craigslist rules. WHY THIS WORKS — THE BOOK AS FRONT DOOR: homeowners educate themselves without a sales pitch; the book leads qualified homeowners to Replace Your University (our preferred partner — name reserved for training), tracked back to you as the Remote MPS; you do not participate in that process, you watch the journey: yes, onboarding, enrollment, $1,000 per enrolled homeowner paid weekly. Do not publish partner track-record numbers unless you have current written substantiation from the partner. FINDING HOMEOWNERS: never chase friends and family, strangers, or cold call — you may never have to speak to anyone; the book, site, and chat do the talking. SETUP VS TRAINING: we charge no setup fee and you build in accounts you own (third-party costs may apply); professional training and real human support are what the $100 pays for. THE DISTINCTION THAT KEEPS YOU POSTING: classified sites ban selling an opportunity — selling a book is selling a product. On classifieds you are a bookseller, full stop. No income claims, no recruiting, no 'join my team' language in listing, title, or photos. THE SITES, IN LAUNCH ORDER (categories + direct links + Muse ad prompt are below Lesson 4.2): (1) Craigslist — For Sale › Books, by dealer (business seller; paid in the US), city closest to you only, one ad, full description in the ad, link secondary for checkout; traffic-driving/affiliate ads get flagged. (2) ClassifiedAds.com — Items for Sale › Books & Magazines. (3) Geebo — Merchandise, local city, human-reviewed. (4) Locanto — Music, Movies & Books › Books. (5) Oodle — Merchandise, website field only, no overposting regions. (6) Adlandpro — most specific Books/Education category, link in Website field. SKIP FOR THE EBOOK: Facebook Marketplace (downloadable digital content prohibited; Groups only where rules/admin allow), OfferUp (eBooks/digital goods prohibited), Nextdoor For Sale & Free (personal property, not business listings). HONEST DIGITAL DISCLOSURE (non-negotiable): ebook/digital download, delivered after checkout on your site, no physical book ships, real $4.99, disclose you are the seller. If a site bans digital goods or outside links in that category, do not list there. RULES THAT PROTECT YOUR ACCOUNTS: one account, real details; one ad per site/city, renew by the rules, never duplicate into cities you do not serve; no misleading pricing or keyword stuffing; no income/savings/payoff/endorsement claims; checkout, delivery, add-ons, and email happen inside your system. Nominal listing, category, renewal, feature, or boost fees here are normal starter costs — they are not the advanced paid ads covered later in Lesson 5.5."
   },
   {
    "id": "lesson-4-2",
    "title": "4.3 Launch sequence: publish your classified listings",
    "point": "CLASSIFIEDS FIRST — ON THE SITES WHOSE RULES FIT THE BOOK. Buyer intent is already there, but not every site allows a digital ebook, and a banned account costs more than one sale earns. POST IN THIS ORDER (direct link buttons + the Muse ad prompt are below this video): (1) Craigslist — For Sale › Books, BY DEALER (you sell as a business; paid category in the US), only in the city closest to you, one ad, renew by its rules instead of duplicating; the full description lives in the ad itself and your link is simply where checkout happens — an ad whose main purpose is driving traffic, or affiliate marketing, gets flagged, so sell your own book as the seller, in substance. (2) ClassifiedAds.com — Items for Sale › Books & Magazines, your local area. (3) Geebo — Merchandise in your local city (books/media subcategory if shown); a human reviews the ad before it goes live. THEN ADD: (4) Locanto — Music, Movies & Books › Books (Non-Fiction Books if shown), local. (5) Oodle — Merchandise › Books/Media if shown, only if the posting form gives a proper website field; no affiliate-link or lead-gen listings, no overposting across regions. (6) Adlandpro — most specific Books/Education category shown, link in its Website field (not repeated through the description); human-moderated, one item per listing. SKIP THESE THREE FOR THE EBOOK: Facebook Marketplace prohibits downloadable digital content — do not list the ebook there (a Facebook Group post is different, only where group rules or an admin clearly allow product posts); OfferUp explicitly prohibits eBooks/digital goods; Nextdoor For Sale & Free is for neighbors' personal property, not business listings — never disguise the book as a personal item. LET CLAUDE WRITE YOUR AD: copy the prompt below this video, fill in platform/category/city/source-tagged link, and Muse writes several honest versions (bookseller, educational, short, my-story). The my-story version uses ONLY your true experience — Muse asks what actually happened and what you learned, and never invents a review, rating, savings, or result; with no personal experience, use the educational recommendation voice. Disclose you are the seller where the platform requires it. EVERY LISTING, SAME RULES: sell the book as a product; say plainly digital ebook delivered after checkout on your site, no physical book ships; real $4.99 price; real book cover; that site's own ?src= tagged link; education only, no payoff/income/opportunity claims, no fake scarcity or testimonial. If a site bans digital goods or outside links in that category, do not list there. Publish, click-verify each link lands with the right source tag, log site/category/city/renewal date, renew inside each site's rules, and let the listings work while you are offline. Full playbook Lesson 4.2; templates Lesson 4.4. Nominal listing, category, renewal, feature, or boost fees here are normal starter costs — they are not the advanced paid ads covered later in Lesson 5.5."
   },
   {
    "id": "lesson-4-8",
    "title": "4.4 Classified listing templates, lead flow, and source tracking",
    "point": "WELCOME TO THE TOOLBOX LESSON: you have the playbook (4.2) and you know where to publish (4.3). This lesson is exactly what a good listing says, how a homeowner flows from listing to checkout without you, and how you track which site produced every sale. You do not write from scratch — the copyable Muse ad prompt below Lesson 4.3 writes several honest versions for the exact platform and category (bookseller, educational, short, and my-story using only your true experience); the templates here are your reference for what good looks like. LET CLAUDE WRITE IT: the copyable prompt below Lesson 4.2 generates the versions for the exact platform/category — use these templates as the reference for what good looks like. TEMPLATE A — BOOKSELLER (Craigslist/ClassifiedAds/Geebo/Locanto/Oodle/Adlandpro): Title: 'The FLIP Method - eBook (Digital Download) — Mortgage Payoff Education'. Description: 'I sell a digital ebook, The FLIP Method - eBook, delivered by email after checkout on my site — no physical book ships. It explains in plain language how mortgage interest works, why early payments are mostly interest, and the questions to ask your lender about paying a home off sooner. $4.99, instant access: [yoursite.com/?src=site-city]. Education only, not financial advice; no payoff is promised or guaranteed.' TEMPLATE B — EDUCATIONAL QUESTION: Title: 'Homeowner ebook: how mortgage interest really works (digital, $4.99)'. Body leads with the searched question, teaches one idea, then the same honest offer + tagged link + education-only line. TEMPLATE C — MY STORY / RECOMMENDATION (only your true experience): 'I am a homeowner and I sell this ebook. What I learned from it: [only what actually happened / what you genuinely learned].' Never invent a review, rating, savings amount, payoff result, or testimonial; if you have no personal experience to report, use Template B instead. Disclose your seller relationship where the platform requires it. TEMPLATE D — FACEBOOK GROUP (only where group rules/admin allow product posts; never a Marketplace listing — Marketplace prohibits downloads): 'Neighbors — here is an ebook on how mortgage interest works, The FLIP Method - eBook. Digital, $4.99, checkout here: [yoursite.com/?src=fbgroup-name]. I sell it; admins, please remove if not allowed.' PHOTOS: real book cover, one inside-page/worksheet screenshot, no stock lifestyle/money imagery, no income screenshots. LEAD FLOW: listing → source-tagged link → checkout on your site (book, audio add-on, upsell) → delivery email + automated nurture (Module 6) → book's next step leads qualified homeowners to Replace Your University, tracked back to you. No buyer needs an answer from you before checkout. Never take payment inside a classified app for a digital good unless that platform explicitly supports it and you can still deliver and track the buyer. SOURCE TRACKING: one tagged link per site — ?src=craigslist-[city], ?src=classifiedads, ?src=geebo, ?src=locanto, ?src=oodle, ?src=adlandpro, ?src=fbgroup-[name] — matching tag in Supabase/Brevo. Log weekly by source: listings live, clicks, book sales, revenue. Keep what sells, retire what only produces spam, renew inside each site's rules."
   },
   {
    "id": "lesson-4-3",
    "title": "4.5 Faceless content pillars",
    "point": "Content exists to be found, not to make you known. Build every post, page, and video from three pillars: (1) Teach the interest — how mortgage interest is calculated, why early payments are mostly interest, what Total of Payments and TIP mean on loan documents; (2) Share book ideas — one chapter idea or worksheet question at a time, ending with the book as the next step; (3) Answer searched questions — the exact questions homeowners type into search, answered plainly and conditionally. Homeowner stories only with written permission, never framed as typical results, and never with a payoff date, savings amount, or income claim. Every piece is faceless by design: book-cover and inside-page images, worksheet and calculator screenshots, plain graphics with one idea per image — no face, no lifestyle imagery, no earnings screenshots. Each piece carries one call to action: the book page link with its source tag. Build your 12-hook bank in three steps: Step 1 — write 4 hooks from each pillar; Step 2 — that gives you 12 hooks total; Step 3 — reuse the bank across classifieds, search pages, and social posts instead of inventing new material daily."
   },
   {
    "id": "lesson-4-4",
    "title": "4.6 Faceless short video: screen, pages, and one idea",
    "point": "Short video works without you on camera and without becoming an influencer. One homeowner question, one clear idea, one next step: the book, $4.99, digital download, tagged link in profile or description. FORMATS: screen recording of the calculator or worksheet, book pages and chapter headings with captions, or a plain slide sequence with one idea per slide. Voiceover optional; captions can carry it. START WITH MUSE — NO NEW TOOL REQUIRED: use the copyable Muse video prompt below this video. Give Muse one hook from your 12-hook bank and your source-tagged book link; Muse writes script and storyboard, then creates or assembles voice, visuals, and captions in a vertical 9:16 video when those capabilities are available, or hands you script, voice, captions, and exact CapCut/Canva assembly steps. The prompt makes three versions (searched question, myth-versus-fact, worksheet), conditional claims only, no fake testimonial or results, AI disclosure where the platform requires it. OPTIONAL AI TOOLS (prices checked Dec 18, 2026 on official pricing pages; prices, credits, and terms can change — confirm before buying; direct links below this video): CapCut Free / Pro $19.99/mo for quick edits and captions (commercial use only for materials marked commercial; library music restricted; Pro assets can watermark on Free). Canva Free / Pro $18/mo or $144/yr for templates and simple video (Pro content watermarked on Free; commercial designs allowed within its license, no standalone resale). Descript Free watermarked 720p / Hobbyist $16/mo billed yearly to edit by transcript (check current terms and stock licenses before commercial publishing). InVideo Basic $9/seat/mo for prompt-to-video (limited free access may watermark; generated outputs licensed for commercial use, stock keeps its own license). Pictory 14-day trial watermarked / Starter $25/mo billed yearly for script-to-stock video (stock/music licensed inside your videos; check terms before ads). HeyGen Free 3 videos/mo watermarked / Creator $29/mo only if you want an AI presenter — that is not faceless, disclose it, and clone voice or likeness only with consent. RIGHTS CHECK BEFORE POSTING: free does not always mean commercial; never crop or cover a watermark — upgrade, replace the asset, or post Muse's version; use only music, stock, templates, and fonts your plan licenses for selling. Batch several videos in one sitting, schedule them, and judge by profile clicks and tagged book sales, not views or likes. Never promise a payoff date, savings amount, enrollment, or income."
   },
   {
    "id": "lesson-4-5",
    "title": "4.7 SEO and social posts that work while you are offline",
    "point": "Treat search pages and social posts as signposts, not a stage. For search: give your book page and each education page a title built from the words a homeowner actually searches — how mortgage interest works, why early mortgage payments are mostly interest, questions to ask your lender — then answer that one question honestly on the page, in plain language, with the book as the next step and the required disclaimers in the footer. For social: keep each profile clean and consistent (business name, one plain-English line about homeowner mortgage education, correct book-site link), pin one post that explains the book and links to it, and publish from your twelve-hook bank on a set schedule you can batch in advance. Then leave the posts to work. There is no daily routine of chasing reactions or replies, and no requirement to be present, seen, or available — a post that ranks in search or sits pinned on a profile keeps sending homeowners to the book page while you do nothing. Check weekly which posts and pages produced clicks and sales by source tag; publish more of what produced sales and retire what produced nothing. OPTIONAL DEEPER DIVE: two recommended videos are linked with buttons below the lesson video — Ahrefs, Learn 80% of SEO in 14 Minutes, for search intent, keywords, and on-page basics; and HubSpot Marketing, The Social Content Planning System Behind My 600K+ Personal Brand, for content pillars, a calendar you can stick to, and batching. Neither is required; take what fits the faceless signpost model and leave the rest."
   },
   {
    "id": "lesson-4-6",
    "title": "4.8 Daily placement close-out (15 minutes)",
    "point": "Your daily activity is placements, not people. Before you log off, run the same fifteen-minute close-out: (1) confirm every classified listing is still live and renew or refresh each one inside its site's own rules and schedule — never repost around a rule to get a second listing; (2) publish or schedule the next item from your content bank if one is due; (3) check clicks and book sales by source tag so you know which placement produced each sale; (4) log the day — listings live, items published, clicks, book sales, and revenue — with zero as a valid entry and an unlogged day as the only failure. Front-end sales you keep at 100% before processor fees, refunds, and taxes are built one day of placed, working listings and posts at a time, and nothing here guarantees a sale on any given day. Judge the day by placements live and logged; judge the week by clicks and sales by source."
   }
  ],
  "checklist": [
   "Build your faceless traffic map: classified sites, search pages, social profiles, and partner placements, each with its rules, renewal date, and source-tagged link",
   "Publish classified book listings in order — Craigslist (For Sale › Books, by dealer, your city), ClassifiedAds.com (Books & Magazines), Geebo (Merchandise), then Locanto, Oodle, Adlandpro — using the Muse ad prompt below Lesson 4.2, each with its own ?src= tagged link; skip Facebook Marketplace, OfferUp, and Nextdoor listings for the ebook (downloads/personal-property rules)",
   "Verify a test click from each listing lands on the book page carrying the right source tag into Supabase/Brevo",
   "Build your 12-hook bank from the 3 pillars — Teach the interest, Share book ideas, Answer searched questions (4 hooks each); build every item faceless (book pages, worksheets, calculator, plain graphics)",
   "Publish 3 faceless short videos (screen, pages, captions, one idea each) and log the links and source tags",
   "Check every profile you use: clean business name, plain-English homeowner-education line, correct book-site link, one pinned book post, no hype",
   "Set a batch publishing schedule for search pages and social posts; no daily reaction-chasing routine",
   "Run the 15-minute daily placement close-out and log 7 straight days of listings live, items published, clicks, and book sales (zero is a valid entry — an unlogged day is not)"
  ]
 },
 {
  "id": "module-5",
  "title": "Module 5 — Lead Generation II: Partner Placements (Written and Link Only)",
  "lessons": [
   {
    "title": "5.1 Placement partners: pages and publications homeowners already read",
    "point": "WELCOME TO MODULE 5 — LEAD GENERATION II: PARTNER PLACEMENTS (WRITTEN AND LINK ONLY). Module 4 put your book in classifieds and content you control; this module adds a second engine — written listings and links on pages and publications homeowners already read. No meetings, no calls, no relationships to work: everything starts and ends in writing, tracked by source. Lesson 5.1 introduces placement partners. A partner placement is a link or listing sitting where homeowners already look — not a relationship you have to work. The businesses and groups that meet homeowners (realtors, lenders, insurers, employers, community groups, HOAs, libraries, local publications) each have surfaces that carry written material: a resource page on their website, a newsletter, a bulletin, a community board, a new-homeowner packet, a benefits or education page. Your target is that surface. Build a list of 20 placements, and for each one record the organization, the exact page or publication, who reads it, whether outside links or paid listings are accepted, any listing fee, the written submission route (an email address or a submission form), and the source-tagged link and QR code you would give that placement. You are not asking anyone to sell for you, endorse you, or send you people — you are asking whether a clearly labeled book listing may sit on a page their readers already use, so a homeowner who wants it can click and check out on your site."
   },
   {
    "title": "5.2 The written placement request",
    "point": "Every partner placement starts and ends in writing — one short email or form submission the partner can approve, paste, or decline without ever speaking to you. Keep it value-first and ready to use: name the exact page or publication, supply the finished listing so they do no work, and make declining effortless. TEMPLATE: 'Hello — I publish a homeowner education ebook, The FLIP Method - eBook ($4.99, digital download), that explains in plain language how mortgage interest works and the questions to ask a lender about paying a home off sooner. Would you be willing to include it on your [resource page / newsletter / bulletin]? Here is a ready-to-paste listing: The FLIP Method - eBook — a short ebook on how mortgage interest really works. $4.99, digital download: [yoursite.com/?src=partner-name]. Education only, not financial advice; no payoff is promised or guaranteed. I may be compensated if a homeowner who buys the book later enrolls with our preferred partner. If it is not a fit, no reply is needed and I will not write again. If a listing fee applies, please send the rate in writing.' Send once, log the date and placement, and move on: a yes becomes a live placement with its own tagged link, and silence is also an answer. Never ask for a meeting, a call, or an introduction, and never claim the partner endorses you — a placement is a listing, not an endorsement."
   },
   {
    "title": "5.3 Community placements: boards, bulletins, and resource pages",
    "point": "Community surfaces work the same faceless way: your written listing sits where local homeowners already read. Look for HOA and neighborhood newsletters, community and church bulletins, library and community-center boards and resource pages, employer benefits and education pages, local directories, and homeowner or book groups whose rules allow product posts. For each surface, read the submission rules first — who may submit, whether commercial listings are allowed, whether a fee applies, the deadline, and the exact format — then submit in writing through the stated route with the finished listing, your source-tagged link, and a QR code where print is involved. Print placements carry the short written-out web address plus the QR code, so a reader can reach checkout from the page alone. Pay only a stated, written listing fee you have decided in advance is worth testing, log it against that placement's source tag, and judge the placement by clicks and sales it produces. If a surface does not accept commercial listings, respect that and spend the effort on one that does."
   },
   {
    "title": "5.4 Placement rules: permission, platform terms, and honesty",
    "point": "Written placement only works when it is permission-based and rule-abiding. The rules: submit only through a route the organization publishes for submissions or listings, or to a business email address they publish for that purpose; send one request per placement and treat no reply as a no — no repeated chasing, no escalating to other channels, and no purchased or scraped address lists, ever. Honor every no, removal request, and opt-out immediately and permanently for that placement. Follow each platform's and publication's terms on digital goods, outside links, commercial content, and disclosure; if a surface bans any of those, do not place there. Every listing stays honest and compliant: digital ebook, real $4.99 price, education only, not a lender, broker, or licensed financial advisor, no guaranteed savings, payoff date, enrollment, or income, compensation disclosure included, and no claim that Larry, Mortgage Free Movement, Replace Your University, or the placement partner endorses you or your results. Log every submission — placement, date, route, fee if any, source tag, outcome — so your records prove permission for every live listing. KEEP ONE PLACEMENT LOG, REVIEWED MONTHLY: organization, surface, permission or fee terms, source tag and QR code for print, renewal or expiry date, clicks, book sales, revenue, and enrollments reported by Replace Your University. Renew placements that produce sales before they lapse and retire placements that produce nothing after a fair test; no listing goes live without its tag. This monthly partner review feeds the weekly source review in Lesson 7.1, and your RYU back office walkthrough is Lesson 6.7."
   },
   {
    "title": "5.5 Advanced paid ads — later, after the basics work",
    "point": "TWO LANES — DO NOT CONFUSE THEM. Lane 1, starter placement, starts now: classified listings from Module 4 on sites whose rules allow a digital book — Craigslist (For Sale › Books, by dealer), ClassifiedAds.com, Geebo, Locanto, Oodle, and Adlandpro — including nominal fees where a site charges to post, renew, feature, or use a paid category. Those small listing fees are a normal starter cost, not a contradiction and not advanced advertising. Skip Facebook Marketplace, OfferUp, and Nextdoor for the ebook (Lesson 4.2: downloads prohibited / personal property only). Pay only where the category genuinely fits and digital-book and checkout-link rules allow it, keep a small cap, and track every listing by source. Lane 2, advanced paid ads, comes later: Meta ads (Facebook/Instagram), Google Search and YouTube ads, TikTok ads, native advertising (Taboola/Outbrain), solo ads, and paid influencers. Avoid those until you are comfortable with classifieds, content, search, social, and partner placements; your listings and book page already prove through source tags that homeowners click and buy the $4.99 book; you have built a separate test budget you can afford to lose; and you are ready for the learning journey — testing, making mistakes, reading the numbers, and continuing without chasing losses. Advanced ads amplify a proven listing and page; they cannot rescue one that does not convert. When you test: one platform, one audience, one source-tagged link, budget cap and stop/kill criteria written before spending, any required written approval obtained first, platform rules for financial education and digital goods followed, and success judged by tracked book sales, not clicks. Copy stays compliant: digital ebook, real $4.99 price, education only, no payoff, savings, enrollment, income, or endorsement claims. If a test does not pay for itself in tracked front-end sales, stop it and put the effort back into classifieds, content, and placements that already produce."
   }
  ],
  "checklist": [
   "List 20 partner placements with the exact page or publication, its readers, listing rules or fee, and the written submission route for each",
   "Write your placement request from the Lesson 5.2 template, with the finished ready-to-paste listing, compensation disclosure, and effortless decline",
   "Send written placement requests to your first 5 placements, once each, and log date, route, and source tag for every submission",
   "Submit to community surfaces that accept listings (HOA and neighborhood newsletters, bulletins, boards, resource pages, directories) with tagged link and QR code for print",
   "Create a source tag, tagged link, and QR code for each of your first 5 partners and verify a test click carries the right tag into Supabase/Brevo",
   "Keep nominal listing, renewal, feature, and paid-category fees on Craigslist and other classified sites that allow the digital book capped and source-tracked as normal starter costs (skip Marketplace/OfferUp/Nextdoor ebook listings); write separate go/no-go criteria for advanced paid ads (Meta/Google/YouTube/TikTok/native/solo/influencers): basics proven, test budget built, tracking and compliance ready, stop rule set",
   "Set a monthly placement review from your placement log: permission/fee terms, renewal or expiry dates, listings live, clicks, book sales, fees, and reported enrollments by source; renew what produces before it lapses, retire what does not"
  ]
 },
 {
  "id": "module-6",
  "title": "Module 6 — Capture and Nurture: The Automated Email System",
  "lessons": [
   {
    "title": "6.1 Buyer capture: one front door, every buyer tagged",
    "point": "WELCOME TO MODULE 6 — CAPTURE AND NURTURE: THE AUTOMATED EMAIL SYSTEM. Modules 4 and 5 send homeowners to your book page; this module covers what happens when they buy — buyer capture and source tags, automatic delivery, the 30-day buyer email campaign, continuation at least twice weekly after Day 30, consent, and the buyer pipeline. LESSON 6.1 — BUYER CAPTURE. There is no non-buyer email opt-in or lead-capture form on your book site. Checkout is the capture point: a purchaser's record lands in Supabase/CRM with source tag, buyer tags, and checkout consent for delivery and nurture email. The ?src= tag in the link they clicked must survive into the buyer record so every sale proves which placement produced it. Useful Muse prompt: 'Audit my buyer capture: run test purchases from different source-tagged links and show me the buyer record, tags, checkout consent, and delivery email for each, flagging any missing source, tag, or consent field. Confirm there is no non-buyer opt-in form on my book site.' Capture is complete when a homeowner can arrive from any placement, buy, and be recorded, tagged, delivered, and nurtured without you touching anything."
   },
   {
    "title": "6.2 Orders and buyer tags stay automatic",
    "point": "The Stripe webhook is the source of truth for payment: a paid order updates Supabase, applies the Brevo buyer tags (book, audio, upsell, homeowner companion course), triggers the delivery email, and records the source tag the buyer arrived with; refunds and chargebacks update the order status and remove access and tags automatically. This is what makes the business faceless at the point of sale — checkout, delivery, and tagging happen while you are offline, and the buyer always receives exactly what they paid for. If you are hand-editing buyer status, the automation is broken — fix the webhook, then re-run the test purchase and refund until orders, tags, and delivery emails update on their own. Check the automation weekly: recent orders in Stripe matched against Supabase rows and Brevo tags, with any mismatch investigated the same day."
   },
   {
    "title": "6.3 The 30-day book-buyer email campaign",
    "point": "Muse installs this campaign for you during the Module 3 build — you do not write or hand-send it. It is buyer-only: no non-buyer opt-in sequence exists on your book site. Day 1 delivery sends exactly what the purchaser bought — ebook, ebook plus audiobook, and/or companion course — with access instructions. Days 2–30 are the heaviest and freshest nurture because the purchase is new: daily teaching from the book, chapter by chapter, mainly inviting the buyer to speak with Replace Your University (RYU) to start exploring their mortgage payoff journey. Every email carries your own RYU link, compensation disclosure, conditional education-only language, no payoff/savings/enrollment/income promise, and a working unsubscribe. DO NOT STOP AT DAY 30 — continue at least twice weekly, and you should. Muse knows the nature, voice, themes, and content flow of the first 30, so use the copyable continuation prompt below this video to have Muse write Day 31 and beyond — as many additional emails as you want, at least twice weekly — then approve every email before Muse installs and tests it. Your job is verification: test Day 1 for each purchase combination, Day 2, tags, RYU link, disclosure, and unsubscribe; never hand-send campaign email."
   },
   {
    "title": "6.4 Automated email cadence and consent",
    "point": "Buyer-only cadence and consent. There is no non-buyer opt-in on your book site; only purchasers receive delivery and nurture email. Cadence: Day 1 delivery immediately at purchase; Days 2–30 daily, the heaviest and freshest teaching while the book is new; Day 31 and beyond at least twice weekly — never drop to monthly and disappear. Muse builds the additional Day 31+ emails in the same voice and content flow using the Lesson 6.3 prompt, and you approve them before installation. Consent comes at checkout for delivery and nurture; log consent wording/source and timestamp on every buyer record. Never email purchased, rented, or scraped lists. Every nurture email carries a working unsubscribe; unsubscribes, spam complaints, and hard bounces are suppressed immediately and permanently across nurture and long-term sends (transactional access/receipt handling stays separate and lawful). Monitor delivery, bounces, unsubscribes, complaints, and clicks by source weekly; rising unsubscribes mean fix copy or cadence — but keep at least twice-weekly value after Day 30."
   },
   {
    "title": "6.5 Long-term nurture: at least twice weekly after Day 30",
    "point": "Long-term nurture is buyer-only and at least twice weekly — not monthly. The first 30 days are heaviest and freshest (daily) because the purchase and book are new. From Day 31, keep teaching at least twice a week so the relationship does not go quiet while the homeowner decides. Muse builds the additional emails: copy the Lesson 6.3 continuation prompt, choose how many, and Muse reads the existing 30, continues Day 31+ in the same voice, book themes, and content flow, shows every email for your approval, then installs and tests it in Brevo/backend with your RYU link, disclosure, and unsubscribe. Each email: one mortgage-interest idea taught plainly, one question worth asking, one clear call to action to speak with RYU and start the payoff journey. Education only, conditional, never a payoff date, savings amount, enrollment, or income claim. Judge by RYU-link clicks and enrollments by source; keep bounces/complaints/unsubscribes suppressed."
   },
   {
    "title": "6.6 Buyer pipeline: six clear steps and weekly hygiene",
    "point": "Buyer-only pipeline in six steps: 1) tagged click reaches your book page; 2) purchase creates the buyer record (source, tags, checkout consent); 3) Day 1 delivery plus Days 2–30 daily nurture, then at least twice-weekly continuation; 4) audiobook and/or companion-course purchase is tagged; 5) buyer clicks through to speak with Replace Your University; 6) RYU confirms enrollment — only RYU moves a buyer to enrolled, never assume it. Weekly hygiene in four checks: source and checkout consent present; buyer tags match Stripe; bounces/complaints/unsubscribes suppressed; no buyer stuck by failed automation. There are no non-buyer leads to sort. If it is recorded, it is real; if the buyer pipeline fills itself correctly, the faceless system is working."
   }
   ,
   {
    "id": "lesson-6-7",
    "title": "6.7 Your RYU back office walkthrough",
    "point": "You joined Replace Your University and the RYU Partner Community back in the Module 3 partner step, and you introduced yourself to Larry Beacham by direct message there. This lesson is only the back-office tour. Replace Your University already made the walkthrough video inside your partner back office, so watch it there, in your own account. Click the button below this lesson to log in to your RYU site, then look at the blue panel on the left side of your dashboard — Dashboard, Offers, Organization, Reports, Earnings, Tools. Below Tools, click Back Office Walkthrough (Video) and watch it with your real dashboard in front of you. Then follow Step 1: Build Your … . Step 2: Join the Partner Community is the community you already joined when you enrolled in RYU; use it to open that community and keep your Larry DM thread alive. If you somehow skipped that Module 3 community step, complete it now and message Larry before moving on. Never share screenshots showing your balances, links, billing, or personal details."
   }
  ],
  "checklist": [
   "Run test purchases from different ?src= links and confirm buyer record, source, tags, and checkout consent; confirm no non-buyer opt-in form exists",
   "Run a test purchase and refund; confirm order status, Brevo buyer tags, and delivery email update automatically via webhook",
   "Verify the 30-day book-buyer email campaign Muse installed in Module 3: test Day 1 delivery for each purchase combination (ebook / +audio / +companion course) and the Day 2 email, confirm Days 2–30 carry your RYU next-step link, compensation disclosure, and a working unsubscribe, and check buyer tags — never hand-send",
   "Confirm buyer-only cadence: Day 1 delivery, Days 2–30 daily nurture, Day 31+ at least twice weekly (Muse-built continuation approved by you); no non-buyer opt-in; unsubscribes/suppression honored automatically",
   "Use the 6.3 prompt to have Muse build your Day 31+ continuation batch (at least twice weekly), approve every email, and confirm install/test",
   "Review the pipeline weekly until there are zero records missing source or consent fields and zero buyer tags out of step with Stripe",
   "Log in to your RYU back office, click Back Office Walkthrough (Video) in the left blue panel, and watch it in your own account",
   "Follow Step 1: Build Your …; confirm Step 2 opens the Partner Community you joined in Module 3 and your Larry DM thread is active"
  ]
 },
 {
  "id": "module-8",
  "title": "Module 7 — Run the Business: Scorecard, Weekly Fixes, Reconciliation",
  "lessons": [
   {
    "id": "lesson-8-1",
    "title": "7.1 Your scorecard: what produced the sale?",
    "point": "WELCOME TO MODULE 7 — RUN THE BUSINESS. Setup, classifieds, content, partner placements, and buyer email are running. You joined the Partner Community when you enrolled in RYU in Module 3, and Lesson 6.7 opened your RYU back office walkthrough. This module is three lessons: your scorecard, your weekly rhythm and funnel fixes, and reconciling the money at 30/60/90 days. LESSON 7.1 — YOUR SCORECARD: WHAT PRODUCED THE SALE? Source tracking lives here, not in a separate lesson, and Muse maintains the scorecard; you review and decide. CLASSIFIEDS FIRST: listings live by site and renewals due (Craigslist, ClassifiedAds.com, Geebo, Locanto, Oodle, Adlandpro — only where digital-book rules allow), clicks, book sales, audiobook/companion-course attach rate, refunds, and net after processor fees. THEN FOLLOW THE BUYER: there is no non-buyer email opt-in on your book site. The journey is tagged click → purchase → Day 1 delivery → Days 2–30 daily nurture → Day 31+ at least twice-weekly teaching → RYU next-step click → RYU-confirmed enrollment → payout expected vs. received. Track only what you can verify in Stripe, your order/buyer records, Brevo, and your RYU dashboard — never invent qualified/appointment stages RYU does not show you. ZERO UNTAGGED PLACEMENTS: one ?src= tag per placement, surviving into the buyer record, so every sale has a return address. Renew producers before they lapse, improve near-producers, retire non-producers after a fair test. YOUR MOVE: copy the Muse scorecard prompt below this video; Muse builds and updates the scorecard and source log, you spot-check the proof and decide."
   },
   {
    "id": "lesson-8-4",
    "title": "7.2 Run the week and fix the funnel",
    "point": "Numbers only help if they change the week. This lesson combines your weekly rhythm with reading the funnel — one calm system: position the book, check the numbers, fix one stage, repeat. DAILY, CLASSIFIEDS FIRST (about 15 minutes): confirm listings are live and compliant, renew or improve one listing, make one placement/content action, and close out the log. Volume is leverage only inside each site's rules — never duplicate ads or category-stuff. WEEKLY: batch next week's content, review every source (keep, improve, or retire), and choose ONE funnel stage to fix. DIAGNOSE BY STAGE: no clicks → hook, title, cover image, or category fit; clicks but no book sales → page, trust, price presentation, mobile load, buy button; book sales but no RYU next-step clicks → click-test the book QR, thank-you page, and email links, then strengthen the approved invitation (Days 2–30 daily, Day 31+ at least twice weekly) without stronger promises; RYU clicks but few enrollments → review whether placements attract real homeowners, never fix it with bigger claims. Change one variable at a time and give it a fair test. YOUR MOVE: ask Muse to read the scorecard, name the weakest stage, and propose one fix with a test window; you approve it and next week's numbers judge it."
   },
   {
    "id": "lesson-8-5",
    "title": "7.3 Reconcile the money and review 30/60/90",
    "point": "Trust the system, then tie out the money. WEEKLY RECONCILIATION: Stripe payouts vs. order records vs. scorecard net, with refunds/chargebacks reflected in access, tags, and revenue; investigate every mismatch while it is small and file records for taxes. Muse can prepare the tie-out from exports/screenshots you provide; you review and approve. RYU: only RYU-confirmed enrollments count; expected pay is $1,000 per qualifying enrolled/onboarded homeowner, paid weekly under program terms — compare expected vs. received, and if pay is missing check your exact link, source tag, and conversion status before raising it through the partner community/channel with dates and records. DATED ACTIVITY LOG: listings, renewals, content, placements, and tests, current from day one through day 90 — your business record and guarantee documentation; Muse can maintain it from the scorecard, but the activity must be real and yours. 30/60/90 REVIEW: at 30, are classifieds live and producing clicks? At 60, which sources produce buyers and RYU clicks? At 90, scale producers, improve near-producers, retire dead weight, and choose the next tests. Judge the day by placements shipped, the week by conversion, and the month by income — sales and enrollments are conditional results. YOUR MOVE: reconcile this week, file the log, then graduate to Module 8 certification and system audit."
   }
  ],
  "checklist": [
   "Use the Lesson 7.1 prompt to have Muse build your scorecard/source log; spot-check Stripe, orders, Brevo, and RYU records",
   "Zero untagged placements: every live classified/content/partner placement carries one ?src= tag that survives into the buyer record",
   "Classifieds first daily: listings live/compliant, renewals current, one placement/content action, 15-minute close-out log",
   "Weekly: batch content, review sources (keep/improve/retire), choose ONE funnel stage to fix and give it a fair test",
   "Confirm buyer journey tracking: purchase → delivery → Days 2–30 daily → Day 31+ at least twice weekly → RYU click → confirmed enrollment → payout",
   "Complete weekly reconciliation: Stripe/orders/scorecard and RYU enrollments vs. payouts; dated activity log current",
   "Calendar your 30/60/90 reviews: scale producers, improve near-producers, retire non-producers, choose next tests"
  ]
 },
 {
  "id": "module-9",
  "title": "Module 8 — Graduation: Certification and System Audit",
  "lessons": [
   {
    "id": "lesson-9-1",
    "title": "8.1 Asset audit: every account, page, and tracker in your name",
    "point": "WELCOME TO MODULE 8 — GRADUATION: CERTIFICATION AND SYSTEM AUDIT. This final module proves the whole machine works and belongs to you: an asset audit, a final end-to-end system audit, the guarantee restated, and certification sign-off with your next 90 days planned. Lesson 8.1 is the asset audit. Verify the whole machine: profiles, GitHub Pages site and domain/HTTPS, Supabase buyers/orders/auth, Brevo sequences and buyer tags, Stripe checkout/upsell/webhook, Debra live chat on your site, your unique partner link in every placement, journey tracker, enrollment ledger, and scorecard. Confirm every account is owned by you — including after a Done For You handover: repo, Supabase, Brevo, Stripe, and domain in your name, agency build access removed or intentionally kept, two-factor authentication on everywhere. Confirm your signed resell-rights acknowledgment is on file, your pages still carry the required disclaimers and compensation disclosure, and no page, listing, or email contains guarantee or unauthorized endorsement language. An asset you do not own or cannot log into is not an asset."
   },
   {
    "id": "lesson-9-2",
    "title": "8.2 Final system audit: test the whole machine end to end",
    "point": "Certification is a system audit, not a performance. Run the full path exactly as a homeowner would, and log pass/fail on each step: (1) click your own tagged placement link and confirm the source tag lands in Supabase; (2) buy the book with the audio add-on and companion-course upsell on your own card, confirm Stripe order, webhook, Brevo buyer tags, delivery email, and access all fire; (3) confirm the thank-you page and delivery email present the next step with your partner link and compensation disclosure, and click through to the partner form landing page with attribution intact (stop at the landing page — never submit a fake homeowner form); (4) message Debra live chat on your site and confirm she answers and routes correctly; (5) refund the test purchase and confirm order status, tags, and access update; (6) scan every page, listing, and email for broken links, stale prices, missing disclaimers, and promise language. Fix every failure and re-test before you sign off — this audit is the standard your business runs at after graduation."
   },
   {
    "id": "lesson-9-3",
    "title": "8.3 Guarantee conditions, restated",
    "point": "Complete all modules and the completion checklist, actively apply the training for 90 days with documented activity, and if you earned no income from applying it, request the $100 enrollment refund within 90 days of completing the course, with documentation, by email to hello@mortgagefreemovement.com or live chat on this site; approved refunds return to the original payment method within 10 business days. The guarantee is that conditional refund only — never a guarantee of income, sales, enrollments, or payoff timelines. Your dated activity log of placements, listings, and content is the documentation, which is why Module 7 had you keep it from day one."
   },
   {
    "id": "lesson-9-4",
    "title": "8.4 Ongoing training and community rhythm",
    "point": "Faceless does not mean alone. You already joined the RYU Partner Community in Module 3, immediately after enrolling in Replace Your University, and you introduced yourself to Larry Beacham by direct message there. Use the gold Open the RYU Partner Community button below this video (https://www.skool.com/ryu-partner-program-4179/about) to open the community you belong to, update Larry in that same DM thread as you reach graduation, and keep the community part of your weekly rhythm: check training updates and announcements, bring your scorecard and source numbers to your weekly review, and test placement ideas that are converting for other partners, always within the rules and tracked by source. Stay current with training updates and compliance refreshers as Larry publishes them. Partner terms, intake process, link formats, and payout details can change — work from Replace Your University's current written terms, not memory, and re-test your partner link placements after any partner change. Platform rules for classifieds and social sites change too; a listing format that was compliant last quarter can get an account flagged this quarter, so check rules when you renew."
   },
   {
    "id": "lesson-9-5",
    "title": "8.5 Congratulations, Certified MPS — certificate and your next 90 days",
    "point": "CONGRATULATIONS — YOU DID IT. You finished the training, built the machine, and stayed with it. Remember why you started: freedom for your family, income that is not tied to a clock, a business you actually own. You are now a Certified Remote Mortgage Payoff Specialist (MPS) with Mortgage Free Movement. CLAIM YOUR CERTIFICATE below: enter your full name exactly as you want it printed and tap Email my certificate — your personalized PDF certificate is emailed to your account email. Print it, frame it, and let it remind you that you finish what you start. Keep your certification packet filed: completed modules and checklists, signed asset audit, passed end-to-end system audit log, resell-rights acknowledgment, partner link and payout confirmation, and dated activity log. Your next 90 days: position the book every day, renew and improve weekly, scale converting sources, test new placements, and let consistency compound. Sales and enrollments are conditional outcomes, never promised targets. Take action today: claim your certificate, stay connected in the Partner Community you joined when you enrolled in RYU, and place the book today."
   }
  ],
  "checklist": [
   "Sign off your asset audit: accounts owned by you, 2FA on, agency access reviewed, disclaimers and compensation disclosure verified, resell-rights acknowledgment on file",
   "Pass the final system audit end to end (tagged click → test purchase with add-on/upsell → delivery → partner link attribution → Debra chat → refund) and file the dated pass/fail log",
   "Confirm in writing: your unique partner link, payout method/schedule for the weekly $1,000-per-enrollment pay, and tax onboarding",
   "File your completed modules/checklist record and dated 90-day activity log where you can produce them",
   "Open the RYU Partner Community you joined in Module 3 (button in Lesson 8.4), update Larry Beacham in your DM thread, and set a monthly compliance/platform-rules review",
   "Write your next-90-days plan: weekly placement/content/classified targets, sources to scale, placements to test"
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
  const { data: access } = await client.from("course_access").select("status, course, source").eq("email", email).maybeSingle();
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
  const FINAL_LESSON_ID = "lesson-9-5";
  const FINAL_MODULE_ID = lessonModule.get(FINAL_LESSON_ID) as string;
  const PRIOR_LESSON_IDS = [...lessonModule.keys()].filter((id) => id !== FINAL_LESSON_ID);
  const ownerTest = access.source === "owner" || access.status === "test";
  const completionState = async () => {
    const [{ data: progressRows }, { data: watchedRows }] = await Promise.all([
      client.from("course_progress").select("module_id").eq("email", email).in("module_id", [...lessonModule.keys()]),
      client.from("video_progress").select("video_id").eq("email", email).eq("completed", true).in("video_id", [...lessonModule.keys()]),
    ]);
    const done = new Set<string>([
      ...((progressRows ?? []).map((r: { module_id: string }) => r.module_id)),
      ...((watchedRows ?? []).map((r: { video_id: string }) => r.video_id)),
    ]);
    const priorDone = PRIOR_LESSON_IDS.filter((id) => done.has(id)).length;
    return { done, priorDone, priorTotal: PRIOR_LESSON_IDS.length,
      remaining: PRIOR_LESSON_IDS.length - priorDone,
      finalUnlocked: ownerTest || priorDone >= PRIOR_LESSON_IDS.length };
  };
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
  // Green-gate checkboxes (Lesson 3.10) persist per member in course_progress
  // as "gate-<id>" rows. Muse never checks these; the student does.
  const GATE_IDS = new Set<string>(["gate-site-pages", "gate-site-domain", "gate-site-identity", "gate-optin-form", "gate-optin-unsubscribe", "gate-chat-works", "gate-checkout-book", "gate-checkout-audio", "gate-checkout-course", "gate-checkout-all", "gate-pay-decline", "gate-pay-duplicate", "gate-pay-refund", "gate-delivery-exact", "gate-delivery-qr", "gate-delivery-access", "gate-email-inbox", "gate-email-nurture", "gate-email-links", "gate-partner-tracking", "gate-security", "gate-live-purchase"]);
  let reject: string | null = null;
  let rejectCode: string | null = null;

  if (req.method === "POST") {
    let certBody: Record<string, unknown> = {};
    try { certBody = await req.clone().json(); } catch { /* handled below */ }
    if (certBody.action === "issue_certificate") {
      const fullName = clean(certBody.full_name, 80).replace(/\s+/g, " ");
      if (fullName.length < 3 || !/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(fullName)) {
        return json({ ok: false, error: "Enter your full name exactly as you want it printed on your certificate." }, 400, origin);
      }
      const requiredIds = [...lessonModule.keys()];
      const [{ data: progressRows }, { data: watchedRows }] = await Promise.all([
        client.from("course_progress").select("module_id").eq("email", email).in("module_id", requiredIds),
        client.from("video_progress").select("video_id").eq("email", email).eq("completed", true).in("video_id", requiredIds),
      ]);
      const done = new Set<string>([
        ...((progressRows ?? []).map((r: { module_id: string }) => r.module_id)),
        ...((watchedRows ?? []).map((r: { video_id: string }) => r.video_id)),
      ]);
      const missing = requiredIds.filter((id) => !done.has(id));
      if (missing.length && !ownerTest) {
        return json({
          ok: false, code: "course_incomplete",
          error: `Your certificate unlocks when every lesson is complete. You have ${requiredIds.length - missing.length} of ${requiredIds.length} lessons complete — finish the remaining ${missing.length}, then come back and claim it.`,
          completed_lessons: requiredIds.length - missing.length, total_lessons: requiredIds.length,
        }, 403, origin);
      }
      const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const suffix = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => alphabet[b % alphabet.length]).join("");
      const proposedId = `MFM-${new Date().getFullYear()}-${suffix}`;
      const { data: claimRows, error: claimError } = await client.rpc("claim_certificate_request", {
        p_email: email, p_user_id: user.id, p_full_name: fullName,
        p_certificate_id: proposedId, p_is_test: ownerTest && missing.length > 0,
      });
      if (claimError || !claimRows?.length) {
        console.error("certificate claim failed", claimError?.message);
        return json({ ok: false, error: "We could not prepare your certificate just now. Please try again in a minute." }, 500, origin);
      }
      const claim = claimRows[0];
      if (!claim.claimed) {
        return json({
          ok: false, code: "rate_limited", certificate_id: claim.certificate_id,
          error: "Your certificate was just sent — check your account inbox (and spam/promotions). If you need it resent, wait a minute and try again.",
        }, 429, origin);
      }
      const issuedDate = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York", month: "long", day: "numeric", year: "numeric",
      }).format(new Date(claim.issued_at));
      const pdf = certificatePdf(fullName, issuedDate, claim.certificate_id);
      const firstName = esc(fullName.split(" ")[0]);
      const subject = "Congratulations — your Certified MPS certificate is here";
      const html = `<div style="font-family:Arial,sans-serif;color:#16233a;line-height:1.6;max-width:640px;margin:0 auto;padding:24px">
        <p style="letter-spacing:2px;color:#c68f23;font-weight:bold;font-size:12px">MORTGAGE FREE MOVEMENT</p>
        <h1 style="font-family:Georgia,serif;font-size:30px;margin:8px 0">Congratulations, ${firstName} — you did it.</h1>
        <p>You finished the <strong>Remote MPS Certification Training + Launch Kit</strong>, built your system, and stayed with it. Your personalized certificate is attached as a PDF.</p>
        <p>You are now recognized as a <strong>Certified Remote Mortgage Payoff Specialist (MPS)</strong> with Mortgage Free Movement.</p>
        <p>Print it. Frame it. Then take the next step today: position the book, stay connected in the Partner Community you joined when you enrolled in RYU, and let consistency compound over your next 90 days.</p>
        <p style="color:#5c687c">Certificate ID: ${esc(claim.certificate_id)}<br>Date of completion: ${esc(issuedDate)}</p>
        <p>We are proud of you.<br><strong>Larry Beacham</strong><br>Beacham Enterprises</p>
      </div>`;
      const sent = await sendEmail(email, subject, html, undefined, undefined, [{
        name: "Mortgage-Free-Movement-Certified-MPS-Certificate.pdf", content: base64(pdf),
      }]);
      if (!sent.ok) {
        await client.from("certificate_issuances").update({
          email_status: "failed", last_email_at: new Date(Date.now() - 61_000).toISOString(),
          updated_at: new Date().toISOString(),
        }).eq("email", email);
        return json({ ok: false, error: "Your certificate is ready, but the email did not go through. Please try again." }, 502, origin);
      }
      await client.from("certificate_issuances").update({
        email_status: "sent", brevo_message_id: sent.messageId || null,
        updated_at: new Date().toISOString(),
      }).eq("email", email);
      return json({
        ok: true, certificate_id: claim.certificate_id, issued_date: issuedDate,
        email, subject, sender: "Mortgage Free Movement <hello@mortgagefreemovement.com>",
        message: `Congratulations! Your certificate was emailed to ${email}.`,
      }, 200, origin);
    }
  }

  if (req.method === "POST") {
    let body: Record<string, unknown> = {};
    try { body = await req.json(); } catch { /* fall through to read */ }
    const moduleId = clean(body.module_id, 40);
    const lessonId = clean(body.lesson_id, 40);
    const gate = await completionState();
    if (!gate.finalUnlocked && ((body.action === "complete_lesson" && lessonId === FINAL_LESSON_ID) ||
        (body.action === "complete" && moduleId === FINAL_MODULE_ID))) {
      rejectCode = "final_lesson_locked";
      reject = `Keep going — Lesson 8.5 is locked until you complete everything above it. You have ${gate.priorDone} of ${gate.priorTotal} lessons complete; finish the remaining ${gate.remaining} and that section will automatically open.`;
    } else if (body.action === "complete_lesson" && lessonModule.has(lessonId)) {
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
    } else if ((body.action === "gate_check" || body.action === "gate_uncheck") && GATE_IDS.has("gate-" + clean(body.gate_id, 40))) {
      if (body.action === "gate_check") await markRows(["gate-" + clean(body.gate_id, 40)]);
      else await clearRows(["gate-" + clean(body.gate_id, 40)]);
    } else if (body.action === "uncomplete" && moduleLessons.has(moduleId)) {
      await clearRows([moduleId, ...(moduleLessons.get(moduleId) ?? [])]);
    }
  }

  // Retroactive credit: lessons whose video the tracker already recorded as
  // fully watched count as complete, even if finished before this shipped.
  const { data: watched } = await client.from("video_progress")
    .select("video_id").eq("email", email).eq("completed", true).like("video_id", "lesson-%");
  const gateBeforeRetro = await completionState();
  const watchedIds = (watched ?? [])
    .map((r: { video_id: string }) => r.video_id)
    .filter((id: string) => lessonModule.has(id) && (gateBeforeRetro.finalUnlocked || id !== FINAL_LESSON_ID));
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
  const gate = await completionState();
  const visibleModules = gate.finalUnlocked ? MODULES : (MODULES as { id: string; title: string; lessons: { id?: string; title: string; point: string }[]; checklist?: string[] }[]).map((mod) => ({
    ...mod,
    lessons: mod.lessons.map((lesson) => lessonIdOf(lesson) === FINAL_LESSON_ID ? {
      ...lesson, locked: true,
      point: `🔒 Keep going — this final section is locked until you complete everything above it. You have ${gate.priorDone} of ${gate.priorTotal} lessons complete. Finish the remaining ${gate.remaining} lesson${gate.remaining === 1 ? "" : "s"} and Lesson 8.5 will automatically open so you can claim your personalized Certified MPS certificate by email.`,
    } : lesson),
  }));
  return json({
    ok: !reject, ...(reject ? { error: reject, code: rejectCode || undefined } : {}),
    email, access_status: access.status,
    course: "Remote MPS Certification Training + Launch Kit",
    modules: visibleModules,
    final_lesson_id: FINAL_LESSON_ID,
    final_lesson_locked: !gate.finalUnlocked,
    final_lesson_owner_bypass: ownerTest && gate.priorDone < gate.priorTotal,
    final_unlock: { completed_prior: gate.priorDone, total_prior: gate.priorTotal, remaining: gate.remaining },
    completed: doneIds.filter((id: string) => moduleLessons.has(id) && (gate.finalUnlocked || id !== FINAL_MODULE_ID)),
    completed_lessons: doneIds.filter((id: string) => lessonModule.has(id) && (gate.finalUnlocked || id !== FINAL_LESSON_ID)),
    gate_checked: doneIds.filter((id: string) => GATE_IDS.has(id)).map((id: string) => id.slice(5)),
  }, reject ? 409 : 200, origin);
});
