# -*- coding: utf-8 -*-
"""Generates the 8 static HTML pages with shared head, header, footer and icon sprite."""
import json, os, html
from urllib.parse import quote

ROOT = os.path.dirname(os.path.abspath(__file__))

# Business details live in ONE place: js/site-config.js (also used by the browser).
_cfg_src = open(os.path.join(ROOT, "js", "site-config.js"), encoding="utf-8").read()
CFG = json.loads(_cfg_src[_cfg_src.index("{"):_cfg_src.rindex("}") + 1])

SITE = CFG["siteUrl"]
WA = CFG["whatsapp"]
PHONE_DISPLAY = CFG["phoneDisplay"]
PHONE_HREF = CFG["phoneHref"]
EMAIL = CFG["email"]
ADDRESS_LINES = CFG["addressLines"]
ADDRESS = " ".join(ADDRESS_LINES)
MAPS = "https://www.google.com/maps/search/?api=1&query=" + quote(f'{CFG["streetAddress"]}, {CFG["locality"]}, {CFG["city"]} {CFG["postalCode"]}')
LOGO = CFG["logo"]
LOGO_W, LOGO_H = 500, 250   # intrinsic size of the logo file (reserves space; CSS sets the display height)
FULL = CFG["fullName"]          # Asian Office Furniture by Shiva Tech Furniture
BRAND = CFG["brand"]            # Shiva Tech Furniture
TAGLINE = CFG["tagline"]        # Better Furniture Better Life
PERSON = CFG["contactPerson"]
ROLE = CFG["designation"]
VERSION = "3.0.0"

cats = json.load(open(os.path.join(ROOT, "data", "categories.json"), encoding="utf-8"))["categories"]
products = json.load(open(os.path.join(ROOT, "data", "products.json"), encoding="utf-8"))
CAT = {c["slug"]: c for c in cats}
N_PRODUCTS = len(products)
N_SERIES = len(cats)

def e(s): return html.escape(str(s), quote=True)
def wa(text=None):
    t = text or "Hello Asian Office Furniture (Shiva Tech Furniture), I would like to enquire about your office furniture range."
    return f"https://wa.me/{WA}?text={quote(t)}"
def icon(name, cls=""):
    return f'<svg class="icon{(" " + cls) if cls else ""}" aria-hidden="true"><use href="#i-{name}"></use></svg>'
def cat_url(slug): return f"products.html?category={slug}"

# ------------------------------------------------------------------ icons
ICONS = {
 "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
 "arrow-left": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
 "chevron-down": '<path d="m6 9 6 6 6-6"/>',
 "clipboard": '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4"/>',
 "phone": '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
 "mail": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
 "map-pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
 "close": '<path d="M18 6 6 18M6 6l12 12"/>',
 "search": '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 "plus": '<path d="M12 5v14M5 12h14"/>',
 "minus": '<path d="M5 12h14"/>',
 "trash": '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
 "check": '<path d="M20 6 9 17l-5-5"/>',
 "check-circle": '<circle cx="12" cy="12" r="10"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
 "eye": '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 "filter": '<path d="M3 5h18M6 12h12M10 19h4"/>',
 "info": '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
 "alert": '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
 "copy": '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 "grid": '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 "edit": '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
 "zoom": '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>',
 "ruler": '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0ZM14.5 12.5l2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
 "layers": '<path d="m12 2 10 5-10 5L2 7l10-5ZM2 17l10 5 10-5M2 12l10 5 10-5"/>',
 "palette": '<path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2a2 2 0 0 0-1 3.7A1.6 1.6 0 0 1 12 22Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15.5" cy="7.5" r="1"/>',
 "truck": '<path d="M1 4h14v12H1zM15 9h4l3 3v4h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
 "users": '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/>',
 "building": '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
 "school": '<path d="M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 3 9 3 12 0v-5"/>',
 "landmark": '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4l8-5Z"/>',
 "health": '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 8v8M8 12h8"/>',
 "store": '<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
 "compass": '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
 "shield": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
 "chair": '<path d="M7 3h10v9H7zM5 12h14v3H5zM7 15v6M17 15v6"/>',
 "send": '<path d="m22 2-7 20-4-9-9-4ZM22 2 11 13"/>',
 "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
 "workstation": '<path d="M2 10h20M4 10v10M20 10v10M8 10V4h8v6M10 14h4"/>',
 "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 "globe": '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/>',
 "archive": '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
}
WA_PATH = ('<path d="M17.5 14.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.1-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.6-2.1-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.2-.6-.4ZM12 21.8a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.7-.2-.4A9.9 9.9 0 0 1 12 2.1a9.8 9.8 0 0 1 7 2.9 9.8 9.8 0 0 1 2.9 7c0 5.4-4.4 9.8-9.9 9.8Zm8.4-18.3A11.8 11.8 0 0 0 12 0C5.5 0 .2 5.3.2 11.9c0 2.1.5 4.1 1.6 5.9L0 24l6.3-1.7c1.7 1 3.7 1.5 5.7 1.5 6.5 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.2-3.5-8.4Z"/>')

def sprite():
    out = ['<svg xmlns="http://www.w3.org/2000/svg" style="display:none">']
    for k, v in ICONS.items():
        out.append(f'<symbol id="i-{k}" viewBox="0 0 24 24">{v}</symbol>')
    out.append(f'<symbol id="i-whatsapp" viewBox="0 0 24 24">{WA_PATH}</symbol>')
    out.append("</svg>")
    return "\n".join(out)

# ------------------------------------------------------------------ shared blocks
def groups():
    g = {}
    for c in cats: g.setdefault(c["group"], []).append(c)
    return g

def mega():
    g = groups()
    cols = [("Seating", g["Seating"]),
            ("Lounge & Reception", g["Lounge & Reception"]),
            ("Desking & Workstations", g["Desking & Workstations"]),
            ("Storage & More", g["Storage"] + g["Institutional & Other"])]
    html_cols = ""
    for title, items in cols:
        lis = "".join(f'<li><a href="{cat_url(c["slug"])}">{e(c["name"])} <small>{c["count"]}</small></a></li>' for c in items)
        html_cols += f'<div><p class="mega__title">{e(title)}</p><ul class="mega__list">{lis}</ul></div>'
    feat = (f'<div class="mega__feature"><img src="assets/images/products/modular-workstations/cubic-15.webp" alt="" width="200" height="120" loading="lazy">'
            f'<strong>Planning a full office?</strong><p>Send your layout and we will suggest seating, desking and storage that fit.</p>'
            f'<a class="link-arrow" href="products.html">View all {N_PRODUCTS}+ products{icon("arrow-right")}</a></div>')
    return f'<div class="mega" id="mega-products">{html_cols}{feat}</div>'

