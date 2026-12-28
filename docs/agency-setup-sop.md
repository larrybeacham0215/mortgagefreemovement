# Done-For-You Agency Setup: Client-Owned Clone Fulfillment SOP

## Governing principle (Larry Beacham, December 27, 2026)

> All customers need to be able to do the minimum for us to build and hand it off to us and expect for it to be built without any issues or delays. That’s the standard going forward

This principle governs every step below. Before asking a customer to do anything, remove any step the build team can do itself. The build team owns the handoff, checks access promptly, and resolves blockers before they delay the customer.

## Permanent DFY onboarding and communication rules (December 27, 2026)

1. **GitHub collaborator access is sufficient.** Ask only for the collaborator invite to GitHub username `larrybeacham0215`, with a direct link to the customer's repository. Never ask a DFY buyer to install a GitHub App (including the Muse GitHub App), download or run files, or use developer tools. Never mention internal tools in buyer communications. The build team publishes the site and enables hosting.
2. **Professional sender only.** Every DFY buyer email, automated follow-up, and reply must come from Mortgage Free Movement `hello@mortgagefreemovement.com`, with replies directed to that same address. Never send from Larry's personal Gmail (`larrybeacham@gmail.com`). Send through the Brevo transactional email API using the active Mortgage Free Movement sender. If that path is unavailable, hold the message; do not fall back to personal Gmail. Larry's approval is still required before sending.
3. **One verified status record.** Before every manual or automated message, check the actual invitations and account access, then compare against the customer's previous emails. Record each service as Done, Missing, or Received but insufficient, with the date and evidence. A customer marking a checklist item done is not proof that access arrived. Mark Brevo done only when the revocable Brevo Free API key arrives, or, for a buyer already on a paid Brevo plan that allows multiple users, when the regular team user invite arrives; an Agency/client-account invite does not count. Never contradict an earlier email about what was received. If an earlier email was wrong, pause automated follow-ups, send one clear correction from the professional address that takes responsibility, and sync the record before resuming. Ask only for access that is still missing, in one consolidated list. Pause automated follow-ups whenever a customer replies or reports confusion.
4. **Visual click-by-click walkthroughs.** Replace text-only technical setup instructions with a short video and annotated screenshots showing each click, with direct links and copyable email addresses. Show only the remaining steps.
   - **Stripe:** https://dashboard.stripe.com > Settings (gear icon, top right) > Team and security > + New member > enter `hello@mortgagefreemovement.com` > Administrator > Invite.
   - **Brevo (Free plan, the default):** https://app.brevo.com > top-right name or company menu > SMTP & API > API Keys > Generate a new API key > name it Website Setup > Generate > copy the key and send it to `hello@mortgagefreemovement.com`. Never ask for the password. The buyer can revoke or rotate the key after setup. Also verify the sender email under Senders, Domains & Dedicated IPs > Senders. Do not send Free-plan buyers to Settings > Users, because inviting a second user hits the paid upgrade wall.
   - **Brevo (paid plan that already allows multiple users only):** Settings > Users > Invite a user > enter `hello@mortgagefreemovement.com` as a regular team user > Admin / all features > Send invitation. Explicitly **not** an Agency Partner, PartnerStack, or client-account invite.
   - Test every walkthrough and instruction as a non-technical customer before using it. Keep the welcome email, intake page, course description, chat answers, and automated follow-ups aligned.
5. **Help comes first.** Put this at the top of every welcome email, access request, follow-up, and onboarding page, before any instructions: "If any screen looks different, don't google it or try to troubleshoot. Just reply with a screenshot, or reply to set up a 10-minute live screen-share, and we'll take care of it with you."
6. **Reassurance and ownership.** If a customer is confused or discouraged, take responsibility for unclear instructions, acknowledge the effort they already made, and clearly separate what is done from what remains. Reassure them that we will finish the build and get it live. Never make the customer repeat completed work.
7. **Brevo Free never requires a paid upgrade.** Brevo's Free plan ($0/month, 300 emails a day) allows only 1 login user. Never tell a DFY buyer on Brevo Free to invite a second user under Settings > Users, because that triggers a paid upgrade wall. Instead, have them generate a revocable Brevo Free API key: click their name or company in the top right, then SMTP & API, then the API Keys tab, then Generate a new API key, name it Website Setup, and provide that key (never a password). They can revoke or rotate the key anytime after setup. Also have them verify their sender email under Senders, Domains & Dedicated IPs > Senders. Only if the buyer is already on a paid Brevo plan that allows multiple users may they alternatively invite `hello@mortgagefreemovement.com` as a regular team user under Settings > Users (never Agency Partner/PartnerStack). Always check Gmail Spam when waiting on Stripe or Supabase invites forwarded through `hello@mortgagefreemovement.com`.

