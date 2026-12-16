// Gated course content for Remote MPA Certification Training + Launch Kit.
// Module content lives server-side: it is returned only to a signed-in
// Supabase Auth user whose email has an active/test row in course_access.
// POST {action:"complete"|"uncomplete", module_id} records checklist progress.
import { clean, cors, db, json } from "../_shared/http.ts";

const MODULES = [
 {
  "id": "module-0",
  "title": "Module 0 \u2014 Orientation: You Are Opening a Business",
  "summary": "Reframe enrollment as business ownership and set your 90-day expectations. Like a newly licensed real estate agent, you now hold the opportunity \u2014 the business still has to be built, and activity is what creates pipeline.",
  "objectives": [
   "Explain why opportunity alone is not income, and what actually creates results",
   "Map how the pieces fit: front end, this training, the homeowner book funnel, and the Replace Your University handoff",
   "Plan your first 7 days hour by hour so week one has no decision fatigue",
   "Set up your tools: phone, profiles, CRM, and email list"
  ],
  "lessons": [
   {
    "title": "0.1 Welcome: the new-agent mindset",
    "point": "Understand that training gives you assets and competence; daily activity turns them into conversations and handoffs."
   },
   {
    "title": "0.2 How the pieces fit",
    "point": "Larry's front end brings people in, this course trains you, The FLIP Method book opens homeowner conversations, and qualified homeowners are handed into the Replace Your University process."
   },
   {
    "title": "0.3 Your first 7 days, hour by hour",
    "point": "Days 1\u20137 are setup: profiles live, niche chosen, CRM and email list created, sphere list built (Modules 0\u20132)."
   },
   {
    "title": "0.4 Tools setup",
    "point": "Phone, social profiles, a simple CRM/pipeline, and Brevo (or your email tool) ready before Module 2."
   }
  ],
  "checklist": [
   "Write your 90-day 'why' and your weekly hours commitment",
   "Draw your funnel from the template in the lesson",
   "Block your calendar and complete the Day 1\u20137 checklist",
   "Create every tool account and log them in your asset tracker"
  ],
  "asset": "Business plan one-pager + weekly schedule"
 },
 {
  "id": "module-1",
  "title": "Module 1 \u2014 Foundations: The Homeowner Problem and Your Lane",
  "summary": "Know the subject cold and know exactly where your role stops. You teach how mortgage interest works and introduce resources \u2014 you do not advise on a specific household's finances, quote payoff dates, or promise savings.",
  "objectives": [
   "Explain interest vs. principal in plain, compliant language",
   "Summarize what The FLIP Method teaches, chapter by chapter",
   "State the Remote Mortgage Payoff Specialist role and its boundaries",
   "Use the disclosure scripts and avoid guaranteed payoff or income claims"
  ],
  "lessons": [
   {
    "title": "1.1 How mortgage interest really works",
    "point": "Most homeowners have never looked at Total of Payments or TIP on their loan documents. Your job is to make that visible, simply."
   },
   {
    "title": "1.2 What The FLIP Method teaches",
    "point": "Walk the book chapter by chapter so you can summarize it honestly in conversation."
   },
   {
    "title": "1.3 Your role \u2014 and its boundaries",
    "point": "Education and introduction, not advice. Never present as a lender, broker, or licensed advisor unless you hold that license."
   },
   {
    "title": "1.4 Compliance from day one",
    "point": "No guaranteed payoff dates, savings amounts, or income claims. Disclose at three moments: first conversation, book offer, and handoff."
   }
  ],
  "checklist": [
   "Record a compliant 60-second explanation and teach it back",
   "Complete the book summary worksheet",
   "Sign the role-boundaries checklist",
   "Save the disclosure scripts where you will actually use them"
  ],
  "asset": "Recorded compliant 60-second explanation"
 },
 {
  "id": "module-2",
  "title": "Module 2 \u2014 Positioning: Niche, Avatar, Personal Brand",
  "summary": "Become the obvious person for one kind of homeowner. Positioning is chosen by access and affinity \u2014 who you can actually reach \u2014 not by hype.",
  "objectives": [
   "Pick one primary niche/avatar you can reach",
   "Write a one-sentence positioning statement: who you help and what you teach",
   "Rebuild your profiles so photo, bio, banner, and link match the positioning",
   "Publish a story post that builds credibility without income claims"
  ],
  "lessons": [
   {
    "title": "2.1 Pick a niche you can reach",
    "point": "One primary avatar beats 'everyone with a mortgage.'"
   },
   {
    "title": "2.2 The one-sentence positioning statement",
    "point": "Say who you help and what you teach in one breath."
   },
   {
    "title": "2.3 Profile rebuild",
    "point": "Photo, bio, banner, and link that match your statement."
   },
   {
    "title": "2.4 Your story post: why you, why now",
    "point": "Credibility without earnings claims or lifestyle-as-proof."
   }
  ],
  "checklist": [
   "Complete the niche worksheet: one primary avatar",
   "Write and review your positioning statement against the examples",
   "Submit before/after profile screenshots to yourself and fix the gaps",
   "Publish your story post and log the link"
  ],
  "asset": "Positioning statement + rebuilt profiles"
 },
 {
  "id": "module-3",
  "title": "Module 3 \u2014 The Offer: The Book as Your Front Door",
  "summary": "Turn The FLIP Method into a lead-generating asset. A low-ticket book filters for serious homeowners and builds credibility in a way a free PDF does not.",
  "objectives": [
   "Explain why a paid book beats a free PDF as a front door",
   "Map the book funnel: page, checkout, delivery, nurture",
   "Pitch the book compliantly in 30 seconds",
   "Draft the post-purchase next-step message"
  ],
  "lessons": [
   {
    "title": "3.1 Why a $4.99 book beats a free PDF",
    "point": "Low-ticket filter plus credibility logic."
   },
   {
    "title": "3.2 The book funnel, step by step",
    "point": "Page \u2192 checkout \u2192 delivery \u2192 nurture, with capture at every step."
   },
   {
    "title": "3.3 Talking about the book without hype",
    "point": "A 30-second compliant pitch, practiced out loud."
   },
   {
    "title": "3.4 What happens after the book",
    "point": "The follow-up offer and next-step message."
   }
  ],
  "checklist": [
   "Map your book offer on one page",
   "Get your book funnel live and test it end to end",
   "Roleplay the pitch and record your final take",
   "Draft your post-purchase next-step message"
  ],
  "asset": "Live book funnel with capture + delivery"
 },
 {
  "id": "module-4",
  "title": "Module 4 \u2014 Lead Generation I: Sphere and Social Content",
  "summary": "First leads come from people and posting, not ads. Your sphere of influence is your starting database, and short, honest content keeps you visible.",
  "objectives": [
   "Build a 100-name sphere list in your CRM with tags",
   "Run the sphere announcement sequence: 25 touches in week one",
   "Choose 3 content pillars and draft 12 post hooks",
   "Publish short phone-first videos and run a 20-minute daily engagement routine"
  ],
  "lessons": [
   {
    "title": "4.1 Build your sphere list (100 names)",
    "point": "Everyone you know is a starting database."
   },
   {
    "title": "4.2 The sphere announcement sequence",
    "point": "Tell your world what you now do, in plain words."
   },
   {
    "title": "4.3 Content pillars",
    "point": "Teach interest, share book ideas, and \u2014 only with permission and no typical-results framing \u2014 homeowner stories."
   },
   {
    "title": "4.4 Short video without being an influencer",
    "point": "Phone-first, one idea per video."
   },
   {
    "title": "4.5 Daily engagement routine (20 minutes)",
    "point": "Comments and DMs that start conversations."
   }
  ],
  "checklist": [
   "Build the 100-name list in your CRM with tags",
   "Make 25 announcement touches in week one and log them",
   "Draft 3 pillars and 12 post hooks",
   "Publish 3 short videos and log the links",
   "Keep a 7-day engagement log"
  ],
  "asset": "Sphere list + 30-day content calendar"
 },
 {
  "id": "module-5",
  "title": "Module 5 \u2014 Lead Generation II: Partners and Outreach",
  "summary": "Borrow other people's trust: realtors, lenders, insurers, employers, and faith/community groups who already meet homeowners.",
  "objectives": [
   "List 20 referral partners with a contact route for each",
   "Pitch education, not a sales ask: a homeowner session or book copies",
   "Schedule one community education session (in person or Zoom)",
   "Send 20 compliant, permission-based outreach messages and log replies"
  ],
  "lessons": [
   {
    "title": "5.1 Referral partners who meet homeowners",
    "point": "Realtors, lenders, insurers, employers, community groups."
   },
   {
    "title": "5.2 The partner pitch",
    "point": "Offer a homeowner education session or book copies \u2014 value first."
   },
   {
    "title": "5.3 Community and local/remote outreach",
    "point": "Groups, events, and workshops."
   },
   {
    "title": "5.4 Outreach that respects the rules",
    "point": "Permission-based DM/email; platform terms and opt-outs honored immediately."
   },
   {
    "title": "5.5 Paid ads \u2014 later, and only with approval",
    "point": "Ads come after organic proof, never before."
   }
  ],
  "checklist": [
   "List 20 partners with contact routes",
   "Roleplay the partner pitch and book your first partner meeting",
   "Schedule one education session",
   "Send 20 compliant outreach messages and log replies",
   "Write your go/no-go criteria for ever running ads"
  ],
  "asset": "Partner target list + outreach kit"
 },
 {
  "id": "module-6",
  "title": "Module 6 \u2014 Capture and Nurture: The Follow-Up Machine",
  "summary": "No lead dies in a spreadsheet. One front door for every channel, a 7-email nurture sequence, and a pipeline you work daily.",
  "objectives": [
   "Wire capture: forms, tags, and where every lead lands",
   "Load and test the 7-email book nurture sequence in Brevo",
   "Set an SMS/DM follow-up cadence that respects opt-outs",
   "Run pipeline stages daily: new \u2192 contacted \u2192 conversation \u2192 handoff"
  ],
  "lessons": [
   {
    "title": "6.1 Capture",
    "point": "One front door for every channel; test a lead end to end."
   },
   {
    "title": "6.2 The 7-email book nurture sequence",
    "point": "Teach, story, invite \u2014 loaded in Brevo and tested."
   },
   {
    "title": "6.3 SMS and DM follow-up cadence",
    "point": "Short, helpful, opt-out respected."
   },
   {
    "title": "6.4 Long-term nurture: the monthly touch",
    "point": "Stay top of mind for 12+ months."
   },
   {
    "title": "6.5 Pipeline stages and daily CRM hygiene",
    "point": "If it is not in the CRM, it did not happen. Notes same day, next step always dated."
   }
  ],
  "checklist": [
   "Send a test lead through your funnel end to end",
   "Load the 7-email sequence in Brevo and test it",
   "Set your follow-up cadence calendar",
   "Draft your first monthly value email",
   "Review your pipeline until there are zero stale leads"
  ],
  "asset": "Brevo nurture sequence + CRM pipeline live"
 },
 {
  "id": "module-7",
  "title": "Module 7 \u2014 Conversations: Discovery, Objections, Handoff",
  "summary": "Turn interest into a booked next step, compliantly. Situation \u2192 concern \u2192 education \u2192 next step \u2014 qualifying without advising.",
  "objectives": [
   "Run the discovery conversation framework",
   "Ask questions that qualify fit without giving personalized advice",
   "Handle the five common objections calmly and honestly",
   "Book and hand off to the Replace Your University process, then follow up same-day"
  ],
  "lessons": [
   {
    "title": "7.1 The discovery conversation framework",
    "point": "Situation \u2192 concern \u2192 education \u2192 next step."
   },
   {
    "title": "7.2 Questions that qualify without advising",
    "point": "Fit for the next step, not a financial plan."
   },
   {
    "title": "7.3 The five objections",
    "point": "'Too good to be true,' cost, spouse, timing, and 'my bank said\u2026'"
   },
   {
    "title": "7.4 Booking and handing off",
    "point": "Exact handoff steps and what to tell the homeowner."
   },
   {
    "title": "7.5 After the call",
    "point": "Same-day notes, follow-up, and the no-show rescue sequence."
   }
  ],
  "checklist": [
   "Save/print your framework card",
   "Complete the qualification checklist on a mock lead",
   "Pass the five objection roleplays",
   "Rehearse the handoff end to end",
   "Load your no-show follow-up templates"
  ],
  "asset": "Recorded mock discovery call that passes the rubric"
 },
 {
  "id": "module-8",
  "title": "Module 8 \u2014 The Operating System: Numbers and Weekly Rhythm",
  "summary": "Run the week like a business owner, not a hobbyist. The five numbers that matter: touches, conversations, books, calls booked, handoffs.",
  "objectives": [
   "Set up your weekly scorecard and log a baseline week",
   "Adopt a weekly calendar: prospecting before content before admin",
   "Read your funnel by stage and fix the leak",
   "Complete the 30/60/90 review and double down on the channel that works"
  ],
  "lessons": [
   {
    "title": "8.1 The five numbers that matter",
    "point": "Touches, conversations, books, calls booked, handoffs."
   },
   {
    "title": "8.2 The MPA week",
    "point": "Time blocks that produce pipeline."
   },
   {
    "title": "8.3 Reading your funnel",
    "point": "Diagnose by stage, not by mood."
   },
   {
    "title": "8.4 The 30/60/90 review",
    "point": "Next-phase plan based on your numbers."
   }
  ],
  "checklist": [
   "Set up the scorecard and log your baseline week",
   "Adopt the weekly calendar template",
   "Complete your first funnel review",
   "Submit your 90-day review to yourself and set the next phase"
  ],
  "asset": "Weekly scorecard + 90-day review"
 },
 {
  "id": "module-9",
  "title": "Module 9 \u2014 Graduation: Certification and What Is Next",
  "summary": "Prove competence and plug into ongoing support. Completion is assets built and activity logged \u2014 not videos watched. Your certificate records completion of training; it is not a license or credential.",
  "objectives": [
   "Audit every asset you built: profiles, funnel, sequences, pipeline",
   "Pass the final roleplay: discovery + objection + disclosure",
   "Plug into ongoing training and compliance refreshers",
   "Plan your next 90 days (and, optionally, mentor the next MPA)"
  ],
  "lessons": [
   {
    "title": "9.1 Asset audit",
    "point": "Verify profiles, funnel, sequences, and pipeline."
   },
   {
    "title": "9.2 Final roleplay assessment",
    "point": "Discovery, objection, and disclosure, live."
   },
   {
    "title": "9.3 Ongoing training and community rhythm",
    "point": "Office hours, updates, compliance refreshers."
   },
   {
    "title": "9.4 Mentoring the next MPA (optional)",
    "point": "Teach-back as leadership."
   }
  ],
  "checklist": [
   "Sign off your asset audit checklist",
   "Pass the final roleplay rubric",
   "Subscribe to the training calendar",
   "Write your next-90-days plan"
  ],
  "asset": "Certificate of completion + next-90-days plan"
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

  if (req.method === "POST") {
    let body: Record<string, unknown> = {};
    try { body = await req.json(); } catch { /* fall through to read */ }
    const moduleId = clean(body.module_id, 40);
    if (body.action === "complete" && MODULES.some((m: { id: string }) => m.id === moduleId)) {
      await client.from("course_progress").upsert(
        { email, user_id: user.id, module_id: moduleId, completed_at: new Date().toISOString() },
        { onConflict: "email,module_id" },
      );
    } else if (body.action === "uncomplete" && moduleId) {
      await client.from("course_progress").delete().eq("email", email).eq("module_id", moduleId);
    }
  }
  const { data: progress } = await client.from("course_progress").select("module_id, completed_at").eq("email", email);
  return json({
    ok: true, email, access_status: access.status,
    course: "Remote MPA Certification Training + Launch Kit",
    modules: MODULES,
    completed: (progress ?? []).map((p: { module_id: string }) => p.module_id),
  }, 200, origin);
});