def logo(lazy=False):
    """The official logo (one file, set in js/site-config.js), shown at its own 2:1 proportions."""
    return (f'<img class="brand__logo" src="{LOGO}" alt="{e(FULL)}" width="{LOGO_W}" height="{LOGO_H}"'
            f'{" loading=lazy" if lazy else ""} decoding="async">')

NAV = [("index.html", "Home"), ("about.html", "About Us"), ("products.html", "Products"),
       ("index.html#categories", "Categories"), ("contact.html", "Contact")]

def header(active):
    items = ""
    for href, label in NAV:
        cur = ' aria-current="page"' if href == active else ""
        if label == "Categories":
            items += (f'<li class="nav__item--dropdown"><a class="nav__link" href="{href}" data-mega-toggle aria-haspopup="true" aria-expanded="false">'
                      f'Categories{icon("chevron-down")}</a>{mega()}</li>')
        else:
            items += f'<li><a class="nav__link" href="{href}"{cur}>{label}</a></li>'
    drawer_cats = "".join(f'<li><a href="{cat_url(c["slug"])}">{e(c["name"])}</a></li>' for c in cats)
    return f'''<a class="skip-link" href="#main">Skip to main content</a>
<div class="topbar">
  <div class="container topbar__inner">
    <p class="topbar__note"><strong>{e(TAGLINE)}</strong> · All kinds of office furniture manufacturer · West Delhi</p>
    <ul class="topbar__list">
      <li><a href="{PHONE_HREF}">{icon("phone")}{PHONE_DISPLAY}</a></li>
      <li><a href="mailto:{EMAIL}">{icon("mail")}{EMAIL}</a></li>
    </ul>
  </div>
</div>
<header class="site-header">
  <div class="container header__inner">
    <a class="brand" href="index.html" aria-label="{e(FULL)} – home">{logo()}</a>
    <nav class="nav" aria-label="Main">
      <ul class="nav__list">{items}</ul>
    </nav>
    <div class="header__actions">
      <a class="quote-link" href="cart.html" data-quote-label aria-label="My quotation list">{icon("clipboard")}<span class="quote-link__label">My Quotation</span><span class="quote-count" data-quote-count data-count="0">0</span></a>
      <a class="btn btn--wa header__wa" href="{wa()}" target="_blank" rel="noopener">{icon("whatsapp", "icon--fill")}<span class="header__wa-label">WhatsApp Enquiry</span></a>
      <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-drawer">{icon("menu")}</button>
    </div>
  </div>
</header>
<aside class="drawer" id="mobile-drawer" aria-label="Mobile menu" aria-hidden="true" inert>
  <div class="drawer__head">
    <a class="brand brand--drawer" href="index.html" aria-label="{e(FULL)} – home">{logo()}</a>
    <button class="drawer__close" type="button" data-drawer-close aria-label="Close menu">{icon("close")}</button>
  </div>
  <ul class="drawer__nav">
    <li><a href="index.html">Home</a></li>
    <li><a href="about.html">About Us</a></li>
    <li><a href="products.html">Products</a></li>
    <li><details><summary>Categories {icon("chevron-down")}</summary><ul class="drawer__sub"><li><a href="products.html"><strong>All products</strong></a></li>{drawer_cats}</ul></details></li>
    <li><a href="cart.html">My Quotation <span class="quote-count" data-quote-count data-count="0">0</span></a></li>
    <li><a href="contact.html">Contact</a></li>
  </ul>
  <div class="drawer__foot">
    <a class="btn btn--wa btn--block" href="{wa()}" target="_blank" rel="noopener">{icon("whatsapp", "icon--fill")}WhatsApp Enquiry</a>
    <a class="btn btn--outline btn--block" href="{PHONE_HREF}">{icon("phone")}Call {PHONE_DISPLAY}</a>
    <div class="drawer__contact"><strong>{e(PERSON)}</strong><span>{e(ROLE)}</span><span>{EMAIL}</span><span>West Delhi, New Delhi – 110041</span></div>
  </div>
</aside>
<div class="drawer-backdrop" data-drawer-close></div>'''

def footer():
    cat_links = "".join(f'<li><a href="{cat_url(s)}">{e(CAT[s]["name"])}</a></li>' for s in
                        ["presidential-chairs", "executive", "mesh", "sofa", "modular-workstations", "conference", "storage", "institutional"])
    return f'''<footer class="site-footer">
  <div class="container">
    <div class="footer__hero">
      <p class="footer__display">Better Furniture.<br><span>Better Life.</span></p>
      <div class="footer__hero-cta">
        <a class="btn btn--light" href="products.html">{icon("grid")}Explore Our Collection</a>
        <a class="btn btn--ghost-light" href="cart.html">{icon("clipboard")}Request a Quotation</a>
      </div>
    </div>
    <div class="footer__grid">
      <div class="footer__brand">
        <a class="brand footer__logo" href="index.html" aria-label="{e(FULL)} – home">{logo(lazy=True)}</a>
        <p class="footer__name">SHIVA TECH FURNITURE</p>
        <p class="footer__sub">Asian Office Furniture</p>
        <p class="footer__tagline">“{e(TAGLINE)}”</p>
        <p class="footer__about">All kinds of office furniture – seating, workstations, tables, storage and more – for corporate offices, institutions and commercial workspaces.</p>
        <a class="btn btn--wa btn--sm" href="{wa()}" target="_blank" rel="noopener">{icon("whatsapp", "icon--fill")}WhatsApp Enquiry</a>
      </div>
      <div>
        <h2 class="footer__title">Quick links</h2>
        <ul class="footer__list">
          <li><a href="index.html">Home</a></li>
          <li><a href="about.html">About Us</a></li>
          <li><a href="products.html">Products</a></li>
          <li><a href="index.html#categories">Categories</a></li>
          <li><a href="cart.html">My Quotation</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </div>
      <div>
        <h2 class="footer__title">Categories</h2>
        <ul class="footer__list">{cat_links}</ul>
      </div>
      <div>
        <h2 class="footer__title">Contact</h2>
        <ul class="footer__contact">
          <li>{icon("user")}<span><strong>{e(PERSON)}</strong><small>{e(ROLE)}</small></span></li>
          <li>{icon("phone")}<span><small>Phone</small><a href="{PHONE_HREF}">{CFG["mobile"]}</a></span></li>
          <li>{icon("mail")}<span><small>Email</small><a href="mailto:{EMAIL}">{EMAIL}</a></span></li>
          <li>{icon("map-pin")}<span><small>Address</small><address>{"<br>".join(e(l) for l in ADDRESS_LINES)}</address></span></li>
          <li>{icon("globe")}<span><small>Website</small><a href="{SITE}/">{e(CFG["website"])}</a></span></li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© <span data-year>2026</span> Asian Office Furniture by Shiva Tech Furniture. All rights reserved.</span>
      <span>Prices are shared on request · No online payments</span>
      <span class="footer__credit">Powered by <a href="https://www.webincoder.com" target="_blank" rel="noopener">Webincoder</a></span>
    </div>
  </div>
</footer>
<a class="wa-float" href="{wa()}" target="_blank" rel="noopener" aria-label="WhatsApp enquiry – Asian Office Furniture by Shiva Tech Furniture">{icon("whatsapp", "icon--fill")}</a>
<div class="mobile-bar">
  <a class="btn btn--outline" href="cart.html">{icon("clipboard")}My Quotation <span class="quote-count" data-quote-count data-count="0">0</span></a>
  <a class="btn btn--wa" href="{wa()}" target="_blank" rel="noopener">{icon("whatsapp", "icon--fill")}WhatsApp</a>
</div>'''