### Standard access email template

**From:** Mortgage Free Movement <hello@mortgagefreemovement.com>
**Reply-To:** hello@mortgagefreemovement.com
**Subject:** Your Mortgage Free Movement setup: here's where things stand

Hi [First name],

If any screen looks different, don't google it or try to troubleshoot. Just reply with a screenshot, or reply to set up a 10-minute live screen-share, and we'll take care of it with you.

Here's what is already done: [verified completed items].
The only things we still need from you: [verified remaining items only].

[Attach or link the video and annotated screenshots for only the remaining items, with direct links to the relevant services.]

You only need to give us access. We'll handle the build, testing, and delivery.

Larry Beacham
Mortgage Free Movement

Before sending, remove completed steps, verify every status against the customer record and previous emails, and confirm the video and screenshots are available to the customer. Never send a placeholder.

**Lesson from December 27, 2026:** A buyer was asked, without a link, to install an internal GitHub App that the build did not need. He downloaded an unrelated file and spent hours trying developer tools. A later follow-up also incorrectly reported that Brevo access was complete. The rules above prevent both problems.

**Offer:** Optional one-time **$67** agency setup inside Orientation, Lesson 2.
Training walks the DIY build step by step — agency setup is **not required**.
It is for MPSs who are scared of the tech, non-technical, or leveraging time.

