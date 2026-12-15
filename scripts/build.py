#!/usr/bin/env python3
"""Build the static site and the email template module from source/."""

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "source"
OUT_EMAILS = ROOT / "supabase" / "functions" / "_shared" / "templates.ts"

BOOK_TITLE = "The FLIP Method Ebook, $4.99 | Mortgage Free Movement"
BOOK_DESC = (
    "Paid your mortgage for years and the balance barely moves? The FLIP Method is a $4.99 ebook "
    "about the off the menu banking tool that could put you on the road to a faster payoff and a lot "
    "less interest, without extra payments or changing your lifestyle. Education only."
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

CONSENT_CALC = (
    "By checking this box, I agree to receive emails from Mortgage Free Movement, "
    "including the calculator and related educational content. No text messages "
    "will be sent. You can unsubscribe at any time."
)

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
    raise SystemExit("only the calculator form exists")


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
    if kind == "calculator":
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


REDIRECT_TO_BOOK = (
    '<meta http-equiv="refresh" content="0;url=/book/">'
    '<script>location.replace("/book/");</script>'
    '<main style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1.25rem">'
    '<p>This page has moved. <a href="/book/">Go to The FLIP Method ebook</a>.</p></main>'
)


def build_pages():
    book = prepare("book.html", "paid")
    pages = {
        "index.html": wrap(book, BOOK_TITLE, BOOK_DESC),
        "book/index.html": wrap(book, BOOK_TITLE, BOOK_DESC),
        # The free class is retired. These old links keep working and land on the book page.
        "class/index.html": wrap(REDIRECT_TO_BOOK, "The FLIP Method | Mortgage Free Movement", robots="noindex"),
        "class-ready/index.html": wrap(REDIRECT_TO_BOOK, "The FLIP Method | Mortgage Free Movement", robots="noindex"),
        "book/paid/index.html": wrap(REDIRECT_TO_BOOK, "The FLIP Method | Mortgage Free Movement", robots="noindex"),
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
        # The old long sales letter is retired. / is the sales page now.
        "flip/index.html": wrap(REDIRECT_TO_BOOK, "The FLIP Method | Mortgage Free Movement", robots="noindex"),
        "upsell/index.html": wrap(
            prepare_paid("upsell-page-code.html"),
            "Companion Course | Mortgage Free Movement",
            robots="noindex",
            tail=PAID_JS,
        ),
    }
    # Buyers' page: one self-contained file serves the Stripe success redirect
    # (/order-thank-you/?session_id=...) and the private emailed link (/access/?t=...).
    access = (SRC / "pages" / "access.html").read_text(encoding="utf-8")
    pages["access/index.html"] = access
    pages["order-thank-you/index.html"] = access
    for rel, text in pages.items():
        write(rel, text)
    not_found = (SRC / "pages" / "404.html").read_text(encoding="utf-8")
    write("404.html", not_found)
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    if "mfm-form" in home or "api.leadconnectorhq.com" in home or "<video" in home:
        raise SystemExit("home page must have no form and no video")
    if "Get the ebook for $4.99" not in home:
        raise SystemExit("home page is missing the $4.99 button")
    for rel in ("index.html", "book/index.html", "calculator/index.html", "privacy/index.html", "terms/index.html"):
        low = (ROOT / rel).read_text(encoding="utf-8").lower()
        for phrase in ("free class", "free book", "watch the class", "free on-demand"):
            if phrase in low:
                raise SystemExit("retired offer wording %r on %s" % (phrase, rel))
    calc = (ROOT / "calculator/index.html").read_text(encoding="utf-8")
    if "Unlock the calculator" not in calc or "GHL_FORM_EMBED" in calc:
        raise SystemExit("calculator gate was not filled")


def prepare_paid(name):
    page = (SRC / "paid-funnel" / name).read_text(encoding="utf-8")
    page = apply_tokens(page)
    page = replace_hosted(page)
    return page


def build_emails():
    """The free class email sequence (1A, 1B, 2 to 10) is retired. Its sources
    are kept in source/emails-retired and are not built or sent. The empty
    SEQUENCE keeps the drip function a safe no-op."""
    text = (
        "// Generated by scripts/build.py. The free class email sequence is retired,\n"
        "// so there are no sequence templates. Old sources: source/emails-retired.\n"
        "export const SEQUENCE: Record<string, { subject: string; preview: string; html: string }> = {};\n"
    )
    OUT_EMAILS.parent.mkdir(parents=True, exist_ok=True)
    OUT_EMAILS.write_text(text, encoding="utf-8")


def main():
    build_pages()
    build_emails()
    print("built pages and email templates")


if __name__ == "__main__":
    main()
