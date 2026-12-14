#!/usr/bin/env python3
"""Build the static site and the email template module from source/."""

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "source"
OUT_EMAILS = ROOT / "supabase" / "functions" / "_shared" / "templates.ts"

DESC_CLASS = (
    "Get The FLIP Method by Larry Beacham free, plus the free class that walks "
    "through it on screen. Find your interest line, learn how the money moves, "
    "and see if a line of credit could fit. Education only."
)
DESC_BOOK = (
    "The free class that goes with The FLIP Method by Larry Beacham. Find your "
    "interest line, learn how the money moves, and see if a line of credit could "
    "fit. Education only."
)

VIDEO_KEYS = {
    "heloc-compilation-v3-preview720.mp4": "classPreview",
    "heloc-compilation-v2-preview720.mp4": "bookPreview",
    "mfm-heloc-class-web-v12j.mp4": "classFull",
}

HOSTED = re.compile(r"https://files\.leadconnectorhq\.com/file/[A-Za-z0-9]+/[^\"')\s]+")
FORM_WIDGET = re.compile(
    r'<iframe src="https://api\.leadconnectorhq\.com/widget/form/[A-Za-z0-9]+".*?</iframe>\s*'
    r'<script src="https://link\.msgsndr\.com/js/form_embed\.js"></script>',
    re.S,
)

CONSENT_CLASS = (
    "I agree to receive emails from Mortgage Free Movement about this free class "
    "and related education. You can unsubscribe at any time. Consent is not a "
    "condition of any purchase."
)
CONSENT_CALC = (
    "By checking this box, I agree to receive emails from Mortgage Free Movement, "
    "including the calculator and related educational content. No text messages "
    "will be sent. You can unsubscribe at any time."
)

EMAIL_META = {
    "1A": ("Your free book and class are ready", "The book, the class, and one line worth finding tonight."),
    "1B": ("The class that goes with The FLIP Method", "The same four steps, on screen, with the Millers' numbers."),
    "2": ("Where your mortgage payment actually goes", "Early on, most of each payment is interest. Here's why."),
    "3": ("The page on your loan estimate most people skip", "Page 3 shows a number that surprises a lot of homeowners."),
    "4": ("Money in savings and a mortgage at the same time", "One idea from the video that a lot of people find surprising."),
    "5": ("What if your mortgage worked like a checking account?", "The idea that shows up again and again in the video."),
    "6": ("Why the timing of your paycheck matters", "Average daily balance, explained without the jargon."),
    "7": ("It's not how much you make", "The one number that decides whether this idea can work for you."),
    "8": ("Why the 30-year loan feels like the default", "It's the standard for a reason. It's still worth knowing who it serves."),
    "9": ("Isn't this risky? (and other fair questions)", "The questions people ask most, and where the class answers them."),
    "10": ("This isn't for everyone (here's who it fits)", "An honest look at who this idea makes sense for, and who should wait."),
}


def form_markup(kind):
    honeypot = (
        '<div class="mfm-hp" aria-hidden="true">'
        '<label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>'
        "</div>"
    )
    if kind == "calculator":
        return (
            '<form class="mfm-form" data-form="calculator" data-consent="optional" novalidate>'
            + honeypot
            + '<label class="mfm-field">First Name <span class="req">*</span>'
            '<input type="text" name="first_name" autocomplete="given-name" placeholder="Enter your first name" required></label>'
            '<label class="mfm-field">Email <span class="req">*</span><span class="email-wrap">'
            '<input type="email" name="email" autocomplete="email" placeholder="your@email.com" required></span></label>'
            '<label class="mfm-consent"><input type="checkbox" name="consent">'
            "<span>" + CONSENT_CALC + "</span></label>"
            '<p class="mfm-form-error" role="alert" hidden></p>'
            '<button type="submit">Unlock the calculator</button>'
            '<p class="mfm-form-links"><a href="https://mortgagefreemovement.com/privacy" target="_blank" rel="noopener">Privacy Policy</a>'
            ' | <a href="https://mortgagefreemovement.com/terms" target="_blank" rel="noopener">Terms of Service</a></p>'
            "</form>"
        )
    consent_flag = "required"
    data_form = "class-optin" if kind == "class" else "book-reader"
    return (
        '<form class="mfm-form" data-form="' + data_form + '" data-consent="' + consent_flag + '" novalidate>'
        + honeypot
        + '<label class="mfm-field">First Name <span class="req">*</span>'
        '<input type="text" name="first_name" autocomplete="given-name" placeholder="Enter your first name" required></label>'
        '<label class="mfm-field">Last Name <span class="req">*</span>'
        '<input type="text" name="last_name" autocomplete="family-name" placeholder="Enter your last name" required></label>'
        '<label class="mfm-field">Email <span class="req">*</span><span class="email-wrap">'
        '<input type="email" name="email" autocomplete="email" placeholder="your@email.com" required></span></label>'
        '<label class="mfm-field">Phone'
        '<input type="tel" name="phone" autocomplete="tel" placeholder="+1 (555) 000-0000"></label>'
        '<label class="mfm-consent"><input type="checkbox" name="consent" required>'
        "<span>" + CONSENT_CLASS + "</span></label>"
        '<p class="mfm-form-error" role="alert" hidden></p>'
        '<button type="submit">Get Instant Access</button>'
        "</form>"
    )


