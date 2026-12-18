// Per-session Stripe Checkout branding for Mortgage Free Movement.
// The Stripe account's default branding belongs to another Larry brand, so
// every MFM session overrides display name, logo, and colors explicitly.
// This does not change account-level branding or receipts for other brands.
export const MFM_STRIPE_VERSION = "2025-09-30.clover";
export const MFM_BRANDING: Record<string, string> = {
  "branding_settings[display_name]": "Mortgage Free Movement",
  "branding_settings[background_color]": "#0d1b2e",
  "branding_settings[button_color]": "#f5a300",
  "branding_settings[border_style]": "rounded",
  "branding_settings[font_family]": "inter",
  "branding_settings[logo][type]": "url",
  "branding_settings[logo][url]": "https://join.mortgagefreemovement.com/assets/mfm-checkout-logo.svg",
};