ORG_LD = {
    "@context": "https://schema.org", "@type": "FurnitureStore",
    "name": FULL, "alternateName": [BRAND, CFG["business"]], "slogan": TAGLINE,
    "description": CFG["description"], "url": SITE + "/",
    "logo": SITE + "/" + LOGO, "image": SITE + "/assets/images/og-image.jpg",
    "email": EMAIL, "telephone": "+91-" + CFG["mobile"],
    "address": {"@type": "PostalAddress", "streetAddress": CFG["streetAddress"],
                "addressLocality": CFG["city"], "postalCode": CFG["postalCode"], "addressRegion": "Delhi", "addressCountry": "IN"},
    "contactPoint": {"@type": "ContactPoint", "telephone": "+91-" + CFG["mobile"], "contactType": "sales",
                     "name": PERSON, "availableLanguage": ["English", "Hindi"]},
}

def page(fname, title, desc, body, scripts, css=(), active=None, noindex=False, og_type="website", extra_head=""):
    canonical = f"{SITE}/" + ("" if fname == "index.html" else fname)
    css_links = "\n".join(f'<link rel="stylesheet" href="css/{c}?v={VERSION}">' for c in ("style.css",) + tuple(css) + ("enhance.css",))
    js = "\n".join(f'<script src="js/{s}?v={VERSION}" defer></script>' for s in scripts)
    robots = '<meta name="robots" content="noindex, follow">' if noindex else '<meta name="robots" content="index, follow">'
    doc = f'''<!DOCTYPE html>
<html lang="en-IN" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
{robots}
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#1290D3">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="{e(FULL)}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{SITE}/assets/images/og-image.jpg">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="favicon-16x16.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="image" href="{LOGO}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=Manrope:wght@500;600;700;800&amp;display=swap">
{css_links}
{extra_head}<script type="application/ld+json">{json.dumps(ORG_LD, ensure_ascii=False)}</script>
</head>
<body>
{sprite()}
{header(active)}
<main id="main">
{body}
</main>
{footer()}
<script src="js/site-config.js?v={VERSION}" defer></script>
<script src="js/data.js?v={VERSION}" defer></script>
<script src="js/cart.js?v={VERSION}" defer></script>
<script src="js/whatsapp.js?v={VERSION}" defer></script>
<script src="js/common.js?v={VERSION}" defer></script>
<script src="js/quickview.js?v={VERSION}" defer></script>
{js}
<script src="js/motion.js?v={VERSION}" defer></script>
</body>
</html>
'''
    with open(os.path.join(ROOT, fname), "w", encoding="utf-8", newline="\n") as f:
        f.write(doc)
    print("wrote", fname, len(doc))

def page_hero(title, text, crumbs, extra=""):
    lis = "".join(f'<li><a href="{h}">{e(t)}</a></li>' if h else f'<li aria-current="page">{e(t)}</li>' for t, h in crumbs)
    return f'''<section class="page-hero">
  <div class="container">
    <nav aria-label="Breadcrumb"><ol class="breadcrumbs">{lis}</ol></nav>
    <h1>{title}</h1>
    <p>{text}</p>{extra}
  </div>
</section>'''

def cta_band(title="Planning Your Workspace? Let’s Find the Right Furniture Solution.",
             text="Share your requirement – a single cabin or a complete office – and our team will help you shortlist suitable products and send a quotation."):
    return f'''<section class="section section--tight">
  <div class="container">
    <div class="cta-band reveal">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div class="cta-band__actions">
        <a class="btn btn--light btn--lg" href="products.html">{icon("grid")}Explore Our Collection</a>
        <a class="btn btn--ghost-light btn--lg" href="{wa("Hello Asian Office Furniture (Shiva Tech Furniture), I am planning a workspace and would like help choosing furniture.")}" target="_blank" rel="noopener">{icon("whatsapp", "icon--fill")}Discuss on WhatsApp</a>
      </div>
    </div>
  </div>
</section>'''

INDUSTRIES = [
    ("building", "Corporate Offices", "Director cabins, open-plan workstations, meeting rooms and reception areas."),
    ("school", "Educational Institutions", "Classroom chairs, student desk-benches, auditorium seating and staff rooms."),
    ("landmark", "Government Offices", "Officer chairs, visitor seating, conference tables and record storage."),
    ("health", "Healthcare & Laboratories", "Waiting seating for patients and visitors, laboratory desks and storage."),
    ("store", "Commercial Workspaces", "Co-working spaces, cafeterias, showrooms, banks and front offices."),
    ("compass", "Architects & Interior Designers", "Catalogue model codes and finish options to specify furniture for client projects."),
]

def industries_section():
    cards = "".join(f'''<article class="industry reveal"><span class="industry__num">0{i+1}</span>{icon(ic)}<h3>{t}</h3><p>{d}</p></article>'''
                    for i, (ic, t, d) in enumerate(INDUSTRIES))
    return f'''<section class="section section--dark" id="industries">
  <div class="container">
    <div class="section-head">
      <div class="section-head__text">
        <span class="eyebrow">Industries we serve</span>
        <h2>Furniture for every kind of workplace</h2>
        <p class="on-dark">Our range covers the spaces where people work, learn, meet and wait.</p>
      </div>
      <a class="btn btn--ghost-light" href="products.html">Browse all categories{icon("arrow-right")}</a>
    </div>
    <div class="industry-grid">{cards}</div>
  </div>
</section>'''

