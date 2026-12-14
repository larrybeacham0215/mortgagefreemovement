# Mortgage Free Movement

Static site for [mortgagefreemovement.com](https://mortgagefreemovement.com). Same pages, copy, and layout as the GoHighLevel site. Forms, email, and (when you turn it on) card checkout run on your own accounts.

Nothing here has been deployed. DNS has not been switched. The live site is still GoHighLevel until you point the domain at GitHub Pages.

## Stack

| Layer | Where |
|---|---|
| Website | GitHub Pages, this repository, custom domain in `CNAME` |
| Leads and orders | Supabase Postgres, written only by Edge Functions |
| Email | Brevo transactional API |
| Card checkout | Stripe, in Larry Beacham's own Stripe account. Switched off. |

This follows the same shape as [neverfightorargue](https://github.com/larrybeacham0215/neverfightorargue): plain HTML on GitHub Pages, Edge Functions for forms, Brevo for sending, secrets only on the server.

## Preview on this machine

```bash
python3 scripts/dev_server.py
```

Open http://127.0.0.1:4173/ . The preview server accepts form posts at `/api/lead` and does not send email. A real browser uses `assets/site-config.js`. While `supabaseUrl` is empty, the forms use that local stub. On the public site they use the Edge Function.

Rebuild the HTML after editing `source/`:

```bash
python3 scripts/build.py
```

## Pages

| Path | What it is |
|---|---|
| `/` and `/book/` | The ebook page. The FLIP Method, $4.99. Every buy button goes to `/checkout/`. QR codes land on `/book/` |
| `/class/`, `/class-ready/`, `/book/paid/` | Old links. They redirect to `/book/`. There is no free class |
| `/checkout/` | Order form: ebook, optional audiobook add-on. Shows "Opening soon" while payments are off |
| `/upsell/` | The $37 companion course, offered after purchase |
| `/order-thank-you/` | After purchase: download links |
| `/flip/` | The longer sales letter for the same ebook. Not linked from the site |
| `/calculator/` | Free loan calculator. The email gate works |
| `/call/` | Sends people to the same Replace Your University booking link as today |
| `/privacy/` and `/terms/` | The site's privacy and terms wording |
| any other path | The same 404 page the live site shows |

Nothing public offers a free class, a free book, or a sign-up for either. The class videos are now the companion course material and sit in `/media/`. No public page embeds them.

## What you set before go-live

### 1. GitHub Pages

Repository settings, Pages, deploy from the `main` branch, folder `/` (root). The file `CNAME` already contains:

```text
mortgagefreemovement.com
```

GitHub will ask you to confirm the domain. **Do not change GoDaddy DNS yet.** The domain still points at GoHighLevel. When you are ready to switch, GitHub's Pages screen shows the records to put at GoDaddy (four A records for the apex, and `www` as a CNAME to `larrybeacham0215.github.io`). Until that change, mortgagefreemovement.com keeps serving the current site.

There is a `.nojekyll` file so GitHub does not treat this as a Jekyll site.

### 2. The two public settings

In `assets/site-config.js`, set:

- `supabaseUrl` to `https://YOUR_PROJECT.supabase.co`
- `supabaseAnonKey` to the anon (publishable) key

The anon key is safe in the site. Row Level Security is on and the anon role cannot read or write the tables. The service role key stays in Supabase and never goes in this repo.

Leave `paidBook` and `paymentsEnabled` as `false` until you want the paid book.

### 3. Database

In the Supabase SQL editor, paste and run `supabase/schema.sql` (the same SQL is in `supabase/migrations/20261214120000_init.sql`).

Tables: `leads`, `email_sends`, `lead_attempts`, `orders`. No policies grant the browser access.

### 4. Secrets

Set these with `supabase secrets set NAME=value`. Names only are listed in `.env.example`.

| Name | Required | Notes |
|---|---|---|
| `BREVO_API_KEY` | yes, for mail | Brevo SMTP and contacts API key |
| `FROM_EMAIL` | no | Default `hello@mortgagefreemovement.com` |
| `FROM_NAME` | no | Default `Mortgage Free Movement` |
| `REPLY_TO` | no | Default same as from address |
| `POSTAL_ADDRESS` | see flag below | Footer line on every email |
| `SITE_URL` | no | Default `https://mortgagefreemovement.com` |
| `PDF_URL` | no | Default the self-hosted PDF on `SITE_URL` |
| `BREVO_LIST_ID` | no | If set, new leads are added to that Brevo list |
| `DRIP_CRON_SECRET` | yes, before the cron | Header the hourly job sends |
| `MARK_BOOKED_SECRET` | yes, before you stop a sequence | Header for the booked-call call |
| `STRIPE_SECRET_KEY` | only when charging | Larry's Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | only when charging | From the Stripe webhook endpoint |
| `STRIPE_ENABLED` | only when charging | Must be the word `true`. Anything else refuses checkout |
| `EBOOK_PRICE_CENTS` | no | Default `499` |
| `AUDIOBOOK_PRICE_CENTS` | no | Default `1200` ($12) |
| `COURSE_PRICE_CENTS` | no | Default `3700` |
| `EBOOK_URL` | no | Default the free PDF already in this repo |
| `AUDIOBOOK_URL` | when you sell the audiobook | No audiobook file is in this repo |
| `COURSE_URL` | when you sell the course | No course files are in this repo |

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are injected into Edge Functions. Do not copy them into the website.

**Postal address.** The eleven sequence emails used to end with a hard-coded line: `Replace Your University, 730 Cool Springs Blvd, Suite 620, Franklin, TN 37067`. That line is now the `POSTAL_ADDRESS` secret. If you do not set it, the functions keep that same line so the mail matches what was written. Set the secret if Mortgage Free Movement should show a different address. The rest of each email is the original copy.

### 5. Deploy the functions

From this repo, with the Supabase CLI logged in and linked to Larry's project:

```bash
supabase functions deploy lead --no-verify-jwt
supabase functions deploy drip --no-verify-jwt
supabase functions deploy unsubscribe --no-verify-jwt
supabase functions deploy mark-booked --no-verify-jwt
supabase functions deploy create-checkout --no-verify-jwt
supabase functions deploy upsell --no-verify-jwt
supabase functions deploy stripe-webhook --no-verify-jwt
```

`config.toml` already sets `verify_jwt = false` for each of these. The form, the cron, Stripe, and the unsubscribe link do not send a logged-in user JWT. `drip` and `mark-booked` check their own secrets and refuse the call if the secret is missing.

**Cloudflare quirk.** The Supabase and Brevo APIs answer 403 to a client that does not send a browser User-Agent. Every outbound call from these functions sets one. A normal browser already sends one, so the website does not need to.

### 6. Email

The free class email sequence (emails 1A, 1B and 2 to 10) is retired. Its sources are in `source/emails-retired/` for reference and are not built or sent. `templates.ts` is empty, so the `drip` function has nothing to send and is a safe no-op. You do not need to schedule it.

What still sends:

- The calculator form saves the lead with the tag `mfm-calculator` and sends no email.
- Purchase emails (ebook, audiobook, course) are sent by the Stripe webhook and the upsell function, from `_shared/deliver.ts`, once checkout is on.

To mark a booked call, if you still use it:

```bash
curl -X POST "$SUPABASE_URL/functions/v1/mark-booked" \
  -H "content-type: application/json" \
  -H "x-mfm-secret: $MARK_BOOKED_SECRET" \
  -d '{"email":"person@example.com"}'
```

That sets `booked_at` and adds the tag `discovery-booked`.

Unsubscribe links in any mail go to `/unsubscribe/?t=...`.

### 7. Videos

The three class videos are in `media/` and are the companion course material. No public page embeds them. Their old GoHighLevel URLs are kept in a comment in `assets/site-config.js` under `videos`. The course needs its own members area before launch: files in `media/` can be fetched by anyone who knows the URL.

### 8. Stripe, left off

Checkout does not charge until both of these are on:

- `paymentsEnabled: true` in `assets/site-config.js`
- secret `STRIPE_ENABLED` set to the word `true`

Then:

1. Webhook endpoint `https://YOUR_PROJECT.supabase.co/functions/v1/stripe-webhook`, event `checkout.session.completed`.
2. The ebook is $4.99. The order bump is the audiobook (that is the only name used). Default price $12, from `AUDIOBOOK_PRICE_CENTS` and `audiobookPriceCents`.
3. After payment, `/upsell/` offers the $37 companion course. The function charges the saved card off-session when Stripe attached one. If that charge cannot complete, it opens a second Checkout page.
4. The webhook (and the one-click course charge) emails the download links. Set `AUDIOBOOK_URL` and `COURSE_URL` when those files have a host. They are not in this repo. The ebook link defaults to the PDF in this repo.

`/book/` does not switch to the paid page until `paidBook` is `true`. `/book/paid/` has `noindex`. Remove that robots tag when you launch it, or it will stay out of search.

## Forms

One native form is left: the calculator gate, same fields and consent sentence as before. It goes to `/calculator?ready=1`. The free class and book reader forms are removed from the pages, and the `lead` function rejects those form names.

## Editing copy

Page HTML in the root is what GitHub Pages serves. The original blocks are in `source/pages/` and `source/emails/`. Change those, then run `python3 scripts/build.py`. That rewrites the pages and `supabase/functions/_shared/templates.ts`. Redeploy the `lead` and `drip` functions after an email change.

Page code is ASCII. Do not change the privacy, terms, or disclosure sentences.
