# Done-For-You Agency Setup — Fulfillment SOP

**Offer:** Optional one-time **$67** agency setup inside Orientation, Lesson 2.
The training videos walk the DIY build step by step — agency setup is **not required**.
It exists for MPSs who are scared of the tech, are non-technical, or want to leverage
their time selling instead of configuring accounts. It includes end-to-end testing so
the site goes live working.

**Flow:** Lesson 2 video → checkout button below the video → Stripe payment ($67) →
thank-you page (`/agency-intake.html`) requesting full details → order lands in the
queue (`/agency-admin.html`, Larry only) → Larry gets an email on payment and again on
intake submission → build → test → customer approval → go-live → handover.

**Order statuses:** `paid_awaiting_intake` → `intake_submitted` → `in_progress` →
`awaiting_customer` (blocked on invites/approvals/verification) → `in_review`
(draft ready for approval) → `delivered` / `cancelled`.

---

## 1. When an order arrives

1. Payment creates the order automatically (Stripe webhook; the intake page also
   verifies the session server-side if the webhook lags). Larry is emailed.
2. Intake submission emails Larry the full details and the buyer a confirmation.
3. Open the queue: https://join.mortgagefreemovement.com/agency-admin.html
   (sign in with Larry's course account). Work oldest first.
4. Check intake completeness against §2. Anything missing → email the buyer one
   consolidated list, set status `awaiting_customer`, note what is outstanding.
5. **Timeline clock starts only when intake is complete and account access is in.**
   Confirm the timeline to the buyer in writing at that point.

## 2. Intake — everything needed to replicate the book-site setup

Collected by the form (no passwords, ever — credential-named fields are stripped
server-side):

- **Identity/business:** full name, business name, legal entity, contact email,
  phone, city/state, time zone, best contact, postal address for footer/legal pages.
- **Domain/brand:** domain status (owned / register in their name at their cost /
  help choosing), domain, registrar, site name, brand colors, logo/headshot link,
  bio, market served, social links.
- **Offers/pricing:** FLIP book price ($4.99), audiobook add-on ($12),
  companion-course/upsell name + price, course resell price (only if Larry has set
  it — never invent), refund policy, buyer support email, preferred-partner intake
  link/tracking ID if issued.
- **Accounts (status + account email/username only):** Stripe (activated /
  verification pending / not created), GitHub, Supabase, Brevo, Muse, sender
  from-name/email.
- **Approvals:** who approves copy/prices/go-live, target launch date, notes.
- **Acknowledgments:** no passwords; owns accounts + third-party fees; nothing live
  / no DNS without approval; setup guarantees no sales/income/enrollments.

## 3. Account access — invites only, customer owns everything

Never ask for or accept passwords, secret keys, recovery codes, or seed phrases.
Email the buyer exact steps; they invite, we accept, they can revoke any time.

| Service | Access to request | Notes |
|---|---|---|
| GitHub | Collaborator on their book-site repo | They create the repo (or we create under their account via invite flow); Pages enabled by owner if prompted |
| Supabase | Invite to their project/organization | Leads/orders tables, Edge Functions, storage; secrets stay in their project config |
| Brevo | Invite / sub-account access as available | Sender domain authentication (SPF/DKIM records they approve at registrar) |
| Stripe | Team member invite (developer-level) | Identity/bank/tax verification only the owner can complete; products/prices/webhook wired to **their** Stripe |
| Domain registrar | Delegate/DNS access if supported, else send exact records for owner to add | No DNS change without written approval |
| Muse | No access needed | Their own account; training covers it |

If a service cannot invite, do the step on a screen-share or send click-by-click
instructions for the owner. Do not work around it with shared credentials.

## 4. Build checklist (replicate Larry's root book-site model)

- [ ] Book sales page (FLIP Method, buyer-facing, compliant disclaimers:
      education only, not a lender/broker/bank, no guaranteed payoff or income)
- [ ] Checkout (their Stripe): book $4.99, audio add-on $12 at checkout,
      one-time companion-course/upsell after purchase at intake price
- [ ] Delivery: ebook/audiobook/course access by email (Brevo), welcome + next-step
      emails, preferred-partner next-step indicators/links tracked back to the MPS
- [ ] Lead capture → their Supabase + Brevo list/tags, source tracking (`?src=`)
- [ ] Debra live chat on site (sales mode; button-or-chat close, no phone numbers)
- [ ] Privacy, terms, refund/contact pages with their business details
- [ ] GitHub Pages publishing; custom domain + HTTPS once DNS approved
- [ ] Resell-rights boundaries honored (no endorsement claims, no sublicensing,
      no income/payoff guarantees anywhere in copy)

## 5. Test before handover — goes live working, no issues

- [ ] Test purchase end to end (book + add-on + upsell) on their Stripe
- [ ] Delivery/welcome emails received, links work, from-address correct
- [ ] Lead form → Supabase row + Brevo contact + welcome email
- [ ] Live chat opens, answers, drops checkout link
- [ ] Mobile + desktop render; no placeholder text, prices match intake
- [ ] Test refund processed; order/delivery records clean
- [ ] Buyer approves draft, prices, and go-live in writing → DNS → verify live 200,
      HTTPS, www/root behavior

## 6. Handover

1. Walkthrough: where everything lives (repo, Supabase, Brevo, Stripe, domain),
   how a sale flows, where leads/orders appear, how to ask Debra/Larry for help.
2. Confirm they can sign in to every account themselves; remove agency access if
   they ask (default: keep only what they approve in writing).
3. Set status `delivered`, note handover date + live URLs in admin notes.
4. Remind: daily activity is theirs; Module 4–5 positioning training is next.

## 7. Exclusions (say them plainly if asked)

Daily sales activity, content, ads/ad spend, lead generation, homeowner
conversations/handoffs, ongoing management/edits after handover (unless separately
agreed in writing), third-party fees, legal/tax advice, and any guarantee of sales,
income, enrollments, or payoff outcomes. DFY refund terms: as set by Larry in
writing (flag — not yet finalized).

## 8. Escalation

Payment dispute/refund request, locked-out buyer, legal/compliance question, or
anything the SOP does not cover → Larry directly. Everything else, Ace handles and
keeps the queue status/notes current so Larry can see state at a glance.
