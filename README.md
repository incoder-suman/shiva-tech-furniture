# Asian Office Furniture — Catalogue & WhatsApp Quotation Website

A static B2B website: customers browse the product catalogue, build a quotation list and send it to the business on WhatsApp. It has no prices, payments, logins or backend.

**Stack:** HTML5, CSS3, vanilla JavaScript, JSON data and LocalStorage. There is no build step and no framework.

## Run locally

Any static file server works:

```bash
# from this folder
python -m http.server 8080      # then open http://localhost:8080
# or
npx serve .
```

You can also double-click `index.html`. When the site is opened from disk (`file://`), it loads `data/catalogue-data.js` instead of the JSON files.

## Deploy (Vercel / Netlify / any static host)

Upload or connect the folder as it is. The publish directory is the project root and there is no build command.

**Before launch, replace the placeholder domain.** Search the project for `https://YOUR-DOMAIN.com` and replace it with the real domain. It appears in:
- every `*.html` file (canonical, Open Graph and JSON-LD URLs)
- `sitemap.xml` and `robots.txt`

## Project structure

```
index.html, about.html, products.html, product-details.html (?id=),
cart.html (My Quotation List), checkout.html, thank-you.html, contact.html
css/style.css        global design system, header, footer, home sections
css/products.css     catalogue + product details
css/cart.css         quotation list, checkout, thank-you, contact
js/data.js           loads data/products.json + data/categories.json (falls back to catalogue-data.js)
js/cart.js           quotation list stored in localStorage (key: aof_quotation_list_v1)
js/whatsapp.js       business details, quotation reference, WhatsApp message builder
js/common.js         header, mega menu, mobile drawer, badge, toasts, product cards
js/home.js | catalogue.js | product-details.js | cart-page.js | checkout.js | thank-you.js | contact.js
data/products.json   590 products (id, name, code, category, image, gallery, description,
                     dimensions, sizes, specifications, available, featured, ...)
data/categories.json 24 categories + catalogue finishes (laminates, fabrics, powder coats)
data/catalogue-data.js  the same data as a JS file (for file:// use)
assets/images/products/<category>/<id>.webp   product images cropped from the catalogue
assets/images/finishes/, banners/, logo/, og-image.jpg
sitemap.xml, robots.txt, favicon.ico, favicon-*.png, apple-touch-icon.png
```

## Editing content

- **Business phone, WhatsApp, email or address:** edit `AOF.business` in `js/whatsapp.js`. The same details are also written into the page header and footer of each HTML file, so search and replace them there as well.
- **Products:** edit `data/products.json`. Keep `id` unique and lowercase, and keep `image` pointing to an existing file. Set `"featured": true` to show a product on the homepage (the first 8 are shown).
- **After editing either JSON file, regenerate `data/catalogue-data.js`** so the offline fallback stays in sync:

```bash
node -e "const fs=require('fs');const p=JSON.parse(fs.readFileSync('data/products.json'));const c=JSON.parse(fs.readFileSync('data/categories.json'));fs.writeFileSync('data/catalogue-data.js','window.AOF_DATA='+JSON.stringify({products:p,categories:c.categories,finishes:c.finishes})+';\n')"
```

- **Cache busting:** CSS and JS links end in `?v=1.0.0`. Increase this number after changing CSS or JS so returning visitors get the new files.

## How the quotation hand-off works

1. Products are added to the list, which is saved in `localStorage` on the visitor's device.
2. At checkout, the form is checked: required fields, a valid Indian mobile number, an email address only if one is entered, and a GST format check only if a GST number is entered.
3. A reference such as `AOF-Q-261206-7K3Q` is generated, and the message is URL-encoded into a `https://wa.me/918318571467?text=…` link that opens in a new tab.
4. Long lists switch to a compact one-line-per-product format. Very long lists send a short intro in the link and copy the full message to the clipboard for the customer to paste.
5. The thank-you page explains that **the request is only sent when the customer presses Send in WhatsApp**. It also offers "Open WhatsApp again", "Copy message", and an optional "I've sent it – clear my list" button. The list is never cleared automatically.

The site never logs customer details to the console.

## QA checklist (verified)

- [x] All 8 pages load with no console errors, on desktop (1366px) and mobile (390px)
- [x] No horizontal overflow on mobile; two-column product grid; sticky mobile Quote/WhatsApp bar
- [x] Catalogue: search by name or code (`aof201` finds AOF-201), category filters, sort, load more, empty state, state kept in the URL
- [x] Product details: unknown id shows a "not found" state; gallery, zoom, quantity limits (1–9999), related products, Product JSON-LD (no price)
- [x] Quotation list: add, increase/decrease, manual quantity (0 or negative is rejected), remove, clear; saved across reloads; live header badge; syncs across tabs
- [x] Checkout: required fields, mobile and email validation, normalised mobile number (+91 98765 43210), GST in uppercase, no page refresh, empty-list guard
- [x] WhatsApp link goes to 918318571467 with the structured message; the list is not cleared at hand-off
- [x] Works from `file://` through the data fallback