**Model (Larry's decision, 2026-12-17): client-owned clone.** Copy Larry's
proven book-site setup exactly onto the client's **own structure** — their
GitHub, Supabase, Brevo, Stripe, and domain/address — and edit only their
details. **Not** a centralized replicated site and **never** a subdomain of
mortgagefreemovement.com: if Larry ever shut down his own setup, no client's
business may go down with it. Each MPS site must stand independently on
accounts the client owns. This is also **not** a custom website: no custom
design, colors, copy, pricing, offers, or features. Standard stack: GitHub
Pages site, Supabase leads/orders/functions/storage, Brevo email, client's
Stripe, Debra live chat, privacy/terms, delivery/access pages, and
end-to-end testing before handover.

**Refund policy:** Once the client site has been built, the $67 fee is non-refundable, because custom setup work has been performed specifically for the client's business and accounts, and that completed work cannot be returned or resold. This policy is posted in the terms, the Lesson 2 pitch, and at checkout before payment.

**Flow:** Lesson 2 → checkout below video → Stripe payment ($67) → thank-you
intake (`/agency-intake.html`) → order queue (`/agency-admin.html`, Larry only)
→ invite requests → duplicate/edit/test → client approval → go-live/handover.

**Statuses:** `paid_awaiting_intake` → `intake_submitted` → `in_progress` →
`awaiting_customer` → `in_review` → `delivered` / `cancelled`.

## 1. What the client supplies (short intake)

- Full name; business name only if they want one shown (optional — otherwise
  use full name); legal entity if different.
- Contact email, phone, buyer support email, business mailing address.
- Domain choice: own domain, register one in their name, or the free GitHub
  Pages address **inside their own GitHub account** for now; domain +
  registrar/DNS host when applicable. Never offer a Larry subdomain.
- **RYU appointment link** (full https URL). This is placed behind the QR code Muse adds to Larry's clean master book
  (no QR codes, no printed URLs; in the member Product Library and at
  `clone-master/The-FLIP-Method-CLEAN-NO-QR.pdf` in Larry's private bucket)
  in their personalized book and in checkout/access/course next-step links.
- Account status + account email/username only for **Stripe, GitHub, Supabase,
  Brevo**. Never logins, passwords, recovery codes, or seed phrases. The one exception is a revocable Brevo Free API key, which Free-plan buyers provide instead of a team-user invite.
- Acknowledgments: invite-only access; owns accounts/fees; exact client-owned
  clone on their own structure (not Larry's subdomain/central system), not
  customization; approval before go-live/DNS; no results guarantee.

Not collected because the client-owned clone is standard: brand colors, logo, bio, market,
socials, site headline, book/audio/upsell prices, refund-policy drafting, course
resell price. Standard prices clone Larry's setup exactly: The FLIP Method - eBook **$4.99**, The FLIP Method - Audiobook
add-on **$12**, The FLIP Method - Companion Course upsell **$37**. Any change is a separate written
decision by Larry, not an intake customization.

Muse and Telegram are training/setup tools for the MPS; the agency does **not**
need access to either to fulfill this build.

## 2. Missing pieces Larry's setup requires (audit)

Beyond Brevo/Supabase/GitHub/RYU/domain, a working clone also needs:

1. **Stripe** — client's activated account (identity/bank/tax/payouts completed
   by owner), Administrator invite to `hello@mortgagefreemovement.com`, products/prices, statement
   descriptor, checkout + one-click upsell, webhook endpoint/signing secret
   stored server-side in their Supabase config, test/live verification, refund
   path. The agency never receives the client's Stripe login or secret key in
   chat/email/form; keys are created/configured inside the client's accounts.
2. **Legal/support identity** — legal/business name, mailing address, support
   email, privacy/terms/refund/contact details edited into every footer/page
   and buyer email. Standard refund wording replicates Larry's approved terms;
   client approves it before go-live.
3. **Email sender + domain authentication** — Brevo sender name/email, reply-to
   support email, contact list/tags, SPF/DKIM/DMARC DNS records for a custom
   domain, welcome/lead/delivery emails, unsubscribe handling. Without a custom
   domain, email cannot be authenticated to `github.io`; use a verified sender
   and recommend a custom domain for trust/deliverability.
4. **Supabase backend clone** — project, tables/RLS, Edge Functions, private
   `app_config`, storage/access delivery, lead/order/chat/video functions as
   applicable, publishable key in site config only; service/secret keys stay
   server-side.
5. **Delivery assets** — finished The FLIP Method - eBook PDF — client's QR code added by Muse to Larry's clean master
   (blank 68.4pt square at x=71.7 to 140.1 left of each of the 19 Scan callouts, PDF pages
   7,11,16,21,26,30,35,42,55,69,70,75,83,89,95,99,105,114,115), pointing to the
   client's RYU appointment link, The FLIP Method - Audiobook files/access, The FLIP Method - Companion Course
   access/delivery with the same RYU next-step link, checkout/access/thank-you
   next steps. Audiobook/course content itself needs no client customization.
6. **Debra live chat clone** — widget/function configured to the client's
   checkout/support/escalation email; button-or-chat close; no phone-number flow.
7. **Domain/DNS/HTTPS** — GitHub Pages custom-domain verification, root/www,
   HTTPS enforcement, and Brevo DNS records. Preserve existing MX records;
   screenshot/export DNS before changes; no DNS change without written approval.
8. **Testing/approval** — test lead, checkout combinations, webhook, delivery,
   access, upsell, chat, QR/RYU link, mobile/desktop, refund, privacy/terms,
   no placeholders/secrets. Client approves their cloned site and go-live.

## 3. Domain/address options (client-owned only)

- **Intake steering (Larry, December 28, 2026):** the DFY intake Domain section now strongly recommends that every buyer purchase their own custom domain up front (for example on GoDaddy). It explains why: a short, clean, professional web address like yourbusiness.com instead of a long username.github.io/sitename link, more trust with homeowners, and proper email authentication so automated emails land in inboxes. The dropdown marks owning a custom domain and registering one as Recommended, and labels the free GitHub Pages URL as a temporary fallback that is not recommended for live marketing. Nothing is preselected, so the buyer must choose. Keep buyer emails and chat answers aligned with this guidance.

- **Own domain (recommended):** client keeps ownership. Request registrar/DNS
  delegate access where supported (for example GoDaddy delegate access or
  Cloudflare member access), or send exact DNS records for the owner to add.
  Never ask for the GoDaddy/registrar login.
- **Free launch address:** GitHub Pages `username.github.io` (or project path)
  **in the client's own GitHub account**. It is free and independent of Larry,
  but the client does not own the github.io domain and branded email
  authentication is not possible on it. Add their custom domain later without
  rebuilding the site.
- **Never:** `name.mortgagefreemovement.com` or any centralized tenant/subdomain
  model. Rejected by Larry 2026-12-17 for shutdown/dependency risk.
- **Register later/in their name:** client registers and pays; agency supplies
  exact DNS records after approval. There is no truly free owned domain.

## 4. Account access — invites only

| Service | Access | Notes |
|---|---|---|
| GitHub | Collaborator on client's cloned repo: `larrybeacham0215` | Sufficient by itself; no GitHub App. Build team publishes and enables Pages |
| Supabase | Organization/project invite to `hello@mortgagefreemovement.com` | Backend clone; secrets remain in client project. The current intake also requests a second invite to Larry's Gmail; review and remove that extra customer step once deployment access is consolidated. |
| Brevo | Free plan (default): revocable API key named Website Setup, from SMTP & API > API Keys. Paid plan that already allows multiple users: regular team user invite to `hello@mortgagefreemovement.com` under Settings > Users | Never send a Free-plan buyer to invite a second user, which hits the paid upgrade wall. Not an Agency/client invite. Verify the sender email. Sender/list/templates; DNS auth for custom domain |
| Stripe | Administrator invite to `hello@mortgagefreemovement.com`: Settings > Team and security > + New member | Owner completes identity/bank/tax; no login sharing |
| Registrar/DNS | Delegate/member access or owner-entered records | Written approval before changes |
| Muse / Telegram | No agency access | MPS training tools only |

If invite access is unavailable, offer a 10-minute screen-share and use the approved visual walkthroughs.
Do not work around it with shared credentials. A revocable Brevo Free API key is the approved Free-plan path, not a shared login.

## 5. Build checklist

- [ ] Before buyer handoff: all buyer instructions reviewed against the governing principle; only minimum required invites requested
- [ ] Access verified for GitHub, Supabase, Stripe Administrator, and Brevo (revocable Free API key, or a paid-plan regular team user invite); status record matches every buyer email
- [ ] All buyer messages sent from `hello@mortgagefreemovement.com`, with the help offer first and visual walkthroughs for remaining steps

- [ ] Clone master book-site repo into client's GitHub; edit business/legal/support/domain/config
- [ ] Clone Supabase schema/functions/storage/config into client's project
- [ ] Finished book PDF from Larry's clean master (`clone-master/The-FLIP-Method-CLEAN-NO-QR.pdf`, 126pp, zero QR/zero printed URLs): QR placed in all 19 blank callout squares -> client's RYU link, clickable annotations; decode-verify all 19 + test scan first/middle/last
- [ ] Checkout/access/thank-you/course next steps → same RYU link, tracked
- [ ] Stripe: The FLIP Method - eBook $4.99, The FLIP Method - Audiobook add-on $12, The FLIP Method - Companion Course upsell $37, webhook
- [ ] Brevo: list/tags, sender/reply-to, lead/welcome/delivery emails, auth DNS
- [ ] The FLIP Method - Audiobook + The FLIP Method - Companion Course delivery/access wired and tested
- [ ] Debra chat cloned to client checkout/support/escalation
- [ ] Privacy/terms/refund/contact with client legal/support details
- [ ] GitHub Pages live on free address or approved custom domain + HTTPS
- [ ] No custom copy/pricing/features, placeholders, guarantee claims, or secrets

## 6. Test, approval, handover

Test purchase/refund, declined card, webhook idempotency, lead capture, Brevo
delivery/authentication, ebook/audio/course access, QR scan, RYU link, chat,
root/www/HTTPS, mobile/desktop. Client approves in writing before DNS/go-live.
Handover confirms client sign-in/ownership of GitHub, Supabase, Brevo, Stripe,
and domain; remove agency access unless client approves keeping it. Mark
`delivered` with live URLs and handover date.

Timeline starts only when intake is complete, RYU link is valid, invites are in,
and Stripe is activated. Exclusions: daily activity, ads/content, lead gen,
homeowner conversations, ongoing edits/management unless separately agreed,
third-party fees, legal/tax advice, and any sales/income/enrollment/payoff
guarantee. DFY refund terms remain as set by Larry in writing.

Escalate payment disputes, locked-out buyers, legal/compliance questions, RYU-link
problems, or anything outside this SOP to Larry.

## 7. Timeline + customer notifications (Larry, 2026-12-18)

- **Promise:** up to **2 business days** to complete, counted from when ALL of
  these are in: submitted intake, verified exact RYU homeowner link, account
  invites accepted, and Stripe activated. Waiting-on-customer time pauses the
  clock. Disclosed in the intake Debra video, intake page, acknowledgment,
  buyer intake-confirmation email, and course agency card/notes.
- **Automatic customer emails** (agency Edge Function, Brevo): paid →
  “You're in, [name] — one quick form and we start building your site”;
  intake received → “Got it, [name] — your form is in and your build is in
  line”; in progress → “Good news — we're building your site now”; awaiting
  customer → “Quick pause — we need one thing from you to keep building”;
  final review → “Almost there — your site is in final testing”; ready →
  “🎉 Your site is live, [name] — come take a look”. Admin queue status
  change triggers the matching email; no change = no email.
- **Ready email:** marking `delivered` in `/agency-admin.html` requires the
  customer's live https site URL and sends the ready email above
  with the live link, delivery explanation, RYU-tracking confirmation, and
  optional handover note. Sent once (`completion_email_sent_at` audit);
  explicit “Resend customer email” tick re-sends. If Brevo fails, admin UI
  says so — fix and resend, do not assume delivery.

## 8. How buyers receive products (delivery manifest)

Clone of Larry's system: Stripe webhook records paid items → buyer row with
private access token → Day-1 delivery email links to `/access/?t=…` on the
student's own site → access function verifies token + paid items and returns
**6-hour signed URLs** from the student's own private Supabase bucket
`mfm-products`. The FLIP Method - eBook = PDF download. The FLIP Method - Audiobook = 21 chapter MP3s
(play in browser or download) + full M4B download. The FLIP Method - Companion Course =
11 streamed MP4 lessons + 11 worksheet PDFs. Purchased items are unlocked; unpurchased The FLIP Method - Audiobook ($12) /
The FLIP Method - Companion Course ($37) show locked with unlock buttons to Stripe checkout
tied to the buyer token/email. After payment the buyer returns to the same
access page unlocked (webhook merges items, nurture never restarts). Never
serve signed links for unpurchased items. Student never emails files by hand.

Asset copy checklist (Larry master → student bucket, verify name/size/hash):
`ebook/The-FLIP-Method-*.pdf` (student edition: clean master + student's RYU
QR in all 19 blank callout squares, decode-verified, never Larry's QR
edition and never the clean master itself delivered to buyers),
`audiobook/chapters/01–21*.mp3`, `audiobook/The-FLIP-Method-Audiobook.m4b`,
`course/v2/lesson-01–11.mp4`, `course/v2/worksheets/lesson-01–11-worksheet.pdf`.
All masters live in Larry's private `mfm-products` bucket (verified
2026-12-18): audio/course as above, Larry's buyer ebook at
`ebook/The-FLIP-Method-Larry-Beacham.pdf` (unchanged — Larry's buyers and the
member-library personal copy keep his QR edition), and the clean student
clone master at `clone-master/The-FLIP-Method-CLEAN-NO-QR.pdf` (126 pages,
zero QR codes, zero printed URLs; also downloadable by members from their
Product Library, "Your clean master for setup"). The clean master is a
member-only setup asset — never sign it for book buyers. Test every purchase combination's access page, including locked
unlock purchase returning unlocked, before marking delivered.

## 9. Intake sufficiency audit (2026-12-18)

Form is sufficient for an exact clone once these enforced fields are present:
identity/legal/support/postal, support-email forwarding destination,
existing-domain-email/MX preservation answer, domain/registrar or free GitHub
address, **exact tracked RYU homeowner link** (server-validated:
replaceyouruniversity.com/ryupartners.com host + sourceId/linkId tracking,
customer test-and-confirm checkbox), account status **plus** account
email/username for every created account (GitHub username required for free
address), acknowledgments incl. 2-business-day/email-when-ready. No colors,
logo, bio, prices, or copy choices — standard clone. Still owner-only during
build: Stripe identity/bank/tax, invite acceptances, DNS/go-live approval.


## Book cover asset

Use the current FLIP Method cover at `https://mortgagefreemovement.com/assets/flip-method-cover.svg` everywhere the book cover appears in a clone: book page, checkout, upsell, and the buyer download/access page above the ebook download button. Do not substitute an older cover.
