// Mortgage Free Movement — public site configuration.
//
// Fill in the three placeholder values below to activate lead capture.
// See docs/SETUP-supabase-brevo.md for step-by-step instructions.
//
// SECURITY NOTES:
// - The Supabase "anon" (publishable) key is designed to be public in
//   browser code. Row Level Security (see supabase/schema.sql) is what
//   protects the data: anonymous visitors can INSERT a lead and nothing else.
// - NEVER put the Supabase service-role key, a Brevo API key, or any other
//   secret in this file or anywhere in this repo. Those belong only in
//   server-side environments.

window.MFM_CONFIG = {
  // 1) Supabase project URL, e.g. "https://abcdefghijkl.supabase.co"
  //    Supabase dashboard > Project Settings > API > Project URL
  SUPABASE_URL: "REPLACE_WITH_SUPABASE_PROJECT_URL",

  // 2) Supabase anon / publishable key (public by design, RLS-protected).
  //    Supabase dashboard > Project Settings > API > anon public key
  SUPABASE_ANON_KEY: "REPLACE_WITH_SUPABASE_ANON_KEY",

  // 3) Brevo hosted form endpoint, e.g.
  //    "https://xxxx.sibforms.com/serve/MUIFxxxxxxxxxxxxxxxxxxxxxxxx"
  //    Brevo > Contacts > Forms > your form > Share / form action URL.
  //    Leave as the placeholder to use Supabase only.
  BREVO_FORM_ACTION: "REPLACE_WITH_BREVO_FORM_ACTION_URL",

  // Tag stored with every lead so you can tell where it came from.
  SOURCE: "mortgagefreemovement-landing"
};