PROCESS = [
    ("search", "Browse the catalogue", "Explore products by category or search by model code."),
    ("clipboard", "Build your quotation list", "Add the products you need and set the quantity for each."),
    ("send", "Send it on WhatsApp", "Share your details and send the pre-filled request from WhatsApp."),
    ("check-circle", "Receive your quotation", "Our team replies with pricing, availability and delivery details."),
]
def process_section(muted=True):
    steps = "".join(f'<div class="process__step reveal">{icon(ic)}<h3>{t}</h3><p>{d}</p></div>' for ic, t, d in PROCESS)
    return f'''<section class="section{" section--muted" if muted else ""}" id="how-it-works">
  <div class="container">
    <div class="section-head section-head--center">
      <div class="section-head__text">
        <span class="eyebrow eyebrow--plain">How quotations work</span>
        <h2>From catalogue to quotation in four steps</h2>
        <p>No account, no online payment. Just choose your products and talk to our team.</p>
      </div>
    </div>
    <div class="process"><span class="process__line reveal" aria-hidden="true"></span>{steps}</div>
  </div>
</section>'''

def person_card(extra_cls=""):
    initials = "".join(w[0] for w in PERSON.split()[:3:2])
    return f'''<div class="person-card{(" " + extra_cls) if extra_cls else ""}">
        <div class="person-card__head"><span class="person-card__avatar" aria-hidden="true">{initials}</span>
          <div><span class="person-card__label">Your point of contact</span><strong>{e(PERSON)}</strong><span>{e(ROLE)}</span></div></div>
        <div class="person-card__links">
          <a href="{PHONE_HREF}">{icon("phone")}{CFG["mobile"]}</a>
          <a href="mailto:{EMAIL}">{icon("mail")}{EMAIL}</a>
        </div>
        <a class="btn btn--wa btn--block" href="{wa()}" target="_blank" rel="noopener">{icon("whatsapp", "icon--fill")}WhatsApp Enquiry</a>
      </div>'''

