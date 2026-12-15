# Mortgage Free Movement — GitHub / Supabase / Brevo setup

This repo holds the new Mortgage Free Movement landing page (`index.html`)
plus lead capture wired for Supabase (lead database) and Brevo (email list
+ automations).

**Current state:** the page is in the repo but **not live**. The form is
inert until you paste in the three config values below — visitors who submit
see an honest "opening soon" message, and nothing is stored. The current
live mortgagefreemovement.com (book site) is untouched. There is **no
CNAME file and GitHub Pages is not enabled** — go-live is a separate,
deliberate step at the bottom of this doc.

You need three values, all pasted into `assets/config.js`:

| Value | Where it comes from |
|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon public key |
| `BREVO_FORM_ACTION` | Brevo → Contacts → Forms → your form's action/share URL |

> The Supabase anon key is publishable by design — Row Level Security
> limits it to inserting leads. **Never** commit the Supabase service-role
> key or a Brevo API key to this repo.

---

## 1. Supabase (lead database)

1. Go to [supabase.com](https://supabase.com) and either create a new
   project (e.g. `mortgagefreemovement`) or reuse an existing one.
   Note the database password somewhere safe; you won't need it for this.
2. In the project: **SQL Editor → New query**, paste the entire contents
   of `supabase/schema.sql`, and click **Run**. It creates the `leads`
   table with Row Level Security: anonymous visitors can insert a lead,
   but cannot read, update, or delete anything. Safe to re-run.
3. **Project Settings → API**: copy the **Project URL** and the
   **anon public** key into `assets/config.js` (`SUPABASE_URL`,
   `SUPABASE_ANON_KEY`).
4. Leads appear under **Table Editor → leads**. Move each lead through
   `status`: `new → contacted → qualified → enrolled` (or `not_fit`).
   The `leads_pipeline` view shows newest first.

## 2. Brevo (email list + welcome automation)

1. In Brevo, create a list, e.g. **Mortgage Free Movement Leads**
   (Contacts → Lists → Add a list).
2. Make sure these contact attributes exist (Contacts → Settings →
   Contact attributes): `FIRSTNAME` (text) and `SMS` (phone). `EMAIL`
   exists by default. The form sends exactly these field names.
3. Create a form (Contacts → Forms → Create a form): fields First name,
   Email, Phone/SMS (optional), add it to your new list, and turn on
   double opt-in if you want confirmed subscribers (recommended for
   deliverability; the welcome automation then fires after confirmation).
4. Copy the form's **action/share URL** (looks like
   `https://xxxx.sibforms.com/serve/MUIF...`) into `assets/config.js`
   as `BREVO_FORM_ACTION`.
5. Suggested automation (Automations → Create): trigger = contact added
   to the Mortgage Free Movement Leads list → send a welcome email
   delivering the **Step One** and **Step Two** video links, then a
   follow-up a day later inviting them to enroll / reply with questions.
   This is where the videos get delivered, so keep the links current.

You can activate Supabase first and Brevo later (or vice versa) — the form
uses whichever is configured. Supabase is the source of truth; Brevo is
fire-and-forget from the browser.

## 3. Test end-to-end

1. Commit the filled-in `assets/config.js` (or test locally by opening
   `index.html` — note: some browsers restrict `fetch` from `file://`;
   a quick `python3 -m http.server` in the repo folder works better).
2. Submit the form with your own name/email.
3. Confirm: success message on the page, a new row in Supabase
   **Table Editor → leads**, and the contact in your Brevo list
   (plus the welcome email, if the automation is on).
4. Submit again with the same email — you should see the
   "already on the list" message, not an error or a duplicate row.

## 4. Still to plug in (placeholders)

- [ ] Course name
- [ ] Course price
- [ ] Enrollment link (CTAs currently point to mortgagefreemovement.com)
- [ ] Step One / Step Two video URLs (page buttons + Brevo welcome email)
- [ ] Text keyword / phone number, if you use text-to-join
- [ ] Guarantee terms, if any (only if real — keep claims conditional)

## 5. Go-live on GitHub Pages — LATER, deliberately

> ⚠️ **Do not do this yet.** mortgagefreemovement.com currently serves
> your book site. These steps replace it with this landing page. Only do
> them when you're ready for that swap, and keep the book reachable
> (e.g. a `/book` page or subdomain) since the course uses it for leads.

1. Repo → **Settings → Pages** → Source: deploy from branch `main`,
   folder `/ (root)`. Save.
2. Still in Pages settings, set the custom domain to
   `mortgagefreemovement.com`. GitHub creates a `CNAME` file for you
   (that's why there isn't one in the repo now).
3. At your domain registrar/DNS host, point the domain at GitHub Pages:
   apex `A` records to GitHub's Pages IPs (185.199.108.153,
   185.199.109.153, 185.199.110.153, 185.199.111.153) and a `www`
   `CNAME` to `larrybeacham0215.github.io`. Verify current IPs in
   GitHub's Pages docs before changing DNS.
4. Wait for DNS to propagate, then enable **Enforce HTTPS** in Pages
   settings.
5. Re-run the end-to-end form test on the live domain.

## Files

- `index.html` — the landing page (self-contained; lead form before footer)
- `assets/config.js` — the three values to fill in (public values only)
- `assets/lead-capture.js` — form logic (validation, honeypot, Supabase + Brevo)
- `supabase/schema.sql` — paste into Supabase SQL Editor
- `docs/SETUP-supabase-brevo.md` — this file
