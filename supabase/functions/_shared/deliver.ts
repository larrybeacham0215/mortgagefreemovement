import { sendEmail } from "./brevo.ts";
import { esc, POSTAL_ADDRESS, SITE_URL } from "./http.ts";

const callUrl = () => SITE_URL + "/call";
const HELP_EMAIL = "hello@mortgagefreemovement.com";

export function accessUrl(token: string, anchor = "") {
  return SITE_URL + "/access/?t=" + encodeURIComponent(token) + (anchor ? "#" + anchor : "");
}

function shell(inner: string) {
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f4f1ed"><div style="max-width:560px;margin:0 auto;padding:24px 18px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#1a2533"><div style="background:#ffffff;border-radius:14px;padding:24px 22px">${inner}</div>${help()}<p style="font-size:12px;color:#777;margin-top:18px">Mortgage Free Movement provides education only, not financial, legal or tax advice.<br>${esc(POSTAL_ADDRESS)}</p></div></body></html>`;
}

function help() {
  return `<div style="background:#061221;color:#ffffff;border-radius:14px;padding:18px 20px;margin-top:16px"><p style="margin:0;font-size:15px"><strong style="color:#ff8a1f">Questions or trouble with your order?</strong><br>Email <a href="mailto:${HELP_EMAIL}" style="color:#ffffff;text-decoration:underline">${HELP_EMAIL}</a> and include the email you used at checkout.</p></div>`;
}

function button(label: string, href: string) {
  return `<p style="margin:20px 0"><a href="${esc(href)}" style="background:#ec6f00;color:#ffffff;text-decoration:none;font-weight:700;font-size:17px;padding:14px 26px;border-radius:10px;display:inline-block">${esc(label)}</a></p>`;
}

function keep() {
  return `<p style="font-size:14px;color:#4d5660">Keep this email. Your page link works anytime and is just for you, so please don't share it. If you can't find this email later, check your spam or promotions folder.</p>`;
}

function callBlock() {
  return `<p>P.S. When you want to look at your own numbers with someone, you can book a call. It's a coaching conversation, not a loan offer.</p>${button("Book a call", callUrl())}<p style="font-size:14px;color:#4d5660;margin-top:-8px">I may receive a referral fee if you work with Replace Your University.</p>`;
}

function hi(firstName: string) {
  return esc((firstName || "").trim() || "there");
}

export function ebookEmail(firstName: string, token: string) {
  return shell(`
    <p>Hi ${hi(firstName)},</p>
    <p>Thank you for getting The FLIP Method - eBook. Your eBook is ready on your private download page.</p>
    ${button("Download your ebook", accessUrl(token, "ebook"))}
    <p><strong>On a phone:</strong> tap the button, open the PDF, then tap Share and choose Save to Files (iPhone) or Download (Android).<br><strong>On a computer:</strong> click the button and save the PDF to your desktop or documents.</p>
    <p><strong>Where to start tonight:</strong> turn to Chapter 2. Find your Loan Estimate (page 3) or Closing Disclosure (page 5) and write down two numbers, Total of Payments and TIP. Most homeowners have never looked at them.</p>
    ${keep()}
    <p>Larry Beacham<br>Mortgage Free Movement</p>
    ${callBlock()}
  `);
}

export function audiobookEmail(firstName: string, token: string) {
  return shell(`
    <p>Hi ${hi(firstName)},</p>
    <p>Thank you for adding The FLIP Method - Audiobook. It's ready on your private page, right under your eBook.</p>
    ${button("Play your audiobook", accessUrl(token, "audiobook"))}
    <p>Press play to listen right in your browser, chapter by chapter. Prefer an app? Download the whole audiobook as one file with chapters, or save the chapters one at a time.</p>
    ${keep()}
    <p>Larry Beacham<br>Mortgage Free Movement</p>
  `);
}