# ------------------------------------------------------------------ pages
def home():
    series = ["presidential-chairs", "ceo", "executive", "mesh", "visitor", "cafeteria", "auditorium", "sofa",
              "modular-workstations", "presidential-tables", "conference", "reception", "storage", "metal-storage", "compactor"]
    strip = "".join(f'<a href="{cat_url(s)}">{e(CAT[s]["name"])}</a>' for s in series)
    strip_dup = "".join(f'<a href="{cat_url(s)}" tabindex="-1">{e(CAT[s]["name"])}</a>' for s in series)
    features = [
        ("layers", "One catalogue, complete spaces", f"{N_PRODUCTS}+ models across {N_SERIES} series – seating, desking, lounge and storage for the whole office."),
        ("ruler", "Clear model codes", "Every product carries its catalogue model code, so quotations and follow-ups stay accurate."),
        ("palette", "Finish options", "Choose from catalogue laminate shades, fabric colours and powder-coat finishes."),
        ("users", "Quotes for any quantity", "From a single cabin to a full floor or institution – request what you need."),
        ("whatsapp", "Direct WhatsApp support", "Talk to our team on WhatsApp for product questions, finishes and delivery."),
        ("shield", "Transparent process", "No hidden steps: you review every detail before you press Send in WhatsApp."),
    ]
    feats = "".join(f'<article class="why-item reveal"><span class="why-item__num">0{i+1}</span><div class="why-item__icon">{icon(ic, "icon--fill" if ic == "whatsapp" else "")}</div><h3>{t}</h3><p>{d}</p></article>' for i, (ic, t, d) in enumerate(features))
    body = f'''<section class="hero">
  <div class="container hero__grid">
    <div class="hero__content">
      <span class="eyebrow">Asian Office Furniture by Shiva Tech Furniture</span>
      <h1 class="hero__title"><span class="line"><span>Better Furniture.</span></span> <span class="line"><span><em>Better Life.</em></span></span></h1>
      <p class="hero__sub">Complete Office Furniture Solutions for Modern Workspaces.</p>
      <p class="lead">Explore a wide range of office chairs, executive furniture, workstations, conference tables, storage solutions and more from Asian Office Furniture by Shiva Tech Furniture.</p>
      <div class="hero__actions">
        <a class="btn btn--primary btn--lg" href="products.html">{icon("grid")}Explore Our Collection</a>
        <a class="btn btn--accent btn--lg" href="cart.html">{icon("clipboard")}Request a Quotation</a>
      </div>
      <dl class="hero__facts">
        <div><dt><span data-countup="{N_PRODUCTS}">{N_PRODUCTS}</span>+</dt><dd>catalogue models with model codes</dd></div>
        <div><dt><span data-countup="{N_SERIES}">{N_SERIES}</span></dt><dd>product series from seating to storage</dd></div>
        <div><dt><span data-countup="3">3</span></dt><dd>finish families: laminate, fabric &amp; powder coat</dd></div>
      </dl>
    </div>
    <div class="hero__visual" aria-hidden="true">
      <span class="hero__accent"></span>
      <figure class="hero__frame hero__frame--main" data-parallax="-0.05"><img src="assets/images/banners/boardroom.webp" alt="" width="602" height="903" fetchpriority="high"></figure>
      <figure class="hero__frame hero__frame--side" data-parallax="0.06"><img src="assets/images/banners/executive-chair.webp" alt="" width="799" height="675"></figure>
      <div class="hero__card"><span class="hero__card-icon">{icon("whatsapp", "icon--fill")}</span><div><strong>Quotations on WhatsApp</strong><span>Build your list, send it in one tap</span></div></div>
    </div>
  </div>
</section>
<nav class="series-strip marquee" aria-label="Product series"><div class="marquee__track"><div class="series-strip__inner">{strip}</div><div class="series-strip__inner" aria-hidden="true">{strip_dup}</div></div></nav>

<section class="section" id="about">
  <div class="container split">
    <div class="media-stack reveal">
      <div class="media-stack__main"><img src="assets/images/banners/open-office.webp" alt="Open-plan office with modular workstations and task chairs" width="749" height="1123" loading="lazy"></div>
      <div class="media-stack__inset" data-parallax="0.05"><img src="assets/images/banners/lounge-chairs.webp" alt="Lounge chairs in a reception area" width="702" height="730" loading="lazy"></div>
      <div class="media-stack__label">{N_SERIES} series<small>One catalogue</small></div>
    </div>
    <div class="reveal">
      <span class="eyebrow">About Shiva Tech Furniture</span>
      <h2>Office furniture for the way your team works</h2>
      <p class="lead">Asian Office Furniture by Shiva Tech Furniture is a West Delhi manufacturer of all kinds of office furniture – seating, workstations, tables, lounge and storage – for offices, institutions and commercial spaces.</p>
      <ul class="check-list">
        <li>{icon("check")}<span><strong>A wide, organised range.</strong> Presidential and executive chairs, mesh and visitor seating, modular workstations, conference tables, sofas and storage.</span></li>
        <li>{icon("check")}<span><strong>Built around your requirement.</strong> Finishes, sizes and quantities are confirmed with you before the quotation.</span></li>
        <li>{icon("check")}<span><strong>Simple quotation process.</strong> Shortlist products online and send your list to our team on WhatsApp.</span></li>
      </ul>
      <a class="btn btn--outline" href="about.html">More about us{icon("arrow-right")}</a>
    </div>
  </div>
</section>

<section class="section section--muted" id="categories">
  <div class="container">
    <div class="section-head">
      <div class="section-head__text">
        <span class="eyebrow">Shop by category</span>
        <h2>Explore our product series</h2>
        <p>Every series from the Asian Office Furniture catalogue, organised for quick browsing.</p>
      </div>
      <a class="btn btn--outline" href="products.html">View all {N_SERIES} series{icon("arrow-right")}</a>
    </div>
    <div class="cat-grid" id="home-categories">{"".join('<div class="skeleton-card" aria-hidden="true"><div class="skeleton-card__media shimmer"></div><div class="skeleton-card__line shimmer"></div><div class="skeleton-card__line shimmer"></div></div>' for _ in range(8))}</div>
  </div>
</section>

<section class="section" id="featured">
  <div class="container">
    <div class="section-head">
      <div class="section-head__text">
        <span class="eyebrow">Featured products</span>
        <h2>Popular picks from the catalogue</h2>
        <p>A selection across seating, workstations, tables and storage. Add any model to your quotation list.</p>
      </div>
      <a class="btn btn--outline" href="products.html">Browse full catalogue{icon("arrow-right")}</a>
    </div>
    <div class="product-grid" id="featured-products" aria-busy="true" aria-live="polite">{"".join('<div class="skeleton-card" aria-hidden="true"><div class="skeleton-card__media shimmer"></div><div class="skeleton-card__line shimmer"></div><div class="skeleton-card__line shimmer"></div></div>' for _ in range(8))}</div>
  </div>
</section>

<section class="section section--muted why" id="why-us">
  <div class="container why__grid">
    <div class="why__intro reveal">
      <span class="eyebrow">Why choose us</span>
      <h2>A straightforward way to furnish your workspace</h2>
      <p class="lead">From a single cabin to a complete floor, we keep the process clear: catalogue model codes, finish options and a quotation prepared for your exact requirement.</p>
      <div class="why__actions">
        <a class="btn btn--primary" href="products.html">{icon("grid")}Explore Our Collection</a>
        <a class="link-arrow" href="about.html">About Shiva Tech Furniture{icon("arrow-right")}</a>
      </div>
    </div>
    <div class="why__list">{feats}</div>
  </div>
</section>

{industries_section()}

<section class="section" id="finishes">
  <div class="container">
    <div class="split split--finishes">
      <div class="reveal">
        <span class="eyebrow">Customization options</span>
        <h2>Choose the finish that suits your space</h2>
        <p class="lead">Laminate shades for tables, workstations and storage; fabric colours for seating and sofas; and powder-coat shades for metal frames and storage.</p>
        <ul class="check-list">
          <li>{icon("check")}<span><strong>Laminates</strong> – wood-grain and solid shades for desking and storage.</span></li>
          <li>{icon("check")}<span><strong>Fabrics</strong> – a range of colours for chairs, sofas and lounge seating.</span></li>
          <li>{icon("check")}<span><strong>Powder coat</strong> – durable shades for metal frames, almirahs and racks.</span></li>
        </ul>
        <p class="note-text">Swatches are shown as printed in our catalogue; actual shades may vary slightly. Mention your preferred finish in “Additional requirements” at checkout. Note from catalogue: for DX shades, rate will be charged extra.</p>
      </div>
      <div class="reveal">
        <div class="finish-tabs" role="tablist" aria-label="Finish types">
          <button class="finish-tab" role="tab" id="tab-laminate" aria-controls="panel-laminate" aria-selected="true">Laminates</button>
          <button class="finish-tab" role="tab" id="tab-fabric" aria-controls="panel-fabric" aria-selected="false" tabindex="-1">Fabrics</button>
          <button class="finish-tab" role="tab" id="tab-powder" aria-controls="panel-powder" aria-selected="false" tabindex="-1">Powder coat</button>
        </div>
        <div id="finish-panels"></div>
      </div>
    </div>
  </div>
</section>

{process_section()}
{cta_band()}'''
    page("index.html", "Asian Office Furniture by Shiva Tech Furniture | Office Furniture Manufacturer, New Delhi",
         f"Browse {N_PRODUCTS}+ office furniture models – executive chairs, mesh chairs, modular workstations, conference tables, sofas and storage. Build a quotation list and request a quote on WhatsApp.",
         body, ["home.js"], active="index.html")