FORM_CSS = """<style>
.mfm .ghl-form-slot.has-native-form{min-height:0;padding-bottom:.25rem}
.mfm #gate-form{min-height:0}
</style>
<link rel="stylesheet" href="/assets/mfm-forms.css">
<script src="/assets/mfm-forms.js"></script>
"""

PAID_JS = '<script src="/assets/mfm-paid.js"></script>'


def replace_hosted(page):
    def tag_source(match):
        url = match.group(1)
        name = url.rsplit("/", 1)[-1]
        key = VIDEO_KEYS.get(name)
        if not key:
            raise SystemExit("unknown video " + name)
        return '<source data-mfm-video="%s" src=""' % key

    page = re.sub(r'<source src="(https://files\.leadconnectorhq\.com/[^"]+)"', tag_source, page)

    def sub(match):
        url = match.group(0)
        name = url.rsplit("/", 1)[-1].split("?")[0]
        if name.endswith(".mp4"):
            key = VIDEO_KEYS.get(name)
            if not key:
                raise SystemExit("unknown video " + name)
            return "MFM.videos." + key
        if name == "the-flip-method-free-book.pdf":
            return "/assets/The-FLIP-Method-Larry-Beacham.pdf"
        local = ROOT / "assets" / "images" / name
        if not local.exists():
            raise SystemExit("no local copy for " + url)
        return "/assets/images/" + name

    page = HOSTED.sub(sub, page)
    # Comments in the original paste still name the old host.
    return page.replace("files.leadconnectorhq.com", "the media host").replace("leadconnectorhq.com", "the media host")


def apply_tokens(page):
    page = page.replace("<h3>{{BUMP_NAME}}</h3>", "<h3>Audiobook</h3>")
    page = page.replace("{{CHECKOUT_URL}}", "/checkout/")
    page = page.replace("{{BOOK_3D_URL}}", "/assets/images/flip-book-3d-web.webp")
    page = page.replace('href="{{UPSELL_YES}}"', 'href="/order-thank-you/" data-upsell="yes"')
    page = page.replace("{{UPSELL_NO}}", "/order-thank-you/")
    page = page.replace("{{EBOOK_URL}}", "/assets/The-FLIP-Method-Larry-Beacham.pdf")
    page = page.replace("{{COURSE_URL}}", "#course")
    page = page.replace("{{BUMP_ACCESS_URL}}", "#audiobook")
    page = page.replace("{{BUMP_NAME}}", "the audiobook")
    page = page.replace("{{BUMP_PRICE}}", "$12")
    page = page.replace(
        "{{BUMP_DESCRIPTION}}",
        "The audiobook of The FLIP Method, delivered by email with your book.",
    )
    page = page.replace("Optional the audiobook add-on", "Optional audiobook add-on")
    page = page.replace(
        'href="/assets/The-FLIP-Method-Larry-Beacham.pdf"',
        'href="/assets/The-FLIP-Method-Larry-Beacham.pdf" data-mfm-download="ebook"',
    )
    page = page.replace('href="#audiobook"', 'href="#audiobook" data-mfm-download="audiobook"')
    page = page.replace('href="#course"', 'href="#course" data-mfm-download="course"')
    if "{{" in page:
        raise SystemExit("unreplaced token in paid page")
    return page


def prepare(name, kind):
    page = (SRC / "pages" / name).read_text(encoding="utf-8")
    if kind == "class":
        page = FORM_WIDGET.sub(form_markup("class"), page)
        page = page.replace('class="ghl-form-slot"', 'class="ghl-form-slot has-native-form"', 1)
    elif kind == "book":
        page = FORM_WIDGET.sub(form_markup("book"), page)
        page = page.replace('class="ghl-form-slot"', 'class="ghl-form-slot has-native-form"', 1)
    elif kind == "calculator":
        if "<!--GHL_FORM_EMBED-->" not in page:
            raise SystemExit("calculator gate marker missing")
        page = page.replace("<!--GHL_FORM_EMBED-->", form_markup("calculator"))
    elif kind == "paid":
        page = FORM_WIDGET.sub("", page)
        page = apply_tokens(page)
    elif kind in ("sales", "upsell", "thanks"):
        page = apply_tokens(page)
    page = replace_hosted(page)
    if "leadconnectorhq.com" in page or "form_embed.js" in page or "api.leadconnectorhq.com" in page:
        raise SystemExit("hosted widget or file remains in " + name)
    return page