export function courseEmail(firstName: string, token: string) {
  return shell(`
    <p>Hi ${hi(firstName)},</p>
    <p>Your The FLIP Method - Companion Course is open. No login needed. Your private page is the key.</p>
    ${button("Start your course", accessUrl(token, "course"))}
    <p>There are 11 video lessons, and each one follows part of the book, with a one-page worksheet to print for every lesson. Read a chapter, then watch its lesson to see the numbers move. Or watch first, then read to go deeper.</p>
    <p>If you only watch one lesson this week, make it Lesson 6, Why Your Paycheck Timing Matters. It matches Chapter 8, where the whole idea clicks for most people.</p>
    ${keep()}
    <p>Larry Beacham<br>Mortgage Free Movement</p>
    ${callBlock()}
  `);
}

export function sendEbook(to: string, firstName: string, token: string) {
  return sendEmail(to, "Your copy of The FLIP Method - eBook is ready", ebookEmail(firstName, token));
}

export function sendAudiobook(to: string, firstName: string, token: string) {
  return sendEmail(to, "Your The FLIP Method - Audiobook is ready", audiobookEmail(firstName, token));
}

export function sendCourse(to: string, firstName: string, token: string) {
  return sendEmail(to, "Your The FLIP Method - Companion Course is open", courseEmail(firstName, token));
}

export function remoteMpsCourseEmail(firstName: string, setPasswordUrl?: string) {
  const courseUrl = "https://join.mortgagefreemovement.com/course/";
  const action = setPasswordUrl
    ? `<p>Your course account already exists. Use the button below soon (the link expires), tap <strong>Continue</strong> on the page it opens, choose a password, and tap <strong>Save password</strong>. After saving, sign in any time at <a href="${courseUrl}">${courseUrl}</a> with the email you used at checkout.</p>${button("Set & save my password", setPasswordUrl)}`
    : `<p>Your course account is tied to <strong>the same email address you used at checkout</strong>. Go to <a href="${courseUrl}">${courseUrl}</a>, enter that email, and tap <strong>Forgot password?</strong> to set/save your password. Do not create a second account.</p>${button("Set my password", courseUrl)}`;
  return shell(`
    <p>Hi ${hi(firstName)},</p>
    <p>Welcome to <strong>Remote MPS Certification Training + Launch Kit</strong>. Your enrollment is confirmed and your course access is active.</p>
    <p><strong>4 simple steps:</strong> (1) You're reading the welcome email — keep it. (2) Set and save your password with the link below (or use Forgot password at the course login with the same checkout email; do not create a second account). (3) Log in to your course — Orientation plus Modules 1–8. (4) Start with Orientation, Lesson 1, the Welcome tour, before any setup lesson. Need help? Use live chat on join.mortgagefreemovement.com or reply to this email.</p>
    ${action}
    <p>Start with Orientation — the Welcome tour is Lesson 1 — work in order, and check off each module as you finish it — your completion checklist is how we track your progress for the guarantee below.</p>
    <p><strong>Our 90-day guarantee:</strong> Complete all modules and the completion checklist, then actively apply the training for 90 days with documented activity. If you have earned no income from applying it, you may request a full refund of your $100 enrollment within 90 days of completing the course. To claim, email hello@mortgagefreemovement.com or use live chat on this site with your documentation. Approved refunds go back to your original payment method within 10 business days.</p>
    <p style="font-size:14px;color:#4d5660">This training is education only. Mortgage Free Movement is not a lender, mortgage broker, bank, debt-relief company, or credit-repair service, and does not provide personalized financial, legal, or tax advice. No income is guaranteed; results vary and depend on effort, experience, and market conditions.</p>
    <p>Larry Beacham<br>Mortgage Free Movement</p>
  `);
}

export function sendRemoteMpsCourse(to: string, firstName: string, setPasswordUrl?: string) {
  return sendEmail(to, "Welcome to Remote MPS Certification Training + Launch Kit — your course is open", remoteMpsCourseEmail(firstName, setPasswordUrl));
}