def about():
    g = groups()
    offer = "".join(f'''<article class="feature reveal"><div class="feature__icon">{icon(ic)}</div><h3>{t}</h3><p>{", ".join(CAT[s]["name"].replace(" Series", "") for s in slugs)}.</p>
<a class="link-arrow" href="{cat_url(slugs[0])}" style="margin-top:14px">Browse{icon("arrow-right")}</a></article>''' for ic, t, slugs in [
        ("chair", "Office seating", ["presidential-chairs", "ceo", "executive", "manager", "mesh", "visitor", "workstation-chairs"]),
        ("users", "Institutional & public seating", ["institutional", "cafeteria", "auditorium", "waiting"]),
        ("store", "Lounge & reception", ["sofa", "centre-tables", "reception"]),
        ("workstation", "Desking & workstations", ["modular-workstations", "presidential-tables", "conference", "computer", "laboratory"]),
        ("archive", "Storage solutions", ["storage", "metal-storage", "compactor"]),
        ("layers", "Hostel & accessories", ["hostel", "accessories"]),
    ])
    body = page_hero("About Shiva Tech Furniture",
                     "Asian Office Furniture by Shiva Tech Furniture – all kinds of office furniture for corporate offices, institutions and commercial workspaces. Better Furniture, Better Life.",
                     [("Home", "index.html"), ("About Us", None)]) + f'''
<section class="section">
  <div class="container split">
    <div class="reveal">
      <span class="eyebrow">Who we are</span>
      <h2>Helping you furnish better workspaces</h2>
      <p class="lead">Shiva Tech Furniture manufactures all kinds of office furniture under the Asian Office Furniture name, from West Delhi, for workplaces that need comfortable seating, practical desking and organised storage.</p>
      <p>Our catalogue brings together {N_PRODUCTS}+ models across {N_SERIES} series – from presidential and executive chairs to modular workstations, conference tables, sofas, cafeteria furniture, auditorium seating, steel storage and compactors. Each product carries a model code, so you can shortlist exactly what you need and discuss it with our team.</p>
      <p>Rather than fixed online prices, we prepare a quotation for your specific requirement – quantity, finishes, sizes and delivery location – so you receive information that is relevant to your project.</p>
      <div class="hero__actions" style="margin-top:28px">
        <a class="btn btn--primary" href="products.html">{icon("grid")}Explore Our Collection</a>
        <a class="btn btn--outline" href="contact.html">Contact us</a>
      </div>
    </div>
    <div class="media-stack reveal">
      <div class="media-stack__main"><img src="assets/images/banners/conference-room.webp" alt="Conference room with a large meeting table and executive chairs" width="793" height="1123" loading="lazy"></div>
      <div class="media-stack__inset" data-parallax="0.05"><img src="assets/images/banners/task-chair.webp" alt="Ergonomic office task chair" width="800" height="800" loading="lazy"></div>
    </div>
  </div>
</section>

<section class="section section--muted">
  <div class="container">
    <div class="section-head">
      <div class="section-head__text">
        <span class="eyebrow">What we offer</span>
        <h2>A complete range for modern workspaces</h2>
        <p>Product families from our catalogue, grouped by the spaces they are made for.</p>
      </div>
    </div>
    <div class="feature-grid">{offer}</div>
  </div>
</section>

<section class="section">
  <div class="container split split--reverse">
    <div class="reveal">
      <span class="eyebrow">Our approach</span>
      <h2>Clear communication from shortlist to delivery</h2>
      <ul class="check-list">
        <li>{icon("check")}<span><strong>Understand the requirement.</strong> The space, the number of users and how the furniture will be used.</span></li>
        <li>{icon("check")}<span><strong>Recommend suitable models.</strong> Using catalogue model codes so everyone refers to the same product.</span></li>
        <li>{icon("check")}<span><strong>Confirm finishes and sizes.</strong> Laminate, fabric and powder-coat options are discussed with you.</span></li>
        <li>{icon("check")}<span><strong>Share a clear quotation.</strong> Pricing, availability and delivery details for your exact list.</span></li>
      </ul>
      {person_card()}
    </div>
    <div class="media-stack reveal">
      <div class="media-stack__main"><img src="assets/images/banners/lounge-cabin.webp" alt="Office cabin with lounge seating" width="818" height="1064" loading="lazy"></div>
      <div class="media-stack__inset" data-parallax="0.05"><img src="assets/images/banners/accent-chair.webp" alt="Accent chair for reception and lounge areas" width="792" height="445" loading="lazy"></div>
    </div>
  </div>
</section>

{industries_section()}
{process_section(muted=False)}
{cta_band()}'''
    page("about.html", "About Us | Asian Office Furniture by Shiva Tech Furniture",
         "Shiva Tech Furniture (Asian Office Furniture) manufactures and supplies office chairs, modular workstations, tables, sofas and storage for offices, institutions and commercial spaces from New Delhi.",
         body, [], active="about.html")

def products_page():
    body = page_hero('<span id="catalogue-title">All Products</span>',
                     f"Browse {N_PRODUCTS}+ models across {N_SERIES} series. Search by product name or model code, then add products to your quotation list.",
                     [("Home", "index.html"), ("Products", None)]) + f'''
<section class="section section--tight">
  <div class="container catalogue">
    <aside class="filters" id="filters" aria-label="Product filters">
      <div class="filters__head"><h2>Categories</h2><button class="drawer__close" type="button" data-filters-close aria-label="Close filters">{icon("close")}</button></div>
      <div id="filter-categories"><p class="field__hint">Loading categories…</p></div>
      <div class="filter-help">
        <strong>Can’t find a model?</strong>
        Send us the model code or a photo of what you need and we will help.
        <a class="btn btn--wa btn--sm btn--block" href="{wa("Hello Asian Office Furniture (Shiva Tech Furniture), I am looking for a product that I could not find in the catalogue.")}" target="_blank" rel="noopener">{icon("whatsapp", "icon--fill")}Ask on WhatsApp</a>
      </div>
    </aside>
    <div class="catalogue__main">
      <div class="toolbar">
        <div class="search">
          {icon("search")}
          <label class="sr-only" for="search">Search products by name or model code</label>
          <input class="input" id="search" type="search" placeholder="Search by name or model code, e.g. AOF-201" autocomplete="off" enterkeyhint="search">
          <button class="search__clear" type="button" aria-label="Clear search">{icon("close")}</button>
        </div>
        <button class="btn btn--outline filter-toggle" type="button" aria-expanded="false" aria-controls="filters">{icon("filter")}Categories</button>
        <label class="sr-only" for="sort">Sort products</label>
        <select class="select" id="sort">
          <option value="catalogue">Sort: Catalogue order</option>
          <option value="code-asc">Model code: A to Z</option>
          <option value="code-desc">Model code: Z to A</option>
          <option value="name-asc">Product name: A to Z</option>
        </select>
      </div>
      <div class="results-meta">
        <p class="results-count" id="results-count" aria-live="polite">Loading products…</p>
        <div class="active-filters" id="active-filters"></div>
      </div>
      <div class="cat-intro" id="cat-intro" hidden></div>
      <div class="product-grid" id="product-grid" aria-live="polite"></div>
      <div class="empty-state" id="empty-state" hidden>
        {icon("search")}
        <h3>No products match your search</h3>
        <p>Try a different model code or product name, or clear the filters to see all products.</p>
        <div class="empty-state__actions">
          <button class="btn btn--primary" type="button" data-reset>Clear all filters</button>
          <a class="btn btn--outline" href="{wa("Hello Asian Office Furniture (Shiva Tech Furniture), I need help finding a product.")}" target="_blank" rel="noopener">{icon("whatsapp", "icon--fill")}Ask on WhatsApp</a>
        </div>
      </div>
      <div class="load-more" id="load-more" hidden>
        <button class="btn btn--outline btn--lg" type="button" id="load-more-btn">Load more products</button>
        <p id="load-more-info"></p>
      </div>
    </div>
  </div>
</section>
<div class="drawer-backdrop filters-backdrop" data-filters-close></div>
{cta_band()}'''
    page("products.html", "Office Furniture Catalogue | Shiva Tech Furniture",
         f"Search {N_PRODUCTS}+ office furniture models by name or model code: presidential, executive and mesh chairs, workstations, conference tables, sofas, storage and more.",
         body, ["catalogue.js"], css=("products.css",), active="products.html")