def wrap(fragment, title, description="", extra_head="", tail="", robots=""):
    refresh = re.findall(r'<meta http-equiv="refresh"[^>]*>', fragment)
    if refresh:
        fragment = re.sub(r'<meta http-equiv="refresh"[^>]*>\s*', "", fragment)
        extra_head = "\n".join(refresh) + "\n" + extra_head
    desc = ""
    if description:
        esc = html.escape(description, quote=True)
        desc = (
            '<meta name="description" content="%s">\n'
            '<meta property="og:description" content="%s">\n' % (esc, esc)
        )
    robot = ('<meta name="robots" content="%s">\n' % robots) if robots else ""
    return """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
%s%s<meta property="og:title" content="%s">
<meta property="og:image" content="https://mortgagefreemovement.com/assets/images/mfm-flip-share-og-1200x630.jpg">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://mortgagefreemovement.com/assets/images/mfm-flip-share-og-1200x630.jpg">
<link rel="icon" href="/assets/images/mfm-flip-favicon.ico">
%s<style>html,body{margin:0;padding:0;background:#fff}</style>
</head>
<body>
%s
<script src="/assets/site-config.js"></script>
<script src="/assets/mfm-media.js"></script>
%s
</body>
</html>
""" % (
        html.escape(title),
        desc,
        robot,
        html.escape(title, quote=True),
        extra_head,
        fragment,
        tail,
    )


def write(rel, text):
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    bad = sorted({ch for ch in text if ord(ch) > 127})
    if bad:
        raise SystemExit("non-ascii in %s: %r" % (rel, "".join(bad[:12])))
    if "\u2014" in text or "\u2013" in text:
        raise SystemExit("dash in " + rel)


def build_pages():
    home = prepare("home.html", "class")
    home_head = (
        '<script src="/assets/site-config.js"></script>\n'
    )
    pages = {
        "index.html": wrap(home, "Free Book + Class: The FLIP Method | Mortgage Free Movement", DESC_CLASS, tail=FORM_CSS),
        "class/index.html": wrap(home, "Free Book + Class: The FLIP Method | Mortgage Free Movement", DESC_CLASS, tail=FORM_CSS),
        "class-ready/index.html": wrap(
            prepare("class-ready.html", "plain"),
            "Your Free Class and Book Are Ready | Mortgage Free Movement",
        ),
        "book/index.html": wrap(
            prepare("book.html", "book"),
            "The FLIP Method | Free Class for Readers",
            DESC_BOOK,
            extra_head='<script src="/assets/site-config.js"></script>\n<script>if(window.MFM&&window.MFM.paidBook)location.replace("/book/paid/");</script>\n',
            tail=FORM_CSS,
        ),
        "book/paid/index.html": wrap(
            prepare("book-paid.html", "paid"),
            "The FLIP Method | Mortgage Free Movement",
            DESC_BOOK,
            extra_head='<script src="/assets/site-config.js"></script>\n<script>if(!window.MFM||!window.MFM.paidBook)location.replace("/book/");</script>\n',
            robots="noindex",
        ),
        "calculator/index.html": wrap(
            prepare("calculator.html", "calculator"),
            "Free Mortgage Loan Calculator | Mortgage Free Movement",
            tail=FORM_CSS,
        ),
        "call/index.html": wrap(
            prepare("call.html", "plain"),
            "Book Your Free Call | Mortgage Free Movement",
        ),
        "privacy/index.html": wrap(
            prepare("privacy.html", "plain"),
            "Privacy Policy | Mortgage Free Movement",
        ),
        "terms/index.html": wrap(
            prepare("terms.html", "plain"),
            "Terms of Use | Mortgage Free Movement",
        ),
        "flip/index.html": wrap(
            prepare_paid("sales-page-code.html"),
            "The FLIP Method | Mortgage Free Movement",
            "Ebook (PDF) of The FLIP Method by Larry Beacham. Education only.",
            robots="noindex",
            tail=PAID_JS,
        ),
        "upsell/index.html": wrap(
            prepare_paid("upsell-page-code.html"),
            "Companion Course | Mortgage Free Movement",
            robots="noindex",
            tail=PAID_JS,
        ),
        "order-thank-you/index.html": wrap(
            prepare_paid("thankyou-page-code.html"),
            "Your book is ready | Mortgage Free Movement",
            robots="noindex",
            tail=PAID_JS,
        ),
    }
    # home_head is unused; config loads at the end of every page.
    del home_head
    for rel, text in pages.items():
        write(rel, text)
    not_found = (SRC / "pages" / "404.html").read_text(encoding="utf-8")
    write("404.html", not_found)
    for rel in ("index.html", "class/index.html", "book/index.html"):
        text = (ROOT / rel).read_text(encoding="utf-8")
        if "mfm-form" not in text or "api.leadconnectorhq.com" in text:
            raise SystemExit("form missing on " + rel)
    calc = (ROOT / "calculator/index.html").read_text(encoding="utf-8")
    if "Unlock the calculator" not in calc or "GHL_FORM_EMBED" in calc:
        raise SystemExit("calculator gate was not filled")
    ready = (ROOT / "class-ready/index.html").read_text(encoding="utf-8")
    if "/assets/The-FLIP-Method-Larry-Beacham.pdf" not in ready:
        raise SystemExit("pdf link missing on class-ready")
    if 'data-mfm-video="classFull"' not in ready:
        raise SystemExit("class video token missing")


