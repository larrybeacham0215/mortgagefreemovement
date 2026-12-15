# join.mortgagefreemovement.com — setup status

- Hosting: GitHub Pages from this repo, custom domain in `CNAME`
  (`join.mortgagefreemovement.com`). GoDaddy DNS needs one record:
  CNAME `join` -> `larrybeacham0215.github.io`. The root book site is untouched.
- Lead capture: form posts to the Supabase Edge Function `join-lead`
  (source in `supabase/functions/join-lead/`), which upserts into
  `public.leads` (source `join`, tags `mfm-join`, `remote-mpa-prospect`),
  adds the contact to Brevo list 6 "Mortgage Free Movement Leads", and sends
  a welcome email from hello@mortgagefreemovement.com via Brevo.
- `assets/config.js` holds only the public Supabase URL + publishable key.
  Secrets live in Supabase function env / app_config. Never commit secrets.
- The existing calculator `lead` function and root site are unchanged.