def details_page():
    sk = '<div class="pd-skeleton" aria-hidden="true"><div class="pd-skeleton__media shimmer"></div><div>' + \
         "".join(f'<div class="pd-skeleton__line shimmer" style="width:{w}%"></div>' for w in (30, 70, 40, 100, 90, 60)) + "</div></div>"
    body = f'''<section class="pd-bar">
  <div class="container">
    <nav aria-label="Breadcrumb"><ol class="breadcrumbs breadcrumbs--light">
      <li><a href="index.html">Home</a></li><li><a href="products.html">Products</a></li>
      <li><a id="pd-crumb-category" href="products.html">Category</a></li><li aria-current="page" id="pd-crumb-current">Loading…</li>
    </ol></nav>
  </div>
</section>
<section class="section section--tight">
  <div class="container" id="pd-root" aria-live="polite">{sk}</div>
</section>
<section class="section section--muted section--tight" id="related" hidden>
  <div class="container">
    <div class="section-head">
      <div class="section-head__text"><span class="eyebrow">You may also need</span><h2>Related products</h2></div>
      <a class="btn btn--outline" id="related-more" href="products.html"><span>View all</span>{icon("arrow-right")}</a>
    </div>
    <div class="product-grid" id="related-grid"></div>
  </div>
</section>
{process_section(muted=False)}'''
    page("product-details.html", "Product Details | Shiva Tech Furniture",
         "Product details, model code and specifications from the Asian Office Furniture catalogue. Add products to your quotation list and request a quote on WhatsApp.",
         body, ["product-details.js"], css=("products.css",), active="products.html", og_type="product")

def steps(active):
    labels = ["Quotation list", "Your details", "Send on WhatsApp"]
    return '<ol class="steps">' + "".join(
        f'<li class="{"is-active" if i == active else ("is-done" if i < active else "")}"{" aria-current=step" if i == active else ""}>{l}</li>'
        for i, l in enumerate(labels)) + "</ol>"

def cart_page():
    body = page_hero("My Quotation", "Review the products you have shortlisted and adjust quantities. Prices are not shown online – our team will send a quotation.",
                     [("Home", "index.html"), ("My Quotation", None)], steps(0)) + '''
<section class="section section--tight">
  <div class="container" id="quote-root" aria-live="polite"></div>
</section>'''
    page("cart.html", "My Quotation | Shiva Tech Furniture",
         "Review the office furniture you have shortlisted, adjust quantities and request a quotation from Asian Office Furniture by Shiva Tech Furniture on WhatsApp.",
         body, ["cart-page.js"], css=("products.css", "cart.css"), noindex=True)

def field(name, label, required=True, typ="text", full=False, ac="", hint="", ph="", extra="", textarea=False, addon=""):
    req = '<span class="req" aria-hidden="true">*</span>' if required else '<span class="opt">(optional)</span>'
    attrs = f'id="f-{name}" name="{name}"' + (" required" if required else "") + (f' autocomplete="{ac}"' if ac else "") + \
            (f' placeholder="{e(ph)}"' if ph else "") + f' aria-describedby="f-{name}-err{" f-" + name + "-hint" if hint else ""}"' + (" " + extra if extra else "")
    ctrl = f'<textarea class="textarea" {attrs}></textarea>' if textarea else f'<input class="input" type="{typ}" {attrs}>'
    if addon: ctrl = f'<div class="input-group"><span class="input-group__addon">{addon}</span>{ctrl}</div>'
    return (f'<div class="field{" field--full" if full else ""}"><label for="f-{name}">{label} {req}</label>{ctrl}'
            + (f'<span class="field__hint" id="f-{name}-hint">{hint}</span>' if hint else "")
            + f'<span class="field__error" id="f-{name}-err" role="alert"></span></div>')

def checkout_page():
    body = page_hero("Request a Quotation", "Add your details and we will prepare a WhatsApp message with your complete product list. You review it and press Send.",
                     [("Home", "index.html"), ("My Quotation", "cart.html"), ("Request a Quotation", None)], steps(1)) + f'''
<section class="section section--tight">
  <div class="container">
    <div class="quote-empty" id="checkout-empty" hidden>
      <div class="quote-empty__icon">{icon("clipboard")}</div>
      <h2>Your quotation list is empty</h2>
      <p>Add products from the catalogue before requesting a quotation.</p>
      <div class="quote-empty__actions"><a class="btn btn--primary" href="products.html">{icon("grid")}Explore Our Collection</a></div>
    </div>
    <div class="quote-layout" id="checkout-layout">
      <form id="checkout-form" novalidate>
        <div class="form-errors" id="form-errors" hidden></div>
        <div class="form-card">
          <h2 class="form-card__title"><span>1</span>Contact details</h2>
          <p class="form-card__sub">So our team knows who the quotation is for.</p>
          <div class="form-grid">
            {field("name", "Full name", ac="name", ph="Your full name")}
            {field("mobile", "Mobile number", typ="tel", ac="tel-national", ph="98765 43210", addon="+91", extra='inputmode="tel" maxlength="16"', hint="10-digit Indian mobile number")}
            {field("company", "Company / organisation", ac="organization", ph="Company, institution or firm name")}
            {field("email", "Email", required=False, typ="email", ac="email", ph="name@company.com")}
          </div>
        </div>
        <div class="form-card">
          <h2 class="form-card__title"><span>2</span>Delivery &amp; billing</h2>
          <p class="form-card__sub">Helps us confirm availability and delivery.</p>
          <div class="form-grid">
            {field("city", "Delivery city", ac="address-level2", ph="e.g. New Delhi")}
            {field("gst", "GST number", required=False, ph="e.g. 07ABCDE1234F1Z5", extra='maxlength="15" autocapitalize="characters" spellcheck="false"')}
            {field("address", "Delivery address", required=False, full=True, ac="street-address", ph="Building, street, area, PIN code", textarea=True, extra='rows="3"')}
          </div>
        </div>
        <div class="form-card">
          <h2 class="form-card__title"><span>3</span>Additional requirements</h2>
          <p class="form-card__sub">Finishes, sizes, colours, timelines or anything else we should know.</p>
          <div class="form-grid">
            {field("requirements", "Your notes", required=False, full=True, ph="e.g. Black fabric for all chairs, workstation laminate in Asian Maple, delivery by month-end", textarea=True, extra='rows="4" maxlength="1500"')}
          </div>
          <button class="btn btn--wa btn--lg btn--block" type="submit" style="margin-top:24px">{icon("whatsapp", "icon--fill")}Send Quotation Request on WhatsApp</button>
          <p class="consent">{icon("info")}<span>This opens WhatsApp with your request pre-filled. Nothing is sent until you press <strong>Send</strong> in WhatsApp. Your details are only shared with Asian Office Furniture by Shiva Tech Furniture through that message.</span></p>
        </div>
      </form>
      <aside class="quote-aside">
        <div class="summary" id="checkout-summary"></div>
        <div class="help-card"><strong>Prefer to call?</strong>Speak to our team at <a href="{PHONE_HREF}" style="display:inline;margin:0">{PHONE_DISPLAY}</a> or email <a href="mailto:{EMAIL}" style="display:inline;margin:0">{EMAIL}</a>.</div>
      </aside>
    </div>
  </div>
</section>'''
    page("checkout.html", "Request a Quotation | Shiva Tech Furniture",
         "Share your contact and delivery details to request a quotation for your selected office furniture on WhatsApp.",
         body, ["checkout.js"], css=("products.css", "cart.css"), noindex=True)

