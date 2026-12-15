/* Public site settings. No secret keys belong here.
   The Supabase anon key is public. Row Level Security blocks it from
   reading or writing the database. Video files are not in this repo.
   The three videos below are the companion course material only. No public page
   embeds them. They sit in /media until the course has its own members area. */
window.MFM = {
  siteUrl: "https://mortgagefreemovement.com",
  /* The Supabase project for the calculator form and checkout. */
  supabaseUrl: "https://myanlehtftniumeemlhr.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im15YW5sZWh0ZnRuaXVtZWVtbGhyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODUxNTUsImV4cCI6MjExMjg2MTE1NX0.ePPmYGKvgGHZx-qEENl5jvanlLvMOq0VfKonxZ76GI8",
  /* Free /book stays up until this is true. Then /book sends people
     to /book/paid/. */
  paidBook: false,
  /* Stripe checkout stays off until this is true AND the server secret
     STRIPE_ENABLED is the word true. */
  paymentsEnabled: false,
  audiobookPriceCents: 1200,
  ebookPriceCents: 499,
  coursePriceCents: 3700,
  pdfPath: "/mortgagefreemovement/assets/The-FLIP-Method-Larry-Beacham.pdf",
  bookingUrl: "https://rym.replaceyouruniversity.com/learn-the-rym-strategy?linkId=lp_345806&sourceId=larry-beacham&tenantId=ryupartners",
  videos: {
    /* Previous GoHighLevel files, kept as a fallback:
    classPreview: "https://files.leadconnectorhq.com/file/6b18953a23d7e7372b58697f/heloc-compilation-v3-preview720.mp4",
    bookPreview: "https://files.leadconnectorhq.com/file/6b1887c9409f6ad9229c19c6/heloc-compilation-v2-preview720.mp4",
    classFull: "https://files.leadconnectorhq.com/file/6b1dd09b91afa834350c0c38/mfm-heloc-class-web-v12j.mp4" */
    classPreview: "/mortgagefreemovement/media/heloc-compilation-v3-preview720.mp4",
    bookPreview: "/mortgagefreemovement/media/heloc-compilation-v2-preview720.mp4",
    classFull: "/mortgagefreemovement/media/mfm-heloc-class-web-v12j.mp4"
  },
  /* Paid delivery files. The ebook defaults to the self-hosted PDF.
     Audiobook and course have no file in this repo yet. */
  downloads: {
    ebook: "/mortgagefreemovement/assets/The-FLIP-Method-Larry-Beacham.pdf",
    audiobook: "",
    course: ""
  }
};
