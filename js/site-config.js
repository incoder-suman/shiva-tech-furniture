/*
 * SITE CONFIGURATION: the single source of truth for business details.
 *
 * Used in two places:
 *   1. In the browser (WhatsApp messages, thank-you page, enquiry form).
 *   2. By build_pages.py, which reads the JSON object below and writes the
 *      header, footer, contact page and SEO tags of every HTML page.
 *
 * After editing this file, run:  python build_pages.py
 * Keep the object strict JSON (double quotes, no trailing commas) so the
 * build script can parse it.
 */
window.AOF_CONFIG = {
  "brand": "Shiva Tech Furniture",
  "business": "Asian Office Furniture",
  "fullName": "Asian Office Furniture by Shiva Tech Furniture",
  "tagline": "Better Furniture Better Life",
  "description": "All kinds of office furniture manufacturer.",
  "contactPerson": "Anil Kumar Pandey",
  "designation": "Senior Sales Executive",
  "mobile": "8318571467",
  "phoneDisplay": "+91 8318571467",
  "phoneHref": "tel:+918318571467",
  "whatsapp": "918318571467",
  "email": "asian.officefurniture@gmail.com",
  "addressLines": [
    "H.No. 73, Kh. No. 68/1, Ground Floor,",
    "Near Govt. School,",
    "West Delhi, New Delhi – 110041"
  ],
  "streetAddress": "H.No. 73, Kh. No. 68/1, Ground Floor, Near Govt. School",
  "locality": "West Delhi",
  "city": "New Delhi",
  "postalCode": "110041",
  "website": "www.shivatechfurniture.in",
  "siteUrl": "https://www.shivatechfurniture.in",
  "logo": "assets/images/logo/shiva-tech-furniture-logo.png"
};