def thanks_page():
    body = page_hero("Almost done – send your request", "Your quotation request is ready in WhatsApp. Press Send there to deliver it to our team.",
                     [("Home", "index.html"), ("Quotation request", None)], steps(2)) + '''
<section class="section section--tight">
  <div class="container thanks" id="thanks-root" aria-live="polite"></div>
</section>'''
    page("thank-you.html", "Send Your Quotation Request | Shiva Tech Furniture",
         "Your quotation request has been prepared in WhatsApp. Press Send to deliver it to Asian Office Furniture by Shiva Tech Furniture.",
         body, ["thank-you.js"], css=("products.css", "cart.css"), noindex=True)

def contact_page():
    topics = ["Product enquiry", "Bulk / project requirement", "Finishes & customization", "Delivery & installation", "Other"]
    opts = "".join(f"<option>{t}</option>" for t in topics)
    body = page_hero("Contact Us", "Questions about a product, finishes or a project? Call, email or message us on WhatsApp.",
                     [("Home", "index.html"), ("Contact", None)]) + f'''
<section class="section section--tight">
  <div class="container contact-grid">
    <div class="contact-cards">
      {person_card("person-card--wide")}
      <a class="contact-card" href="{wa()}" target="_blank" rel="noopener">
        <span class="contact-card__icon contact-card__icon--wa">{icon("whatsapp", "icon--fill")}</span>
        <div><h3>WhatsApp</h3><p>{PHONE_DISPLAY}</p><span class="link-arrow">Start a chat{icon("arrow-right")}</span></div>
      </a>
      <a class="contact-card" href="{PHONE_HREF}">
        <span class="contact-card__icon">{icon("phone")}</span>
        <div><h3>Phone</h3><p>{CFG["mobile"]}</p><span class="link-arrow">Call now{icon("arrow-right")}</span></div>
      </a>
      <a class="contact-card" href="{SITE}/">
        <span class="contact-card__icon">{icon("globe")}</span>
        <div><h3>Website</h3><p>{e(CFG["website"])}</p><span class="link-arrow">Visit website{icon("arrow-right")}</span></div>
      </a>
      <a class="contact-card" href="mailto:{EMAIL}">
        <span class="contact-card__icon">{icon("mail")}</span>
        <div><h3>Email</h3><p>{EMAIL}</p><span class="link-arrow">Send an email{icon("arrow-right")}</span></div>
      </a>
      <div class="contact-card">
        <span class="contact-card__icon">{icon("map-pin")}</span>
        <div><h3>Address</h3><address>Asian Office Furniture by Shiva Tech Furniture<br>{"<br>".join(e(l) for l in ADDRESS_LINES)}</address>
        <a class="link-arrow" href="{MAPS}" target="_blank" rel="noopener">Find on Google Maps{icon("arrow-right")}</a></div>
      </div>
    </div>
    <div class="form-card">
      <h2 class="form-card__title">Send us an enquiry</h2>
      <p class="form-card__sub" style="margin-left:0">Fill in the form and we will open WhatsApp with your message ready to send. For a quotation on specific products, <a href="products.html">build a quotation list</a>.</p>
      <form id="enquiry-form" novalidate>
        <div class="form-grid">
          {field("name", "Your name", ac="name", ph="Full name")}
          {field("mobile", "Mobile number", typ="tel", ac="tel-national", ph="98765 43210", addon="+91", extra='inputmode="tel" maxlength="16"')}
          {field("company", "Company", required=False, ac="organization", ph="Company or organisation")}
          <div class="field"><label for="f-topic">Topic</label><select class="select" id="f-topic" name="topic">{opts}</select></div>
          {field("message", "Message", full=True, ph="Tell us what you are looking for – products, quantities, location…", textarea=True, extra='rows="5" maxlength="1500"')}
        </div>
        <button class="btn btn--wa btn--lg btn--block" type="submit" style="margin-top:22px">{icon("whatsapp", "icon--fill")}Send on WhatsApp</button>
        <p class="consent">{icon("info")}<span>WhatsApp opens with your message pre-filled – press <strong>Send</strong> in WhatsApp to deliver it.</span></p>
      </form>
    </div>
  </div>
</section>
{cta_band()}'''
    page("contact.html", "Contact Us | Asian Office Furniture by Shiva Tech Furniture",
         f"Contact Asian Office Furniture by Shiva Tech Furniture, West Delhi – {PERSON}, {ROLE}. Call or WhatsApp {PHONE_DISPLAY} or email {EMAIL} for office furniture enquiries and quotations.",
         body, ["contact.js"], css=("cart.css",), active="contact.html")

def sitemap():
    urls = [("", "1.0"), ("about.html", "0.7"), ("products.html", "0.9"), ("contact.html", "0.6")]
    urls += [(f"products.html?category={c['slug']}", "0.8") for c in cats]
    urls += [(f"product-details.html?id={p['id']}", "0.6") for p in products]
    body = "\n".join(f"  <url><loc>{SITE}/{html.escape(u)}</loc><priority>{pr}</priority></url>" for u, pr in urls)
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n'
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + "\n</urlset>\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write("User-agent: *\nAllow: /\nDisallow: /cart.html\nDisallow: /checkout.html\nDisallow: /thank-you.html\n\n"
                f"Sitemap: {SITE}/sitemap.xml\n")
    print("sitemap urls", len(urls))

if __name__ == "__main__":
    home(); about(); products_page(); details_page(); cart_page(); checkout_page(); thanks_page(); contact_page(); sitemap()