def prepare_paid(name):
    page = (SRC / "paid-funnel" / name).read_text(encoding="utf-8")
    page = apply_tokens(page)
    page = replace_hosted(page)
    return page


def build_emails():
    files = {
        "1A": "email-1A.html",
        "1B": "email-1B.html",
        "2": "email-02.html",
        "3": "email-03.html",
        "4": "email-04.html",
        "5": "email-05.html",
        "6": "email-06.html",
        "7": "email-07.html",
        "8": "email-08.html",
        "9": "email-09.html",
        "10": "email-10.html",
    }
    address = "Replace Your University, 730 Cool Springs Blvd, Suite 620, Franklin, TN 37067"
    pdf = "https://files.leadconnectorhq.com/file/6b204004f900b61a0422f71a/the-flip-method-free-book.pdf"
    name_token = '{{default contact.first_name "there"}}'
    out = {}
    for key, fname in files.items():
        raw = (SRC / "emails" / fname).read_text(encoding="utf-8")
        if address not in raw:
            raise SystemExit("postal address missing in " + fname)
        if name_token not in raw:
            raise SystemExit("first name token missing in " + fname)
        subject, preview = EMAIL_META[key]
        body = raw.replace(name_token, "{{FIRST_NAME}}")
        body = body.replace(pdf, "{{PDF_URL}}")
        body = body.replace("https://mortgagefreemovement.com", "{{SITE_URL}}")
        body = body.replace(
            address,
            '{{POSTAL_ADDRESS}}<br><a href="{{UNSUBSCRIBE_URL}}" style="color:#777;">Unsubscribe</a>',
        )
        preview_html = html.escape(preview)
        body = body.replace(
            "<body",
            '<body',
            1,
        )
        # Insert the preview line GHL stored outside the HTML.
        body = re.sub(
            r"(<body[^>]*>)",
            r'\1<div style="display:none;max-height:0;overflow:hidden;">' + preview_html + "</div>",
            body,
            count=1,
        )
        if "{{POSTAL_ADDRESS}}" not in body or "{{FIRST_NAME}}" not in body:
            raise SystemExit("token insert failed for " + fname)
        out[key] = {"subject": subject, "preview": preview, "html": body}
    # 1A and 1B must point at the new PDF token.
    for key in ("1A", "1B"):
        if "{{PDF_URL}}" not in out[key]["html"]:
            raise SystemExit("pdf token missing in " + key)
    payload = json.dumps(out, ensure_ascii=True, indent=2)
    text = (
        "// Generated by scripts/build.py from source/emails. Do not edit by hand.\n"
        "// POSTAL_ADDRESS, PDF_URL, SITE_URL, FIRST_NAME and UNSUBSCRIBE_URL are filled at send time.\n"
        "export const SEQUENCE: Record<string, { subject: string; preview: string; html: string }> = "
        + payload
        + ";\n"
    )
    OUT_EMAILS.parent.mkdir(parents=True, exist_ok=True)
    OUT_EMAILS.write_text(text, encoding="utf-8")
    if any(ord(ch) > 127 for ch in text):
        raise SystemExit("non-ascii in templates.ts")


def main():
    build_pages()
    build_emails()
    print("built pages and email templates")


if __name__ == "__main__":
    main()
