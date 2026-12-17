// Gated course content for Remote MPS Certification Training + Launch Kit.
// Model taught: Larry's book site (the root mortgagefreemovement.com model) is
// what MPSs learn to build for themselves using Muse, step by step.
// Larry grants MPSs resell rights to The FLIP Method book, the add-on(s), and the
// homeowner companion-course upsell — not this MPS training course, sold through the MPS's OWN Stripe account, keeping 100% of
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
    "point": "Welcome in — I'm Debra, your guide through every lesson. This tour shows you what you are building (a faceless business: position The FLIP Method book as the bait, earn daily on the front end, $1,000 per homeowner who enrolls with our preferred partner on the back end), how the classroom works (modules and lessons on the left, video and notes on the right, mark each lesson complete and watch your progress bar move, checklist at the end of every module), and what is coming: Orientation (your build decision, how you get paid, your first 7 days, the guarantee, tools, resell rights), Module 1 Foundations, Module 2 Positioning, Module 3 Build Your Book Site, Modules 4–5 Classifieds, Content, and Partner Placements, Module 6 Automated Email Capture and Nurture, Module 7 The Partner Handoff, Module 8 Placements, Content, and Conversion, and Module 9 Graduation and Certification. Start today: finish Orientation, make your build decision, start your dated activity log, and block your calendar. You are never alone — Larry and Debra are with you every step."
   },
   {
    "id": "lesson-orientation-agency",
    "title": "Done For You agency setup — optional ($67)",
    "point": "Agency setup is NOT required. The training videos walk the entire build step by step, and Module 3 gives you the exact prompts, so you can build it yourself and learn the skill. This optional Done For You offer is for MPSs who are scared of the tech, are non-technical, or would rather leverage their time selling than configuring accounts, DNS, and webhooks. For a one-time $67, Larry's agency builds your book-site funnel for you on your own accounts: an exact clone of Larry’s standard setup installed on your own structure — your GitHub, Supabase, Brevo, Stripe, and domain or free GitHub Pages address — edited with your details. It is not a subdomain of Larry’s site and does not depend on Larry’s accounts: your business stands on its own. No custom redesign, copy, pricing, or features: sales/book page, checkout and upsell wired to your own Stripe (book $4.99, audiobook add-on $12, companion-course upsell $37), personalized book QR code and checkout/access/course next steps carrying your RYU appointment link, email and delivery setup in Brevo, leads/orders in Supabase, Debra live chat, privacy/terms pages, and publishing on your domain or a free GitHub Pages address. Everything is tested end to end before handover — test purchase, delivery emails, lead capture, chat, and a test refund — so your site goes live working, with no issues left for you to debug. You own every account and keep 100% of your front-end sales before processor fees, refunds, and taxes; access is by invite/collaborator only and you never send passwords. Stripe identity, bank, and tax verification can only be completed by you. What it does not include: your daily activity, content, ads or ad spend, lead generation, ongoing edits after handover unless separately agreed in writing, third-party fees (domain, email, Stripe/processor fees, taxes), or any guarantee of sales, income, enrollments, or payoff results. HOW IT WORKS: use the checkout button below this video to purchase first. Right after payment you land on a thank-you page requesting your full details — complete that short intake form (your details, domain/address choice, RYU appointment link, and account invite status — never logins or passwords) and your order enters our queue. Larry is notified on payment and again when your intake arrives. Your timeline is confirmed once your intake and account access are complete, and nothing goes live and no DNS changes without your approval. If you would rather build it yourself, skip this lesson and go to Module 3 — either path leads to the same business. Pick the one you will actually finish, and do not stall in between."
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
    "point": "Larry's front end brings people in, this course trains you, and you then build your own version of Larry's book site — the root mortgagefreemovement.com model — using Muse (Module 3), or Larry's agency builds it for you (Orientation Lesson 2). The FLIP Method book educates motivated homeowners and produces your daily front-end sales under your resell rights (Lesson 0.8), the homeowner companion-course upsell ($37) is also yours to resell through your own Stripe; this MPS training course itself is not yours to resell, and qualified homeowners are handed into the Replace Your University process for the back end."
   },
   {
    "title": "0.4 How you get paid — front end and back end",
    "point": "Front end (daily sales): under Larry's resell-rights grant (Lesson 0.8), sell the book ($4.99), add-ons/upsells — audio add-on $12, other add-ons/upsells at prices you set — and the homeowner companion-course upsell at $37, all through your own Stripe checkout (Module 3). You keep 100% of the sale price, before Stripe/processor fees, refunds/chargebacks, taxes, and your tool/ad costs. Back end: $1,000 for each homeowner who enrolls through Replace Your University, paid weekly by RYU. The $1,000 is not paid for a lead, a book buyer, a homeowner companion-course buyer, a booked call, or a handoff that does not enroll. Both sides are conditional on your activity, buyer/homeowner decisions, RYU acceptance/enrollment, and RYU's written terms; complete any RYU payout/tax onboarding exactly as RYU directs and confirm payout details in writing. Nothing in this course guarantees sales, income, enrollments, or payoff results."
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
    "point": "Keep Orientation light: you do not need a phone for this business, and you will not be calling, texting, or directly contacting homeowners. This is faceless by design — you position The FLIP Method book, the book educates the homeowner, and Replace Your University's specialists handle every homeowner conversation. For now, just note the accounts you will open later, just in time in Module 3: Muse, GitHub, Supabase, Brevo, Stripe, and a domain registrar. Lesson 3.3 walks through each one step by step when you actually need it, including signing up for Muse through Larry's affiliate link [MUSE AFFILIATE LINK / ID — to be provided by Larry] and joining the Telegram group for tokens. Three ground rules until then: every account stays in your own name and email, two-factor authentication goes on, and you never share passwords or secret keys with anyone — invite/collaborator access only. That is the whole checklist for Orientation. Finish the module, then let Module 3 handle the setup."
   },
   {
    "title": "0.8 Resell rights terms — summary (final legal terms govern)",
    "point": "TERMS SUMMARY — read this before you list anything for sale. This lesson summarizes the resell-rights terms in plain language; it is not the legal agreement. The final written legal terms Larry issues govern, and if this summary and those terms ever differ, the legal terms control. (1) WHAT YOU MAY RESELL: Larry grants you, as an enrolled MPS in good standing, the right to resell The FLIP Method book, the authorized add-on(s) (for example the audio add-on), and the homeowner companion-course upsell ($37). You do not receive rights to resell, share, or sublicense this Remote MPS Certification Training + Launch Kit. Sell the authorized homeowner offers using the sales model taught here — your own version of the root mortgagefreemovement.com book site, built by you with Muse or for you under Done For You. (2) YOUR STRIPE, YOUR 100%: all resales run through your OWN Stripe account (and your own GitHub, Supabase, Brevo, domain). You keep 100% of front-end sale prices — book, add-ons/upsells, and homeowner companion course — before Stripe/processor fees, refunds/chargebacks, taxes, and your own costs. Larry does not take a cut of your front-end sales, and Larry is not responsible for your fees, refunds, taxes, or customer service on your sales. (3) PRICES: sell the book at $4.99 and the audio add-on at $12 as taught; further add-ons/upsells at prices you set [SET YOUR PRICE]; the homeowner companion-course upsell at $37. Do not change the book, audio, or homeowner companion-course prices unless Larry confirms a change in writing. (4) NO ENDORSEMENT CLAIMS: you may state factually that you are a Remote MPS / Remote Mortgage Payoff Specialist trained through this course and that the book and homeowner companion course are Larry's materials you are authorized to resell. You may not claim that Larry, Mortgage Free Movement, or Replace Your University endorses you, your business, your prices, or your results beyond that authorized statement, and you may not use their names, logos, or likenesses in ads or pages except as the legal terms expressly allow. (5) NO GUARANTEES, EVER: you may not guarantee income, earnings, book or homeowner companion-course sales, homeowner enrollments, savings, or any mortgage payoff date or amount — to buyers, homeowners, or recruits. Every earnings or results statement must carry a clear conditional disclaimer: results depend on daily activity, buyer/homeowner decisions, and (for the back end) actual RYU enrollment. (6) COMPLIANCE AND DISCLAIMERS REQUIRED: your pages, checkout, emails, and posts must carry the required disclaimers (education only; not a lender/broker/licensed financial advisor unless you hold that license; no guaranteed payoff or income; compensation disclosure where required, including that you may be compensated if a homeowner enrolls through RYU), plus working privacy, terms, refund, and contact pages. You are responsible for your own marketing compliance, email consent (opt-in and honoring opt-outs), platform rules, and taxes. (7) NO SUBLICENSING: your resell rights are yours alone. You may not resell, transfer, rent, or sublicense the resell rights themselves, sell 'master resell rights,' give the book, add-on, or homeowner companion-course files away free as a lead magnet unless Larry authorizes it in writing, or enroll others as resellers — unless Larry gives you prior written permission for that specific arrangement. No buyer receives rights to this MPS training course from you, because you have no right to sell, share, transfer, or sublicense it. (8) BACK END UNCHANGED: resell rights do not change the back end. You still earn $1,000 for each homeowner who actually enrolls through Replace Your University, paid weekly by RYU, under RYU's written terms — not per lead, book sale, homeowner companion-course sale, call, or handoff, and never guaranteed. (9) REVOCATION FOR MISUSE: Larry may suspend or revoke your resell rights (and course access) for misuse — including guarantee/income/payoff claims, false endorsement claims, sublicensing, spam or non-consented email, selling altered or pirated copies, or other breaches of the legal terms or compliance rules. If rights are revoked, you must stop selling and remove the offers as directed; sales already completed through your Stripe remain your responsibility for delivery, refunds, and taxes. (10) OWNERSHIP: the book, add-ons, homeowner companion-course content, MPS training content, and brand remain Larry's (or the respective owners') intellectual property; resell rights are a license to sell, not ownership. Do not edit the book or homeowner companion-course content and present it as the original, and do not remove copyright or disclaimer notices. If any part of this summary is unclear, ask before you sell — 'I did not know' does not cure a guarantee claim or an unauthorized sublicense."
   }
  ],
  "checklist": [
   "Watch the Welcome tour (Orientation Lesson 1) and mark it complete",
   "Watch Orientation Lesson 2 and record your decision: Done For You ($67 one-time, checkout below the video, then the intake form) or DIY with Muse in Module 3 — no stalling between paths",
   "If DFY: complete the intake form and provide accounts (invited access, never passwords), domain, activated Stripe, business info, and your approval contact; your timeline is confirmed after intake and account access are complete",
   "Meet Replace Your University in Orientation and note: you will set up your RYU partner account and connect your partner link into your book/system; enroll as a partner via the button below that video, and if you are a homeowner, take the journey yourself too",
   "Write your 90-day 'why' and your weekly hours commitment",
   "Draw your funnel from the template in the lesson, labeling front-end sales vs. the RYU back end, and mark which site you are modeling: the root mortgagefreemovement.com book site",
   "Save the one-page compensation summary: resell the book, add-on, and homeowner companion course through your own Stripe — not this MPS training, keep 100% front end before fees/taxes; $1,000 per RYU-enrolled homeowner, paid weekly by RYU; nothing guaranteed",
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
    "point": "Learn this for your own understanding, so you can position the book accurately and create honest content around it — not so you can explain it to a homeowner yourself. Most homeowners have never looked at the Total of Payments or TIP (Total Interest Percentage) on their loan documents, and many do not realize how much of each early payment goes to interest rather than principal, or how the interest portion changes over the life of the loan. Understand the basics well enough to recognize the problem the book addresses: a homeowner can pay on time for years and still send a very large share of their money to interest. That understanding shapes everything you publish — the headline on your book page, the angle of a post or short video, the words you use to describe who the book is for. The book itself does the educating. Your job is to position that education where a motivated homeowner can find it, accurately and without exaggeration, and let the book, the site, and the built-in next steps carry it from there."
   },
   {
    "title": "1.2 What The FLIP Method teaches",
    "point": "Read the book and know what is actually in it, chapter by chapter, so everything you publish about it is true. You are positioning this book as the bait for a motivated homeowner who wants to accelerate mortgage payoff without extra payments or changing their lifestyle, so your page copy, posts, and short content should describe the book's real contents: how mortgage interest really works, why the standard path costs so much, and the cash-flow strategy the book lays out for the right homeowner. When you know the book, you can write an honest book page, choose content angles that match its chapters, and point to the right chapter in a post without inventing claims the book never makes. You never need to summarize it live for anyone — the book educates the homeowner, your site presents the offer, and the next steps built into the funnel lead qualified homeowners onward. Know the book, position the book, and let the book do the teaching."
   },
   {
    "title": "1.3 Your role — position the book, stay faceless",
    "point": "Your role is faceless by design: you position The FLIP Method book where motivated homeowners can find it, and the system does the rest. The book educates the homeowner. Your book site presents the offer and takes the order. On-site chat and email answer the routine questions and deliver what was purchased. The built-in next steps lead qualified homeowners to our preferred partner, whose own specialists handle every homeowner conversation from there. You are not a lender, broker, loan officer, or licensed advisor, and you never present yourself as one unless you hold that license. You do not take loan applications, collect sensitive financial documents, quote rates or terms, or decide eligibility — the partner runs its own process and makes its own enrollment decision directly with the homeowner. There is no chasing friends and family, no talking to strangers, no cold calling, and no direct selling in this model. You position the bait, you watch the journey through your dashboards, and you earn on the front end when the book sells and on the back end when a homeowner enrolls through the partner."
   },
   {
    "title": "1.4 Compliance from day one",
    "point": "Because your marketing is published content — a book page, posts, short videos, emails — compliance lives in what you publish. No guaranteed payoff dates, savings amounts, enrollment, or income claims, for homeowners or for yourself, anywhere in your copy. Keep the required disclosures where a homeowner will actually see them: on the book page, at the offer and checkout, and at the next step that leads to our preferred partner, including the disclosure that you may receive compensation if a homeowner enrolls through the partner. The same rules bind your resell marketing (Lesson 0.8): no claim that Larry, Mortgage Free Movement, or the partner endorses you or your results beyond what is authorized, no sublicensing your resell rights, and conditional-earnings language on every earnings statement. Before anything goes live, read it once as a regulator would: every claim conditional, every disclosure visible, nothing promised that is not in writing from the source."
   },
   {
    "title": "1.5 What never to promise",
    "point": "Never promise, in any page, post, video, or email: a payoff date or an amount saved; that our preferred partner will accept or enroll any particular homeowner; any price, term, or guarantee on the partner's behalf beyond the partner's own written terms; that the book alone will produce a result; or that front-end sales or $1,000 enrollments are typical or guaranteed for any MPS. If it is not in writing from the source, it does not go in your copy — the honest line is that the details are determined in the next step, and the funnel's next step is where the homeowner gets them. This protects the homeowner, protects you, and keeps your positioning clean: the book is the bait, the interest problem is real, and the next step decides the rest."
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
    "point": "You do not have to choose who this is for. The homeowner is already defined: a motivated homeowner who wants to accelerate mortgage payoff without extra payments or changing their lifestyle. That homeowner is already looking — searching, scrolling, watching — for a way to get out from under the interest they are paying. Your job is to position The FLIP Method book where that homeowner can find it, let the book educate them, and let the built-in next steps on your site, in your emails, and through your partner link lead qualified homeowners to our preferred partner. You stay faceless throughout: no chasing friends and family, no talking to strangers, no cold calling, no direct selling. Everything in this module is about positioning — the message on the page, the profile that carries the link, the content that points to the book — so the right homeowner finds the bait on their own."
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
    "point": "Write a short, honest why you can publish where it helps your positioning — an about section on your book site, a profile bio, the opening line of a piece of content. The heart of it is simple: homeowners deserve to understand how much interest they are paying and to learn that another path may exist, and the book is how they learn it. Keep it credible and grounded in the interest problem, with no earnings claims, no lifestyle-as-proof, and nothing that pretends you are a lender or financial advisor. You are not performing this why for anyone; you are publishing it once, in writing, so a homeowner who finds your book understands the mission behind it — and so you remember, on the slow days, exactly who the bait is positioned for."
   }
  ],
  "checklist": [
   "Complete the homeowner-message worksheet: the motivated homeowner, the interest problem, and the book as the bait and next step",
   "Write and review your one-sentence homeowner message against the examples, ready to publish on your book page, profiles, and content",
   "Check every profile that will carry your book link: clean business name, plain-English homeowner-education line, correct book-site link, no hype",
   "Save your short why where you can publish it — book-site about section, profile bio, or content — with no earnings claims or lender/advisor positioning"
  ]
 },
 {
  "id": "module-3",
  "title": "Module 3 — Build Your Faceless Book Site with Muse: The Offer and Front-End Funnel (Launch Kit Build)",
  "lessons": [
   {
    "title": "3.1 The model you are copying: Larry's book site, rebuilt as yours",
    "point": "Open the root mortgagefreemovement.com book site and study it as your template — not to copy Larry's identity, but to copy the model: a focused book sales page, a low-ticket checkout, an add-on and upsell step, email capture and delivery, on-site chat for routine questions, and a clear, tracked next step that leads qualified homeowners to our preferred partner. Your version runs on your domain, your GitHub, your Supabase, your Brevo, and your Stripe, under your business name and positioning (Module 2), selling under the resell rights in Lesson 0.8. Why a $4.99 book beats a free PDF: a buyer has raised a hand and paid, which makes that homeowner far more serious than a free-download list, and the sale itself is front-end income you keep. The whole model is faceless — the book educates, the site sells, chat and email support, and the partner link carries qualified homeowners onward while you watch the numbers. Nothing about the model guarantees sales; it gives your daily positioning somewhere effective to point."
   },
   {
    "title": "3.2 The offer stack, pricing, and your resell rights",
    "point": "Core offer: The FLIP Method ebook, $4.99. Add-on at checkout: audiobook, $12. Homeowner companion-course upsell: $37. This is the homeowner course offered after the book purchase — it is not this Remote MPS training, which you may not resell. Further add-ons and upsells are yours to price — mark them [SET YOUR PRICE] until you decide, for example a printable workbook and tracker bundle [SET YOUR PRICE] that is delivered automatically like everything else in the funnel. Only sell what Larry's resell-rights grant covers (the book, authorized add-on(s), and the homeowner companion course — not this MPS training) or what you created yourself; never sell personalized financial advice as an upsell, never give the book or homeowner companion-course files away free, and never sublicense your resell rights (Lesson 0.8). You keep 100% of each front-end sale price before Stripe and processor fees, refunds and chargebacks, taxes, and your own tool and ad costs — price with those costs in mind, and decide your refund policy before launch and publish it on your terms page."
   },
   {
    "title": "3.3 Account setup, step by step (do this before any building)",
    "point": "This lesson is your overview of the build platforms. Start enrolling now using the enrollment links below this video, in this order. Create every account yourself, in your own name and a business email you control, with a unique password in a password manager and two-factor authentication on. Never share passwords — not with your Muse assistant, not with Larry's agency on Done For You; use collaborator or invite access where a tool offers it. (1) Muse: Muse is the platform. Larry named his own Muse assistant Ace; yours is your own assistant, and you can name yours whatever you like. Enroll through Larry's Muse referral link using the Muse button below this video [LARRY'S MUSE REFERRAL LINK — to be inserted] (referral disclosure: Larry may earn a commission, credit, or other referral benefit at no extra cost to you), then confirm you can start a chat or project for the build and name your assistant. If the Muse button is not active yet, ask Debra before enrolling another way so Larry's referral is connected. (2) GitHub: use the GitHub button below this video, create your account, verify your email, and turn on 2FA; your site code and GitHub Pages hosting live here. (3) Supabase: use the Supabase button below this video, create your account and one project for this funnel; note the project URL and publishable/anon key for public pages, and keep the service-role and secret keys server-side only. (4) Brevo: use the Brevo button below this video, create your account, add your sender name and email, and start domain authentication (Lesson 3.5) so delivery email does not land in spam. (5) Stripe: use the Stripe button below this video, create your account, and complete activation fully — legal and business name, tax ID details, bank account for payouts, and identity verification; only the owner can do this, on DIY and DFY alike. Confirm payouts are enabled before you sell. (6) Domain: use the domain button below this video to search for and register your domain in your own name with auto-renew on, or confirm a domain you already own at your registrar. (7) Telegram: join the Telegram group when Larry provides the group link [TELEGRAM GROUP LINK — to be provided by Larry] and follow the pinned steps to get your tokens [TOKEN DETAILS — to be confirmed by Larry], verifying receipt in your asset tracker. Never share passwords, recovery codes, seed phrases, or secret keys in Telegram, chat, or code. (8) Log every account, plan, cost, and renewal date in your asset tracker, and record which email owns each account. Budget note: your domain, email tiers, and Stripe fees are your business costs; keeping 100% of the sale price means these costs are yours too. Replace Your University is separate from these build platforms and is not in this button list: it has its own Orientation lesson, where you enroll as a partner and connect your own partner link. There is nothing for you to build inside Replace Your University."
   },
   {
    "title": "3.4 Building with Muse: workflow and example prompts",
    "point": "Work like a client directing a builder: one step at a time, review before anything publishes, and never paste secret keys (Stripe secret key, Supabase service-role key, Brevo API key) into chat or code — tell your Muse assistant the name of the secret and where it will be stored server-side instead. Keep a build log: date, prompt, what changed, link or commit. EXAMPLE PROMPTS — copy, then replace the brackets: (A) Plan first: 'I am building my own version of a faceless book sales site modeled on mortgagefreemovement.com. My domain is [yourdomain.com], my positioning is [one sentence from Module 2], and my stack is GitHub Pages, Supabase, Brevo, and my own Stripe. Before building anything, give me a step-by-step build plan: pages, tables, emails, on-site chat, checkout and upsell flow, partner-link tracking, and a test checklist. Flag anything that needs my decision, and do not publish or change DNS without my approval.' (B) Build the pages: 'Build the static pages for my book site: home/book sales page, checkout page linking to Stripe hosted Checkout, add-on/upsell page, thank-you page, privacy, terms, refund, disclaimer, and contact pages. Book $4.99, audio add-on $12, other add-ons [SET YOUR PRICE]. Mobile-first, one call to action per page, on-site chat available for routine questions, and a clear tracked next step to our preferred partner for qualified homeowners. Include these disclaimers verbatim: [paste required disclaimers]. No income, savings, or payoff guarantees anywhere. Show me a private preview first.' (C) Wire the backend: 'Create the Supabase schema for leads and orders (fields, tags, consent, source, status) with row-level security so public pages can only insert leads, and an Edge Function that verifies the Stripe webhook signature, marks orders paid, tags buyers in Brevo, and triggers the delivery email. Secrets must live in server-side environment/config only, never in the repo. Explain each table and function before I approve.' (D) Stripe checkout and upsell: 'Set up Stripe products and prices for the book ($4.99), audio add-on ($12), my upsell [name, SET YOUR PRICE], and homeowner companion-course upsell ($37), using hosted Checkout so card details never touch my site. Add the order-bump/upsell step and the decline path, success and cancel URLs, receipts, and the webhook events for paid, refunded, and chargeback. Test mode first; list exactly what I must click in Stripe myself.' (E) Email, chat, and partner link: 'Draft and wire my Brevo emails — welcome, purchase delivery with access link, post-purchase next step carrying my tracked partner link — with buyer tags for book, audio, upsell, and homeowner companion course. Set up the on-site chat so routine questions are answered and anything it cannot answer is logged for me, and make sure every partner link on the site and in email carries my tracking so clicks and enrollments trace back to me. Show me every message for approval before it can send.' (F) Test and launch audit: 'Run an end-to-end test with me: test purchase, webhook, Supabase order row, Brevo tag, delivery email, on-site chat test, partner-link click tracking, and test refund. Then audit the site for broken links, missing disclaimers, guarantee language, exposed secrets, and mobile layout, and give me a launch checklist with go/no-go on each item. Do not go live until I say so.' Rule for every prompt: if your assistant's output invents a price, term, link, or claim you did not give it, stop and correct it — placeholders stay placeholders until you or Larry set them."
   },
   {
    "title": "3.5 Domain and DNS, step by step",
    "point": "(1) Decide your address: your root domain (yourdomain.com) for the book site, mirroring Larry's root-site model, or a subdomain (book.yourdomain.com) if the root already does another job. (2) In GitHub, open your repo's Pages settings and enter the custom domain first, so GitHub can verify it. (3) At your registrar, add exactly the DNS records GitHub's Pages settings instruct for your choice — typically a CNAME record pointing a subdomain to your GitHub Pages host, or the A/ALIAS records GitHub lists for a root domain; copy values character for character, never from memory. (4) Wait for propagation, confirm GitHub shows the domain verified, then enable Enforce HTTPS and confirm the padlock on every page. (5) Brevo sending authentication: add the SPF, DKIM, and DMARC records Brevo gives you for your domain, then verify inside Brevo before sending delivery email. (6) Do not delete or overwrite existing MX (email) records while adding web and sending records — screenshot your DNS before changing anything so you can roll back. (7) Test: root and www both resolve to the right place, http redirects to https, and a test email from Brevo passes authentication. On Done For You, the agency prepares the exact records and you approve and enter them at your registrar; DNS is never changed without your sign-off."
   },
   {
    "title": "3.6 The pages: what each one must contain",
    "point": "Build these pages, modeled on the root book site, in your own words and positioning: (1) Home/book sales page — who it helps, the interest problem, what the book teaches (chapter-level honesty, no hype), price ($4.99), what they get and how it is delivered, the audio add-on mention, one buy call to action, on-site chat for routine questions, your business name and educator-not-lender positioning, and the required disclaimers in the footer. (2) Checkout — Stripe hosted Checkout (Lesson 3.10); your site never collects card details. (3) Add-on/upsell page or order bump — audio $12 and/or your [SET YOUR PRICE] upsell, with a clear yes and an equally clear no/decline path; no pre-checked boxes, no countdown lies. (4) Homeowner companion-course upsell page ($37) — what the homeowner course teaches and who it is for, with your checkout; this page must never offer or imply resale of the Remote MPS training. No income claims and no endorsement claims beyond Lesson 0.8. (5) Thank-you page — confirm the purchase, say the delivery email is coming and from what sender, and give the tracked next step toward our preferred partner for qualified homeowners. (6) Privacy policy — what you collect (name, email, order data), why, which processors handle it (Stripe, Supabase, Brevo, chat provider), and how to contact you. (7) Terms and refund policy — what is sold, delivery method, resell-rights limits for buyers, your refund terms, and the final-legal-terms-govern line. (8) Disclaimer page and footer — education only; not a lender, broker, or licensed financial advisor (unless you are); no guaranteed savings, payoff date, enrollment, or income; you may be compensated if a homeowner enrolls through our preferred partner. (9) Contact page — a working support email and the on-site chat. Every page: mobile-first, readable type, working links, your business name on it — a buyer must always know who they paid, because through your Stripe, that is you."
   },
   {
    "title": "3.7 Build step 1 — GitHub repo and GitHub Pages",
    "point": "(1) Create a repository for the site (for example yourdomain-site) under your GitHub account. (2) Have Muse build the pages from Lesson 3.6 into the repo in small, reviewed commits — you approve the private preview before anything is public. (3) In repo Settings, then Pages, publish from the branch and folder your Muse assistant specifies and confirm the temporary GitHub Pages URL loads every page. (4) Connect your custom domain and DNS (Lesson 3.5) and enforce HTTPS. (5) Confirm no secret keys are anywhere in the repo or page code — public pages may hold only public/publishable keys and public checkout links. (6) Keep a simple change habit: every edit is a commit with a plain-English message, so any bad change can be rolled back. If you are on Done For You, the agency builds in your repo (invited access) and hands over the repo, the Pages settings, and the change log."
   },
   {
    "title": "3.8 Build step 2 — Supabase leads, orders, and auth",
    "point": "(1) Create your Supabase project (Lesson 3.3) and note the project URL and publishable/anon key. (2) Tables: leads (id, name, email, source, tags, consent and consent timestamp, created_at) and orders (id, email, items, amount, currency, Stripe session/payment id, status — pending/paid/refunded/chargeback, source, created_at). Add a course_access table if course buyers get gated login access (email, status, course, created_at), and fields or a table for partner-link clicks so you can see which source sent a homeowner onward. (3) Turn on row-level security: public pages may insert a lead and nothing else; order and access changes happen only server-side. Test that an anonymous visitor cannot read your leads or orders. (4) Use Supabase Auth if buyers log in for gated delivery, tied to the email used at checkout, with a password-reset flow tested. (5) Edge Functions do the server work: lead capture (validate, store, tag in Brevo, send welcome), the Stripe webhook handler (Lesson 3.10), partner-link click logging, and any gated-content check. (6) Secrets — service-role key, Stripe secret and webhook keys, Brevo API key — live only in Edge Function environment/config, never in the repo, page code, chat, or screenshots. (7) Test with dummy data first, then delete the dummy rows or tag them test so your numbers stay clean."
   },
   {
    "title": "3.9 Build step 3 — Brevo email",
    "point": "(1) Verify your sender identity and authenticate your domain (SPF/DKIM/DMARC, Lesson 3.5) before any real send. (2) Create your list and tags: lead, book buyer, audio buyer, upsell buyer, course buyer, sent to partner, test. (3) Build and approve three emails first: welcome/lead email (what this is, what happens next, book link), purchase delivery email (access or download link for exactly what they bought, support contact, refund terms line), and post-purchase next-step email (the tracked partner link for qualified homeowners, the compensation disclosure, and a link back to the site's chat for routine questions). (4) Wire the triggers: lead form to welcome; Stripe webhook paid to buyer tags plus delivery; refund or chargeback to tags and access removed and a courteous notice. (5) Send every email to yourself first: check spam folder, links, mobile layout, unsubscribe footer, and your physical or business contact details as Brevo requires. (6) Module 6 loads the 7-email nurture sequence on top of this foundation. Only email people who opted in or bought from you, and honor unsubscribes immediately — your sender reputation is a business asset, and in a faceless model your email is one of the main ways the journey keeps moving without you."
   },
   {
    "title": "3.10 Build step 4 — Stripe products, checkout, and webhook",
    "point": "All of this is your Stripe account; you keep 100% of sale prices before fees, refunds, and taxes. (1) Products and prices: book $4.99, audio add-on $12, your add-ons and upsells [SET YOUR PRICE], homeowner companion-course upsell ($37). Name products exactly as buyers should see them on receipts and statements, and set your statement descriptor to something buyers will recognize (unrecognized descriptors cause chargebacks). (2) Use Stripe hosted Checkout or payment links so card details never touch your site; set the success URL to your thank-you page and the cancel URL back to the sales page, collect email, enable receipts, and decide tax settings with your tax advisor. (3) Webhook: point a Stripe webhook at your Supabase Edge Function; it must verify the webhook signature, then on payment success mark the Supabase order paid with items and amount, apply Brevo buyer tags, grant access, and trigger the delivery email. On refund and chargeback events it updates order status, removes tags and access, and logs the event. Make the handler idempotent — Stripe can send the same event twice, and a buyer must never be double-tagged, double-emailed, or double-granted. (4) Build everything in Stripe test mode first: test purchase, declined card, refund, and webhook delivery all verified in the Stripe dashboard event log. (5) Switch to live keys only after the Lesson 3.13 test matrix passes in test mode, then repeat one small real purchase on your own card and refund it. (6) Keep the Stripe secret key and webhook signing secret server-side only (Lesson 3.8); the publishable key is the only Stripe key that may appear in page code."
   },
   {
    "title": "3.11 The upsell step: order bump and post-purchase offer",
    "point": "Sequence: book ($4.99), then audio add-on ($12) as an order bump or immediate post-purchase offer, then your [SET YOUR PRICE] upsell, then thank-you and delivery. Rules: (1) one clear offer per step, price stated before the yes button, and a decline link as easy to find as the accept button; (2) only offer what your resell rights cover or what you created, and deliver every accepted item automatically via the webhook and Brevo path — test each combination (book only; book plus audio; book plus audio plus upsell; declined upsell); (3) use one-click post-purchase charging only if your Stripe setup properly supports it with the buyer's clear consent to the additional charge — otherwise send them through a normal checkout for the add-on; never charge a card for anything the buyer did not explicitly accept; (4) the order record, receipt, tags, and delivery email must match exactly what was accepted; (5) no fake scarcity, no pre-checked add-ons, no guarantee language on the upsell page. Track attach rate (Lesson 3.16): the upsell raises order value, but daily positioning is what creates orders in the first place."
   },
   {
    "title": "3.12 Build step 5 — Book, site, chat, email, and partner-link tracking",
    "point": "This is the step that makes the model faceless: every handoff a homeowner needs is built into the funnel, and every step is tracked back to you. (1) The book and site: your book page presents the offer, Stripe takes the order, and the thank-you page confirms the purchase and shows the tracked next step. (2) On-site chat: routine questions about the book, delivery, and next steps are answered in the chat on your site; anything the chat cannot answer is logged where you can review it, so no homeowner is left stuck and you are never on call. (3) Email: the welcome, delivery, and post-purchase next-step emails (Lesson 3.9) carry the homeowner forward automatically, each with the right links and disclosures. (4) The partner link: every next-step link to our preferred partner — on the thank-you page, in the post-purchase email, and anywhere else it appears — carries your tracking, so a homeowner who enrolls traces back to you for the $1,000 back end. Use a source tag per placement where your tools allow, so you can see which page or email sent them. (5) Logging: leads, orders, chat starts, email tags, and partner-link clicks land in Supabase and Brevo with source and timestamp, so you can watch the whole journey — book view, purchase, next step, enrollment — from your dashboards without ever contacting the homeowner. Test the full chain yourself before launch: buy the book, receive the delivery email, ask the chat a question, click the partner link, and confirm every step was recorded against your tracking."
   },
   {
    "title": "3.13 Test end to end: the pre-launch test matrix",
    "point": "Do not sell until every row passes, in Stripe test mode first and then with one small live purchase you refund: (1) sales page loads on mobile and desktop, HTTPS padlock, all links work, disclaimers present, no guarantee language; (2) lead form submits, Supabase lead row appears with source, tags, and consent, Brevo tag applied and welcome email received; (3) checkout completes for each offer combination (Lesson 3.11), webhook fires and signature verifies, Supabase order row paid with the right items and amount, Brevo buyer tags applied, delivery email arrives with working access or download, receipt received with a recognizable descriptor; (4) declined card fails gracefully with no access granted; (5) duplicate webhook event does not double-deliver; (6) on-site chat answers a routine question and logs one it cannot answer, post-purchase email arrives, and clicking the partner link records the click against your tracking with the right source tag; (7) refund updates order status, removes tags and access, and the buyer is notified; (8) privacy, terms, refund, disclaimer, and contact pages live and accurate; (9) no secret keys in repo or page source; anonymous access cannot read leads or orders; (10) domain, www, and http-to-https redirects all correct. Log each test with date and result; fix failures now, not after a real buyer hits them. On Done For You, the agency runs this matrix and shows you the results before handover — still run your own test purchase after handover."
   },
   {
    "title": "3.14 Launch checklist: going live in the right order",
    "point": "(1) Prices final: book $4.99, audio $12, add-ons and upsells priced (no [SET YOUR PRICE] left on a live page), homeowner companion-course upsell priced at $37. (2) Stripe live mode: products and prices recreated or confirmed live, live webhook endpoint active, payouts enabled, statement descriptor set. (3) DNS final, HTTPS enforced, Brevo domain authenticated, delivery and welcome emails approved by you. (4) On-site chat live and tested, post-purchase email carrying your tracked partner link, and a test click confirmed in your tracking. (5) Disclaimers, privacy, terms, refund, and contact pages reviewed against Lesson 0.8 and Module 1 — no income or payoff guarantees, no unauthorized endorsement claims. (6) One real purchase and refund on your own card, verified in Stripe, Supabase, and Brevo. (7) Soft launch: start positioning the book (Modules 4 and 5) and watch the first orders, emails, chat logs, and partner-link clicks in your dashboards; fix friction before driving wider traffic. (8) Daily monitoring for week one: Stripe payments and disputes, webhook failures, Brevo bounces, chat questions the system could not answer, and your scorecard. (9) Backups and access: asset tracker updated, 2FA on everywhere, recovery codes stored, agency and collaborator access reviewed (remove build access you no longer need). Launch is a checklist, not a feeling — and a live funnel with no daily positioning still sells nothing."
   },
   {
    "title": "3.15 Daily positioning activity: the book offer, every day",
    "point": "Front-end income comes from daily positioning, not from having a funnel. A working day is faceless and simple: publish or place one piece of content that positions the book — a post, a short video, a placement where motivated homeowners already are — with a clear link to your book page; check your dashboards for orders, chat logs, email activity, and partner-link clicks; and fix or improve one thing the numbers point to. Everything points to the same bait: the book page, where the site, chat, and email carry the homeowner forward without you. Log what you published, where, and what it produced (Module 8), so you learn which placements actually sell books. Activity is controllable; sales are not guaranteed — judge the day by positioning completed, and the week by results."
   },
   {
    "title": "3.16 Tracking the sales backend",
    "point": "Reconcile three views weekly: Stripe (gross sales by product — book, audio, upsell, course — processor fees, refunds and chargebacks, payouts), Supabase orders and leads (items, source and tags, buyer list, partner-link clicks by placement), and your scorecard (book sales, add-on and upsell attach rate, course sales, gross vs. net after fees, conversion by source, partner-link clicks and enrollments reported back to you). Tag every link by source so you know which placement produced each sale and each homeowner sent onward. This dashboard view is how you watch the journey in a faceless model — you see the book sell, the next step clicked, and the enrollment reported, all without contacting the homeowner. Keep records for taxes; keeping 100% of the sale price means the fees, refunds, and taxes are also yours."
   },
   {
    "title": "3.17 Positioning the book without hype — and what happens after the book",
    "point": "Position the book the same honest way everywhere it appears: the interest problem, what the book teaches, the $4.99 price, and the next step. That formula works on your book page, in a post, and in a short video, and it never needs a payoff-date, savings, income, or endorsement promise to be compelling — the interest problem is real, and the book is the education. After the sale, the system carries the homeowner: delivery email with exactly what they bought, the nurture sequence (Module 6), on-site chat for routine questions, and the tracked partner link that leads qualified homeowners to our preferred partner, whose specialists handle every conversation from there. Course buyers get their course access and onboarding next step automatically. Your part stays the same at every stage: position the bait well, watch the dashboards, and let the book, the site, and the partner do the rest."
   }
  ],
  "checklist": [
   "Study the root mortgagefreemovement.com book site and map your version page by page (Lesson 3.6)",
   "Map your offer stack on one page: book $4.99, audio add-on $12, add-ons/upsells [SET YOUR PRICE] until priced, homeowner companion-course upsell ($37); confirm every item is covered by your resell rights (Lesson 0.8)",
   "Create and secure every account in your own name with 2FA: Muse, GitHub, Supabase, Brevo, Stripe (fully activated, payouts enabled), domain registrar; log them in your asset tracker; never share passwords or secret keys",
   "Run the Muse workflow (Lesson 3.4): plan prompt first, build in reviewed steps, private preview before publishing, build log kept",
   "Connect domain/DNS: GitHub Pages custom domain verified, registrar records copied exactly, HTTPS enforced, Brevo SPF/DKIM/DMARC verified, existing MX records untouched",
   "Publish all pages on GitHub Pages: sales, checkout link, add-on/upsell, thank-you, privacy, terms/refund, disclaimer, contact — mobile-checked, disclaimers present, no guarantee or unauthorized endorsement language",
   "Create Supabase leads/orders (and course_access/auth if you gate delivery) with row-level security; secrets server-side only, never in the repo or page code",
   "Set up Brevo: verified sender and authenticated domain, list and buyer tags, welcome + delivery + post-purchase next-step emails approved and self-tested",
   "Create Stripe products/prices and hosted Checkout in your own Stripe; wire the signature-verified, idempotent webhook to Supabase orders + Brevo tags/delivery, including refund/chargeback handling; test mode first",
   "Build the upsell step (audio $12, then your upsell) with explicit accept/decline and delivery tested for every combination",
   "Wire the faceless handoff chain: on-site chat answering routine questions and logging the rest, post-purchase email, and your tracked partner link on the thank-you page and in email, with source tags per placement",
   "Pass the full Lesson 3.13 test matrix, then the Lesson 3.14 launch checklist including one real purchase + refund, before real traffic",
   "Set your daily positioning target — content or placements pointing to the book page — and log day one",
   "Set up the sales tracker: Stripe vs. Supabase vs. scorecard, gross/fees/refunds/net by product and source, plus partner-link clicks and reported enrollments"
  ]
 },
 {
  "id": "module-4",
  "title": "Module 4 — Lead Generation I: Classifieds and Faceless Content",
  "lessons": [
   {
    "title": "4.1 Your faceless traffic map: where homeowners find the book",
    "point": "You do not build a list of people — you build a list of places. A motivated homeowner who wants to accelerate mortgage payoff without extra payments or changing their lifestyle is already searching; your job is to position The FLIP Method book where that search lands. Map four placement types: (1) classified and marketplace listings that sell the book as a product (Lessons 4.7–4.8); (2) search pages — your book site plus simple education pages a homeowner can find by searching mortgage-interest questions (Lesson 4.5); (3) social profiles and posts that act as permanent signposts to your book page (Lessons 4.3–4.5); (4) partner resource pages, newsletters, and bulletins that carry your link (Module 5). For every placement, record the site, category or page, city if local, the rules for digital goods and outside links, renewal date, and its own source-tagged link (for example yoursite.com/?src=marketplace). The homeowner finds the book, reads, and checks out on their own schedule — the listing, the site, and the automated email do the work, and you stay faceless."
   },
   {
    "title": "4.2 Launch sequence: publish your classified listings first",
    "point": "Classifieds are your first traffic because the buyer intent is already there: someone browsing a marketplace or classified site is looking to buy something. Publish in this order — Facebook Marketplace, Nextdoor, and Craigslist in your city first, then OfferUp, ClassifiedAds.com, Geebo, Locanto, Oodle, and Adlandpro once your copy is proven (the full playbook is Lesson 4.7 and the ready-to-use templates are Lesson 4.8). Every listing follows the same rules: sell the book as a product, say plainly that it is a digital ebook delivered by email after checkout on your site, state the real $4.99 price, show the real book cover, and carry that site's own ?src= tagged link so the sale proves where it came from. Where a site bans digital goods or outside links in that category, do not list there — a removed listing or a banned account costs more than one sale earns. Publish, verify each link clicks through to the right page with the right source tag, log the listing and its renewal date, and let the listing work while you are offline."
   },
   {
    "title": "4.3 Faceless content pillars",
    "point": "Content exists to be found, not to make you known. Build every post, page, and video from three pillars: (1) Teach the interest — how mortgage interest is calculated, why early payments are mostly interest, what Total of Payments and TIP mean on loan documents; (2) Share book ideas — one chapter idea or worksheet question at a time, ending with the book as the next step; (3) Answer searched questions — the exact questions homeowners type into search, answered plainly and conditionally. Homeowner stories only with written permission, never framed as typical results, and never with a payoff date, savings amount, or income claim. Every piece is faceless by design: book-cover and inside-page images, worksheet and calculator screenshots, plain graphics with one idea per image — no face, no lifestyle imagery, no earnings screenshots. Each piece carries one call to action: the book page link with its source tag. Write a bank of twelve hooks from the three pillars once, then reuse the bank across classifieds, search pages, and social posts instead of inventing new material daily."
   },
   {
    "title": "4.4 Faceless short video: screen, pages, and one idea",
    "point": "Short video works without you on camera and without becoming an influencer. Use formats that never need your face: a screen recording of the loan calculator or a worksheet, book pages and chapter headings with captions, a simple slide sequence with one idea per slide, or a voiceover over those visuals if you choose — captions alone are enough. One idea per video: one interest fact, one question to ask a lender, one chapter idea from the book. Open with the searched question in plain words, teach the one idea in under a minute, and close with the same next step every time — the book, $4.99, digital download, link in the profile or description with its source tag. Batch-produce: record or build several videos in one sitting, schedule them, and move on. Judge a video by profile clicks and book sales carrying its source tag, not by views or likes, and never promise a payoff date, savings amount, enrollment, or income in a caption, title, or thumbnail."
   },
   {
    "title": "4.5 SEO and social posts that work while you are offline",
    "point": "Treat search pages and social posts as signposts, not a stage. For search: give your book page and each education page a title built from the words a homeowner actually searches — how mortgage interest works, why early mortgage payments are mostly interest, questions to ask your lender — then answer that one question honestly on the page, in plain language, with the book as the next step and the required disclaimers in the footer. For social: keep each profile clean and consistent (business name, one plain-English line about homeowner mortgage education, correct book-site link), pin one post that explains the book and links to it, and publish from your twelve-hook bank on a set schedule you can batch in advance. Then leave the posts to work. There is no daily routine of chasing reactions or replies, and no requirement to be present, seen, or available — a post that ranks in search or sits pinned on a profile keeps sending homeowners to the book page while you do nothing. Check weekly which posts and pages produced clicks and sales by source tag; publish more of what produced sales and retire what produced nothing."
   },
   {
    "title": "4.6 Daily placement close-out (15 minutes)",
    "point": "Your daily activity is placements, not people. Before you log off, run the same fifteen-minute close-out: (1) confirm every classified listing is still live and renew or refresh each one inside its site's own rules and schedule — never repost around a rule to get a second listing; (2) publish or schedule the next item from your content bank if one is due; (3) check clicks and book sales by source tag so you know which placement produced each sale; (4) log the day — listings live, items published, clicks, book sales, and revenue — with zero as a valid entry and an unlogged day as the only failure. Front-end sales you keep at 100% before processor fees, refunds, and taxes are built one day of placed, working listings and posts at a time, and nothing here guarantees a sale on any given day. Judge the day by placements live and logged; judge the week by clicks and sales by source."
   },
   {
    "title": "4.7 The classifieds playbook: sell the book as a product",
    "point": "WHY THIS WORKS — BAIT FOR HUNGRY FISH: the FLIP Method book is your primary tool because it speaks to homeowners already seeking payoff without extra payments or a lifestyle change. Larry created it to give homeowners clarity on what their mortgage really costs and a path designed to accelerate payoff. Homeowners who want the next step are led right from the book to Replace Your University (our preferred partner — name reserved for training), tracked back to you as the Remote MPS; you do not participate in that process, you watch the journey: yes, onboarding, enrollment, $1,000 per enrolled homeowner paid weekly. Our preferred partner has helped over 2,000 homeowners this year alone and has been in business nearly 15 years. FINDING HOMEOWNERS: never chase friends and family, strangers, or cold call — the beauty of the system is you may never have to speak to anyone; the book, site, and chat do the talking. SETUP VS TRAINING: business setup is free (free site in place); professional training and real human support are what the $100 pays for. THE DISTINCTION THAT KEEPS YOU POSTING: classified sites ban selling an opportunity, services, and business opportunities — but selling a book is selling a product. On classifieds you are a bookseller, full stop. No income claims, no recruiting, no 'join my team', no opportunity language in the listing, title, or photos. The opportunity, if it is ever presented, is presented later on your own site through your own funnel — never in the classified ad. THE SITES, IN ORDER OF REAL TRAFFIC: (1) Facebook Marketplace + Facebook Groups — Marketplace is for products, so list the book honestly as a digital ebook; Groups (local, homeowner, community, book groups) follow each group's own rules — read them, get an admin's written okay if unsure, and never spam. (2) Nextdoor — For Sale & Free plus a free business page; homeowner-heavy, high-trust, hyperlocal. (3) OfferUp — mobile-first product listings. (4) Craigslist — books/media and general for-sale categories in your city; follow its posting rules, one ad per category per city, no duplicate or keyword-stuffed ads. (5) ClassifiedAds.com — free general classifieds, long run times. (6) Geebo — human-moderated, scam-conscious. (7) Locanto, Oodle, Adlandpro — smaller/international reach; worth a listing for extra exposure, expect modest traffic. Start with Marketplace, Nextdoor, and Craigslist in your city; add the rest once your listing copy is proven. HONEST DIGITAL DISCLOSURE (non-negotiable): title and description must say ebook / digital download, delivered by email/link after checkout on your site — never imply a physical book ships, never use a photo that suggests otherwise, and state the real price ($4.99). If a site requires a physical item or bans digital goods or outside links in that category, do not list there — a removed listing or banned account costs more than one sale earns. RULES THAT PROTECT YOUR ACCOUNTS: one account, your real name/details; no duplicate ads across cities you don't serve; no bait pricing ($1 / free when it costs $4.99); no income, savings, payoff, or endorsement claims; the listing itself carries the full description and the source-tagged checkout link so the buyer can complete the purchase on your site without any back-and-forth; checkout, delivery, add-ons, and automated email all happen inside your system; honor every site's terms and remove/refresh listings per its rules instead of reposting around them."
   },
   {
    "title": "4.8 Classified listing templates, lead flow, and source tracking",
    "point": "TEMPLATE A — MARKETPLACE / OFFERUP / NEXTDOOR (product listing): Title: 'The FLIP Method — Ebook (Digital Download) — Mortgage Payoff Education'. Description: 'Digital ebook, delivered by email after checkout — no physical book ships. The FLIP Method explains, in plain language, how mortgage interest works and the questions to ask your lender about paying your home off sooner. 15 chapters plus worksheets and a loan calculator. $4.99, instant access. Checkout on my site: [yoursite.com/?src=marketplace].' TEMPLATE B — CRAIGSLIST / CLASSIFIEDADS / GEEBO / LOCANTO / OODLE / ADLANDPRO: Title: 'Homeowner ebook: how mortgage interest really works (digital, $4.99)'. Body: 'I sell a short ebook, The FLIP Method, that walks through how interest is calculated on a 30-year mortgage, why early payments are mostly interest, and eleven questions to ask your lender. It is a digital download (PDF by email), $4.99, checkout on my website: [yoursite.com/?src=craigslist-city]. Education only, not financial advice; no payoff is promised or guaranteed.' TEMPLATE C — FACEBOOK GROUP (only where group rules allow product posts): 'Neighbors — here is an ebook on how mortgage interest works and paying a home off sooner, The FLIP Method. It is digital, $4.99, checkout here: [yoursite.com/?src=fbgroup-name]. Admins, please remove if not allowed.' PHOTOS: real book cover image, one inside-page/worksheet screenshot, no stock lifestyle or money imagery, no before/after or income screenshots. LEAD FLOW: listing → buyer clicks the source-tagged link in the listing → buyer checks out on your site (book, audio add-on, upsell) → delivery email and automated nurture (Module 6) → the book's own next step leads qualified homeowners to Replace Your University, tracked back to you. The whole flow runs without you: no buyer needs an answer from you before checkout, because the listing, the book page, and the delivery email already say what it is, what it costs, and how it arrives. Never take payment inside a classified app for a digital good unless that platform explicitly supports it and you can still deliver and track the buyer. SOURCE TRACKING: one tagged link per site — yoursite.com/?src=marketplace, ?src=nextdoor, ?src=offerup, ?src=craigslist-[city], ?src=classifiedads, ?src=geebo, ?src=locanto, ?src=oodle, ?src=adlandpro, ?src=fbgroup-[name] — and a matching tag in Supabase/Brevo so every lead, sale, and enrollment proves which site produced it. Log weekly by source: listings live, link clicks if available, book sales, revenue. Keep posting where sales prove out; retire sites that only produce spam. Refresh cadence: follow each site's renewal rules (typically weekly), update the description seasonally, and never let a stale listing promise a price or format that changed. Watch the lesson videos above, then work from this text and the templates as your reference."
   }
  ],
  "checklist": [
   "Build your faceless traffic map: classified sites, search pages, social profiles, and partner placements, each with its rules, renewal date, and source-tagged link",
   "Publish classified book listings on Marketplace, Nextdoor, and Craigslist first (then OfferUp, ClassifiedAds, Geebo, Locanto, Oodle, Adlandpro) using the Lesson 4.8 templates, each with its own ?src= tagged link",
   "Verify a test click from each listing lands on the book page carrying the right source tag into Supabase/Brevo",
   "Draft 3 content pillars and a bank of 12 post hooks; build every item faceless (book pages, worksheets, calculator, plain graphics)",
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
    "point": "A partner placement is a link or listing sitting where homeowners already look — not a relationship you have to work. The businesses and groups that meet homeowners (realtors, lenders, insurers, employers, community groups, HOAs, libraries, local publications) each have surfaces that carry written material: a resource page on their website, a newsletter, a bulletin, a community board, a new-homeowner packet, a benefits or education page. Your target is that surface. Build a list of 20 placements, and for each one record the organization, the exact page or publication, who reads it, whether outside links or paid listings are accepted, any listing fee, the written submission route (an email address or a submission form), and the source-tagged link and QR code you would give that placement. You are not asking anyone to sell for you, endorse you, or send you people — you are asking whether a clearly labeled book listing may sit on a page their readers already use, so a homeowner who wants it can click and check out on your site."
   },
   {
    "title": "5.2 The written placement request",
    "point": "Every partner placement starts and ends in writing — one short email or form submission the partner can approve, paste, or decline without ever speaking to you. Keep it value-first and ready to use: name the exact page or publication, supply the finished listing so they do no work, and make declining effortless. TEMPLATE: 'Hello — I publish a homeowner education ebook, The FLIP Method ($4.99, digital download), that explains in plain language how mortgage interest works and the questions to ask a lender about paying a home off sooner. Would you be willing to include it on your [resource page / newsletter / bulletin]? Here is a ready-to-paste listing: The FLIP Method — a short ebook on how mortgage interest really works. $4.99, digital download: [yoursite.com/?src=partner-name]. Education only, not financial advice; no payoff is promised or guaranteed. I may be compensated if a homeowner who buys the book later enrolls with our preferred partner. If it is not a fit, no reply is needed and I will not write again. If a listing fee applies, please send the rate in writing.' Send once, log the date and placement, and move on: a yes becomes a live placement with its own tagged link, and silence is also an answer. Never ask for a meeting, a call, or an introduction, and never claim the partner endorses you — a placement is a listing, not an endorsement."
   },
   {
    "title": "5.3 Community placements: boards, bulletins, and resource pages",
    "point": "Community surfaces work the same faceless way: your written listing sits where local homeowners already read. Look for HOA and neighborhood newsletters, community and church bulletins, library and community-center boards and resource pages, employer benefits and education pages, local directories, and homeowner or book groups whose rules allow product posts. For each surface, read the submission rules first — who may submit, whether commercial listings are allowed, whether a fee applies, the deadline, and the exact format — then submit in writing through the stated route with the finished listing, your source-tagged link, and a QR code where print is involved. Print placements carry the short written-out web address plus the QR code, so a reader can reach checkout from the page alone. Pay only a stated, written listing fee you have decided in advance is worth testing, log it against that placement's source tag, and judge the placement by clicks and sales it produces. If a surface does not accept commercial listings, respect that and spend the effort on one that does."
   },
   {
    "title": "5.4 Placement rules: permission, platform terms, and honesty",
    "point": "Written placement only works when it is permission-based and rule-abiding. The rules: submit only through a route the organization publishes for submissions or listings, or to a business email address they publish for that purpose; send one request per placement and treat no reply as a no — no repeated chasing, no escalating to other channels, and no purchased or scraped address lists, ever. Honor every no, removal request, and opt-out immediately and permanently for that placement. Follow each platform's and publication's terms on digital goods, outside links, commercial content, and disclosure; if a surface bans any of those, do not place there. Every listing stays honest and compliant: digital ebook, real $4.99 price, education only, not a lender, broker, or licensed financial advisor, no guaranteed savings, payoff date, enrollment, or income, compensation disclosure included, and no claim that Larry, Mortgage Free Movement, Replace Your University, or the placement partner endorses you or your results. Log every submission — placement, date, route, fee if any, source tag, outcome — so your records prove permission for every live listing."
   },
   {
    "title": "5.5 Paid ads — later, and only with approval",
    "point": "Paid ads come after organic proof, never before. Your classifieds, search pages, social posts, and partner placements must first prove, through source tags, that homeowners click and buy the book at $4.99 — an ad only amplifies a listing and page that already convert; it cannot rescue one that does not. When the numbers justify testing, get any required written approval first, follow the ad platform's rules for financial education and digital goods, and point every ad at your book page with its own source tag so spend is judged against book sales, not clicks. Set the test budget and the kill criteria in writing before spending: maximum spend, minimum sales to continue, and the date you will decide. Ad copy carries the same compliance as every listing — digital ebook, real price, education only, no payoff, savings, enrollment, or income claims, no endorsement claims. If the test does not pay for itself in tracked front-end sales, stop it and put the effort back into placements that already produce."
   },
   {
    "title": "5.6 Track partner placements by source",
    "point": "Every partner placement gets its own source-tagged link and, for print, its own QR code pointing at that tagged link — ?src=partner-[name] — with a matching tag in Supabase/Brevo, so each lead, book sale, and later enrollment proves which placement produced it. Review monthly by placement: listing live or expired, clicks, book sales, revenue, any listing fee paid, and enrollments reported by Replace Your University. Invest renewal effort and fees where the numbers — not compliments or promises — are best, renew placements that produce sales before they lapse, and retire placements that produce nothing after a fair test. Keep the placement log current: organization, surface, submission date, permission or fee terms, source tag, renewal date, and results. A placement you cannot measure is a placement you cannot judge, so no listing goes live without its tag."
   }
  ],
  "checklist": [
   "List 20 partner placements with the exact page or publication, its readers, listing rules or fee, and the written submission route for each",
   "Write your placement request from the Lesson 5.2 template, with the finished ready-to-paste listing, compensation disclosure, and effortless decline",
   "Send written placement requests to your first 5 placements, once each, and log date, route, and source tag for every submission",
   "Submit to community surfaces that accept listings (HOA and neighborhood newsletters, bulletins, boards, resource pages, directories) with tagged link and QR code for print",
   "Create a source tag, tagged link, and QR code for each of your first 5 partners and verify a test click carries the right tag into Supabase/Brevo",
   "Write your go/no-go criteria for ever running paid ads: organic proof required, written approval, test budget, and kill criteria",
   "Set a monthly placement review: listings live, clicks, book sales, fees, and reported enrollments by source; renew what produces, retire what does not"
  ]
 },
 {
  "id": "module-6",
  "title": "Module 6 — Capture and Nurture: The Automated Email System",
  "lessons": [
   {
    "title": "6.1 Capture: one front door, every lead tagged",
    "point": "One front door for every channel: whether a homeowner arrives from a classified listing, a search page, a social post, or a partner placement, they land on your book site, and every capture point on that site is a form — the email capture form and the checkout — landing in Supabase/CRM with source, tags, and consent timestamp. The source tag in the link they clicked (?src=marketplace, ?src=partner-name, and so on) must survive into the lead record, so every lead proves which placement produced it. Useful Muse prompt: 'Audit my capture: submit a test lead through every form on my site using a different ?src= tag each time, and show me the Supabase row, Brevo tag, and welcome email for each, flagging any missing source, tag, or consent field.' Test a lead end to end yourself as well — trust, then verify. Capture is complete when a homeowner can arrive from any placement, opt in or buy, and be recorded, tagged, and emailed without you touching anything."
   },
   {
    "title": "6.2 Orders and buyer tags stay automatic",
    "point": "The Stripe webhook is the source of truth for payment: a paid order updates Supabase, applies the Brevo buyer tags (book, audio, upsell, homeowner companion course), triggers the delivery email, and records the source tag the buyer arrived with; refunds and chargebacks update the order status and remove access and tags automatically. This is what makes the business faceless at the point of sale — checkout, delivery, and tagging happen while you are offline, and the buyer always receives exactly what they paid for. If you are hand-editing buyer status, the automation is broken — fix the webhook, then re-run the test purchase and refund until orders, tags, and delivery emails update on their own. Check the automation weekly: recent orders in Stripe matched against Supabase rows and Brevo tags, with any mismatch investigated the same day."
   },
   {
    "title": "6.3 The 7-email book nurture sequence",
    "point": "Teach, story, invite — loaded in Brevo, tested, and sent automatically; you write it once and the system delivers it. Non-buyers who opted in get a sequence that leads back to the book: (1) welcome — who you are, what to expect, book link; (2) teach — how mortgage interest is calculated and why early payments are mostly interest; (3) teach — the questions to ask a lender, drawn from the book; (4) story — a homeowner education story with permission, never framed as typical results; (5) teach — what Total of Payments and TIP reveal on loan documents; (6) invite — the book again, $4.99, digital download, what is inside; (7) invite — final reminder with the book link and a clear statement that the emails will slow to monthly. Buyers get a different automated path: delivery and how to use the book first, then chapter-by-chapter teaching emails that point to the book's own built-in next step for qualified homeowners, with the compensation disclosure included. Every email carries one link with its source tag, honest conditional language with no payoff, savings, enrollment, or income promise, your business contact details, and a working unsubscribe. No email asks the reader to reply to you — the link is the next step, and the site and book do the rest."
   },
   {
    "title": "6.4 Automated email cadence and consent",
    "point": "Email is the only nurture channel, and it runs on consent and automation. Welcome and delivery emails send immediately when a homeowner opts in or buys; the 7-email sequence then spaces out over the following days at the cadence you set in Brevo, and long-term email slows to the monthly value email (Lesson 6.5). Only email people who opted in through your form or bought from you — never purchased, rented, or scraped lists — and log the consent source and timestamp for every subscriber in Supabase/CRM. Every email carries a working unsubscribe, and unsubscribes and spam complaints are honored immediately and permanently by the system, with no manual step from you. Monitor the health numbers weekly: delivery rate, bounces, unsubscribes, and clicks by source tag. A rising unsubscribe rate means the sequence is too frequent, too salesy, or landing with the wrong audience — fix the copy or cadence in Brevo, and let the automation carry the corrected version to everyone after."
   },
   {
    "title": "6.5 Long-term nurture: the monthly value email",
    "point": "Most homeowners will not buy or take a next step in week one, so the system keeps teaching for 12 months and beyond without any effort from you. Once a month, an automated or pre-scheduled value email goes to subscribers who have not unsubscribed: one mortgage-interest idea taught plainly, one question worth asking a lender, and one link — non-buyers back to the book, buyers to the book's built-in next step. Batch-write several monthly emails at a time from your content pillars (Lesson 4.3), load them into Brevo with their source tags, and let the schedule send them. Seasonal angles keep it fresh — a new year review of loan documents, a rate-change explainer, a worksheet from the book — always education only, always conditional, never a payoff date, savings amount, or income claim. Judge the monthly email by clicks and book sales carrying its tag, and keep the list clean: remove hard bounces and long-dead addresses so your sender reputation stays strong."
   },
   {
    "title": "6.6 Pipeline stages and weekly CRM hygiene",
    "point": "Your pipeline is a record of what the system did, stage by stage: new lead → email subscriber → book buyer → add-on or companion-course buyer → took the book's next step → enrolled with Replace Your University. Automated tags move people between stages — the form creates the lead, the Stripe webhook marks the buyer, and only Replace Your University moves someone to enrolled; you record their confirmation, you do not assume it. Every record carries its source tag, consent timestamp, and order history, so any sale or enrollment can be traced back to the placement that produced it. Hygiene is a short weekly check, not daily manual work: confirm new leads and orders arrived with source and consent fields filled, confirm buyer tags match Stripe, clear hard bounces, and investigate any record stuck in a stage because an automation failed. If it is not in the CRM, it did not happen — and if the CRM is filling itself correctly, the faceless system is working."
   }
  ],
  "checklist": [
   "Send a test lead through every form with a different ?src= tag each time and confirm the Supabase record, source, tags, and consent fields",
   "Run a test purchase and refund; confirm order status, Brevo buyer tags, and delivery email update automatically via webhook",
   "Load the 7-email sequence in Brevo for non-buyers and the buyer path, test both end to end, and confirm every email carries one tagged link and a working unsubscribe",
   "Set the automated email cadence: immediate welcome and delivery, spaced 7-email sequence, then monthly; confirm unsubscribes are honored automatically",
   "Draft and schedule your first 3 monthly value emails from your content pillars",
   "Review the pipeline weekly until there are zero records missing source or consent fields and zero buyer tags out of step with Stripe"
  ]
 },
 {
  "id": "module-7",
  "title": "Module 7 — The Partner Handoff: Tracking the Homeowner Journey",
  "lessons": [
   {
    "title": "7.1 Your role: position the bait, the partner does the rest",
    "point": "You are a faceless Remote Mortgage Payoff Specialist. Your whole job is positioning The FLIP Method book — the bait — in front of homeowners who want to accelerate mortgage payoff without extra payments or lifestyle change, through your book site, content, placements, and classified listings. You do not chase friends and family, talk to strangers, cold-call, qualify anyone, or sell the partner program. Our preferred partner, Replace Your University, already staffs the people who speak with homeowners who want to talk to someone, and they run every step after the book. You earn on the front end from book, audio add-on, and homeowner companion-course sales through your own Stripe, and on the back end when a homeowner who came through your tracking actually enrolls with the partner. If you ever feel the urge to personally persuade a homeowner, stop — that is the partner's staffed job, and your system, not your voice, is what carries the homeowner forward."
   },
   {
    "title": "7.2 The homeowner journey, step by step (partner-staffed)",
    "point": "Know the journey so you can trust it and track it — you do not perform any step of it. (1) A homeowner finds your placement, listing, or content and buys The FLIP Method book ($4.99) on your site; the audio add-on ($12) and homeowner companion course ($37) are offered at checkout. (2) Delivery and nurture emails arrive automatically, carrying the next step and your unique partner link. (3) Inside the book and on your site, the homeowner who wants more completes the partner's form through your tracked link. (4) If the partner determines they qualify, the partner's specialist meets with them, deep-dives their situation, and gives a projected payoff timeline and interest savings. (5) The partner's enrollment specialist explains the full program, answers questions, and takes payment. (6) Once payment is made and the homeowner onboards, that is a yes — and your $1,000 back-end commission is triggered under the partner's written terms, paid weekly. The partner reports helping over 2,000 homeowners this year alone and nearly 15 years in business; you never need to vouch for outcomes yourself — point to the system and let the partner's process speak."
   },
   {
    "title": "7.3 Your unique partner link: placement and attribution",
    "point": "Attribution is your paycheck, so treat your unique Replace Your University partner link like inventory. It must live, exactly as issued, in every place the next step is offered: inside your edition of the book, on your book site's next-step page, in your delivery and nurture emails, behind your personalized book QR code, and in your homeowner companion-course next step. Rules: (1) never shorten, retype, or 'clean up' the link — copy it character for character so tracking survives; (2) never send homeowner details anywhere yourself — the homeowner enters their own information through your link, which is their consent to be contacted by the partner; (3) never invent a link or use someone else's — if your link has not been issued yet, that spot stays a marked placeholder [YOUR RYU PARTNER LINK] until it is; (4) click-test every placement of the link after any site, email, or book change and confirm it lands on the partner's page with your attribution intact, logging the date and result. A broken or wrong link is the one silent failure that can cost you a $1,000 enrollment you actually produced."
   },
   {
    "title": "7.4 The handoff is built in: book, site, and email carry the next step",
    "point": "There is no handoff appointment for you to make — the handoff is engineered into your assets before the first homeowner ever arrives. Your book contains the next step. Your site's thank-you and next-step pages present it. Your Brevo delivery and nurture sequence repeats it for buyers who were not ready on day one. Your job is maintenance, not persuasion: keep the next-step copy exactly as approved, keep the compensation disclosure visible wherever the next step is offered ('I may receive compensation from Replace Your University if you enroll'), keep your educator-not-lender positioning on every page, and re-test the full path — placement to book checkout to delivery email to partner form — after every change. If a homeowner somehow reaches you directly with program questions, do not answer program, price, or qualification questions yourself: thank them, point them to the next-step link or the partner's own channel, and log it. The partner's specialists exist precisely so you never have to be the expert in the room."
   },
   {
    "title": "7.5 What your pages and posts must never promise",
    "point": "Because you are faceless, your compliance surface is your copy: site pages, listings, content, and emails. Never promise, in writing or in a caption: enrollment or acceptance by Replace Your University, a payoff date, an amount saved, any partner price, term, or guarantee beyond the partner's own written terms, or a timeline for results. Never guarantee your own front-end sales or $1,000 enrollments either, and never claim Larry, Mortgage Free Movement, or Replace Your University endorses you or your results beyond what Lesson 0.8 authorizes. Where a next step is offered, the approved framing is: 'Replace Your University will walk through their process and terms with you directly, and you decide.' Your $1,000 is between you and the partner — it is never a reason to pressure a homeowner, and the compensation disclosure is not optional. If a claim is not in writing from the source, it does not go on your page."
   },
   {
    "title": "7.6 The back-end pay: $1,000 per enrolled homeowner, weekly",
    "point": "You earn $1,000 for each homeowner who enrolls through Replace Your University via your tracking, and the partner pays weekly. No enrollment, no $1,000 — book sales, form submissions, and booked appointments alone do not trigger it. Payment is conditional on actual enrollment and onboarding, your good standing, and the partner's written terms; confirm in writing how cancellations and refunds, payout method, tax forms, and pay-week cutoffs are handled rather than assuming. Complete any partner payout and tax onboarding exactly as directed before your first enrollment, not after. This is conditional compensation, not guaranteed income: results depend on your placement activity, traffic quality, and homeowner decisions you do not control — which is exactly why the front end pays you daily while the back end builds."
   },
   {
    "title": "7.7 Watching the journey: statuses from book buyer to onboarding",
    "point": "Faceless does not mean blind. You watch every homeowner's journey through your tracking, from first click to yes and onboarding. Keep one journey tracker with a row per homeowner (initials or ID only — never collect bank logins, account numbers, or sensitive documents) and these stages: book buyer → next-step link clicked → partner form submitted → partner-qualified → specialist appointment → enrolled/onboarded (yes) → $1,000 paid. Record source tag, dates, and the status exactly as the partner reports it; only the partner moves someone to enrolled — you record their confirmation, you never assume it. Review the tracker weekly: a stage that stalls across many homeowners is a system signal (weak placement, broken link, unclear next-step copy), not a cue to contact homeowners personally. Appointment reminders, rescheduling, and no-show handling belong to the partner's staff; your rescue tool is better placements and working links."
   },
   {
    "title": "7.8 Tracking enrollments and reconciling weekly pay",
    "point": "Keep an enrollment ledger beside the journey tracker: homeowner initials/ID, source tag, form-submission date, enrollment date as confirmed by the partner, expected $1,000, pay week, amount and date received, and any discrepancy with its resolution. Reconcile every week against the partner's report and payment; raise mismatches promptly through the partner's channel with your records attached — dates, source, and attribution evidence from your link tests. If an enrollment you expected does not appear, check in this order: was the link in that placement yours and unbroken, does the source tag match, and does the partner's report show the homeowner under your account. Keep payout records for taxes. Clean tracking is what turns a faceless system into provable income."
   }
  ],
  "checklist": [
   "Write your one-line role definition where you will see it daily: position the book, partner staffs every homeowner step, I track the journey",
   "Confirm your unique Replace Your University partner link is issued and placed character-for-character in your book, site next-step page, delivery/nurture emails, QR code, and companion-course next step — or marked [YOUR RYU PARTNER LINK] until issued",
   "Click-test every placement of your partner link and log date, placement, and attribution result",
   "Verify compensation disclosure and educator-not-lender positioning appear everywhere the next step is offered",
   "Save the approved next-step framing and the never-promise list with your site copy; scan every page, listing, and email against it",
   "Build the journey tracker (book buyer → link clicked → form submitted → partner-qualified → appointment → enrolled/onboarded → paid) and the enrollment ledger",
   "Confirm partner payout method, weekly schedule, cancellation/refund handling, and tax onboarding in writing",
   "Run one full path test: placement → book checkout → delivery email → partner form landing page, and log it"
  ]
 },
 {
  "id": "module-8",
  "title": "Module 8 — The Operating System: Placements, Content, and Conversion",
  "lessons": [
   {
    "title": "8.1 The numbers that matter: placements, content, classifieds, conversion",
    "point": "Faceless businesses are run on placement metrics, not conversation counts. Front end: placements live (listings, posts, pins, videos, QR locations), content pieces published, classified listings active by site, link clicks, book sales, audio and companion-course attach rate, and gross and net after processor fees and refunds. Journey: next-step link clicks, partner form submissions, partner-qualified homeowners, appointments the partner booked, enrollments confirmed, and $1,000 payouts expected versus received. Conversion ties it together: clicks to book sales, book buyers to form submissions, form submissions to enrollments — each rate tells you which stage to fix. Sales and enrollments are conditional results; placements published and listings kept live are the inputs you control. Judge the day by placements shipped, the week by conversion, and the month by income."
   },
   {
    "title": "8.2 The MPS week: placement, content, and listing rhythm",
    "point": "Block the week around production, not people. Daily: publish or refresh at least one placement — a content piece teaching one idea from the book with your tagged link, a classified listing renewed or improved, a new marketplace or group post where rules allow. Weekly: one batch session creating the next week's content, one classifieds session checking every listing is live, compliant, and priced correctly ($4.99 book, digital delivery stated), one numbers session updating the scorecard and journey tracker. Monthly: retire placements that produce only spam, double down on sources that produce buyers, and refresh seasonal copy. Admin goes last and time-boxed. A week with no new placements is a week your future front-end income shrinks, whatever your funnel looks like — the bait only works where it is positioned."
   },
   {
    "title": "8.3 Source tracking: which placement produced which sale",
    "point": "Every placement gets its own tagged link — yoursite.com/?src=marketplace, ?src=nextdoor, ?src=craigslist-[city], ?src=classifiedads, ?src=fbgroup-[name], ?src=video-[topic], ?src=qr-[location] — with matching tags in Supabase and Brevo so every lead, sale, form submission, and enrollment proves which placement produced it. Log weekly by source: placements live, clicks if available, book sales, attach rate, form submissions, enrollments. This is how you know whether a classified site, a content topic, or a QR location earns its keep. Never run an untagged placement: untracked activity cannot be improved, repeated, or proven — and unproven enrollments are the hardest to reconcile with the partner. When a source produces buyers, make more like it; when it produces nothing after a fair test, retire it without sentiment."
   },
   {
    "title": "8.4 Reading your funnel by stage and source",
    "point": "Diagnose by stage, not by mood. Placements live but no clicks: the headline, cover image, or listing title is not earning attention — change the hook, keep the offer. Clicks but no book sales: the page, price presentation, or trust elements need work — check mobile load, disclaimers, and the buy button before touching copy. Book sales but no form submissions: the next step inside the book, thank-you page, or nurture emails is unclear or your partner link is broken — click-test first, then strengthen the approved next-step framing. Form submissions but few enrollments: that stage belongs to the partner and homeowner decisions; review honestly whether your placements attract real homeowners, and never fix it by promising more in your copy. Compare every stage by source tag, change one variable at a time, and give each change a full week of data before judging it."
   },
   {
    "title": "8.5 Weekly reconciliation and the 30/60/90 review",
    "point": "Once a week, tie out the money: Stripe payouts versus Supabase orders versus scorecard net; enrollment ledger versus the partner's weekly $1,000 payment. Investigate every mismatch while it is small, and file records for taxes. At 30, 60, and 90 days, review placements shipped, conversion by source, front-end net, journey stages, and enrollments, then set the next phase: more of the sources that convert, new placements to test, dead listings retired. Keep the dated activity log complete through day 90 and beyond — placements published, listings renewed, content posted, tests run. It is your business record and, if you ever claim it, the documentation the guarantee conditions require (all modules and checklist complete, 90 days of documented active application, no income earned, request within the window stated in Lesson 9.3)."
   }
  ],
  "checklist": [
   "Set up the scorecard (placements, content, classifieds live, clicks, book sales, attach rate, net; form submissions, enrollments, payouts expected vs. received) and log your baseline week",
   "Adopt the weekly calendar template: daily placement, weekly content batch, classifieds check, and numbers session blocked first",
   "Tag every live placement with a unique source link and matching Supabase/Brevo tag; zero untagged placements",
   "Complete your first weekly source review: keep, improve, or retire each placement by its numbers",
   "Complete your first weekly reconciliation: Stripe/Supabase/scorecard and enrollment ledger/partner pay",
   "Confirm your dated activity log (placements, listings, content, tests) is complete and current"
  ]
 },
 {
  "id": "module-9",
  "title": "Module 9 — Graduation: Certification and System Audit",
  "lessons": [
   {
    "title": "9.1 Asset audit: every account, page, and tracker in your name",
    "point": "Verify the whole machine: profiles, GitHub Pages site and domain/HTTPS, Supabase leads/orders/auth, Brevo sequences and buyer tags, Stripe checkout/upsell/webhook, Debra live chat on your site, your unique partner link in every placement, journey tracker, enrollment ledger, and scorecard. Confirm every account is owned by you — including after a Done For You handover: repo, Supabase, Brevo, Stripe, and domain in your name, agency build access removed or intentionally kept, two-factor authentication on everywhere. Confirm your signed resell-rights acknowledgment is on file, your pages still carry the required disclaimers and compensation disclosure, and no page, listing, or email contains guarantee or unauthorized endorsement language. An asset you do not own or cannot log into is not an asset."
   },
   {
    "title": "9.2 Final system audit: test the whole machine end to end",
    "point": "Certification is a system audit, not a performance. Run the full path exactly as a homeowner would, and log pass/fail on each step: (1) click your own tagged placement link and confirm the source tag lands in Supabase; (2) buy the book with the audio add-on and companion-course upsell on your own card, confirm Stripe order, webhook, Brevo buyer tags, delivery email, and access all fire; (3) confirm the thank-you page and delivery email present the next step with your partner link and compensation disclosure, and click through to the partner form landing page with attribution intact (stop at the landing page — never submit a fake homeowner form); (4) message Debra live chat on your site and confirm she answers and routes correctly; (5) refund the test purchase and confirm order status, tags, and access update; (6) scan every page, listing, and email for broken links, stale prices, missing disclaimers, and promise language. Fix every failure and re-test before you sign off — this audit is the standard your business runs at after graduation."
   },
   {
    "title": "9.3 Guarantee conditions, restated",
    "point": "Complete all modules and the completion checklist, actively apply the training for 90 days with documented activity, and if you earned no income from applying it, request the $100 enrollment refund within 90 days of completing the course, with documentation, by email to hello@mortgagefreemovement.com or live chat on this site; approved refunds return to the original payment method within 10 business days. The guarantee is that conditional refund only — never a guarantee of income, sales, enrollments, or payoff timelines. Your dated activity log of placements, listings, and content is the documentation, which is why Module 8 had you keep it from day one."
   },
   {
    "title": "9.4 Ongoing training and community rhythm",
    "point": "Stay current: office hours, training updates, and compliance refreshers. Partner terms, intake process, link formats, and payout details can change — work from Replace Your University's current written terms, not memory, and re-test your partner link placements after any partner change. Platform rules for classifieds, marketplaces, and social sites change too; a listing format that was compliant last quarter can get an account flagged this quarter, so check rules when you renew. Bring your scorecard and source numbers to the community rhythm — faceless does not mean alone, and placement ideas that convert for one MPS are worth testing for all."
   },
   {
    "title": "9.5 Certification sign-off and your next 90 days",
    "point": "Sign off your certification packet: completed modules and checklists, signed asset audit, passed end-to-end system audit log, resell-rights acknowledgment, partner link and payout confirmation, and your dated activity log [CERTIFICATION ISSUANCE PROCESS — to be confirmed by Larry]. Then write the next-90-days plan in placement terms: how many content pieces and classified listings per week, which converting sources you will scale, which new placements you will test, and the conversion rates you are aiming to improve — with front-end sales and back-end enrollments tracked as conditional outcomes, never promised targets. Graduation does not change the job: position the bait daily, keep the machine tested, watch the journey, reconcile weekly. That is the whole business, and now it is yours."
   }
  ],
  "checklist": [
   "Sign off your asset audit: accounts owned by you, 2FA on, agency access reviewed, disclaimers and compensation disclosure verified, resell-rights acknowledgment on file",
   "Pass the final system audit end to end (tagged click → test purchase with add-on/upsell → delivery → partner link attribution → Debra chat → refund) and file the dated pass/fail log",
   "Confirm in writing: your unique partner link, payout method/schedule for the weekly $1,000-per-enrollment pay, and tax onboarding",
   "File your completed modules/checklist record and dated 90-day activity log where you can produce them",
   "Subscribe to the training calendar and set a monthly compliance/platform-rules review",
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
