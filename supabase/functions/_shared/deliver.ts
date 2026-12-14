import { sendEmail } from "./brevo.ts";
import { esc, POSTAL_ADDRESS, SITE_URL } from "./http.ts";

const CALL = SITE_URL + "/call";

function shell(inner: string) {
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#ffffff"><div style="max-width:560px;margin:0 auto;padding:24px 18px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#1a2533">${inner}<hr style="border:none;border-top:1px solid #e5e5e5;margin:28px 0 12px"><p style="font-size:12px;color:#777">Mortgage Free Movement provides education only and is not a lender. Nothing in this email is financial, legal or tax advice.<br>Mortgage Free Movement | ${esc(POSTAL_ADDRESS)}</p></div></body></html>`;
}

function button(label: string, href: string) {
  if (!href) return `<p>${esc(label)} is being prepared. Reply to this email if it does not arrive.</p>`;
  return `<p style="margin:18px 0"><a href="${esc(href)}" style="background:#ec6f00;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:6px;display:inline-block">${esc(label)}</a></p>`;
}

function callBlock() {
  return `<p>P.S. When you're ready to look at your own numbers with someone, you can book an optional free call. It's a coaching conversation, not a loan offer.</p><p>Full disclosure: I may receive a referral fee if you work with Replace Your University, a preferred partner of mine.</p>${button("Book a free call", CALL)}`;
}

export async function sendEbook(to: string, firstName: string) {
  const name = esc((firstName || "").trim() || "there");
  const href = Deno.env.get("EBOOK_URL") || SITE_URL + "/assets/The-FLIP-Method-Larry-Beacham.pdf";
  const html = shell(`
    <p>Hi ${name},</p>
    <p>Thanks for buying The FLIP Method. Your ebook is ready.</p>
    ${button("Download The FLIP Method", href)}
    <p>Save it to your phone or computer so it's always handy. The link works anytime.</p>
    <p>Where to start: turn to Chapter 2. Find your Loan Estimate (page 3) or Closing Disclosure (page 5) and write down two numbers, Total of Payments and TIP. Most homeowners have never looked at them. Once you have, you've done step one of the FLIP Method.</p>
    <p>If you have any trouble, just reply to this email.</p>
    <p>Larry Beacham<br>Mortgage Free Movement</p>
    ${callBlock()}
  `);
  return sendEmail(to, "Your copy of The FLIP Method is ready", html);
}

export async function sendAudiobook(to: string, firstName: string) {
  const name = esc((firstName || "").trim() || "there");
  const href = Deno.env.get("AUDIOBOOK_URL") || "";
  const html = shell(`
    <p>Hi ${name},</p>
    <p>Thanks for adding the audiobook to your order. Here it is:</p>
    ${button("Open the audiobook", href)}
    <p>The audiobook of The FLIP Method, delivered by email with your book.</p>
    <p>Questions? Just reply to this email.</p>
    <p>Larry Beacham<br>Mortgage Free Movement</p>
  `);
  return sendEmail(to, "Your audiobook is ready", html);
}

export async function sendCourse(to: string, firstName: string) {
  const name = esc((firstName || "").trim() || "there");
  const href = Deno.env.get("COURSE_URL") || "";
  const html = shell(`
    <p>Hi ${name},</p>
    <p>Your FLIP Method Companion Course is open. You'll get a separate email with your login. Once you're in, here's the link:</p>
    ${button("Go to the course", href)}
    <p>There are 10 short lessons, about 40 minutes in all, and each one follows a part of the book. Two ways to use it:</p>
    <p>1. Read a chapter, then watch its lesson to see the numbers move.</p>
    <p>2. Or watch first, then read the chapter to go deeper.</p>
    <p>If you only watch one lesson this week, make it Lesson 6, How the Money Moves. It matches Chapter 8, where the whole idea clicks for most people.</p>
    <p>Larry Beacham<br>Mortgage Free Movement</p>
    <p>P.S. Everything in the course is education, with examples for illustration purposes. When you want to look at your own numbers, you can book an optional free call. It's a coaching conversation, not a loan offer.</p>
    <p>Full disclosure: I may receive a referral fee if you work with Replace Your University, a preferred partner of mine.</p>
    ${button("Book a free call", CALL)}
  `);
  return sendEmail(to, "Your FLIP Method Companion Course is open", html);
}
