/**
 * Business details + WhatsApp Click-to-Chat helpers.
 * The customer always presses "Send" inside WhatsApp themselves;
 * nothing is sent automatically from this website.
 */
(function () {
  "use strict";
  var AOF = (window.AOF = window.AOF || {});

  // Business details come from js/site-config.js (loaded before this file).
  var C = window.AOF_CONFIG || {};
  AOF.business = {
    name: C.fullName || "Asian Office Furniture by Shiva Tech Furniture",
    whatsapp: C.whatsapp || "918318571467",   // international format for wa.me (no + or spaces)
    phoneDisplay: C.phoneDisplay || "+91 8318571467",
    phoneHref: C.phoneHref || "tel:+918318571467",
    email: C.email || "asian.officefurniture@gmail.com",
    address: (C.addressLines || []).join(" "),
    contactPerson: C.contactPerson || "",
    website: C.website || ""
  };
  var BRAND_LINE = "*ASIAN OFFICE FURNITURE by SHIVA TECH FURNITURE*";
  var GREETING = "Hello Asian Office Furniture (Shiva Tech Furniture), ";

  // Encoded-URL length thresholds. Very long wa.me links can be truncated by
  // some phones/browsers, so we progressively shorten the message.
  var LIMIT_FULL = 4000;
  var LIMIT_COMPACT = 7000;

  function pad(n) { return String(n).padStart(2, "0"); }

  function randomCode(len) {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var out = "";
    var bytes = new Uint8Array(len);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (var i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < len; j++) out += chars[bytes[j] % chars.length];
    return out;
  }

  /** e.g. AOF-Q-261206-7K3Q */
  function generateReference(date) {
    var d = date || new Date();
    return "AOF-Q-" + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + randomCode(4);
  }

  function clean(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim(); }
  function cleanMultiline(v) { return String(v == null ? "" : v).replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim(); }

  function header(ref) {
    return [BRAND_LINE, "*NEW QUOTATION REQUEST*", "", "Quotation Reference: *" + ref + "*", ""];
  }

  function customerLines(c) {
    var lines = ["*CUSTOMER DETAILS*", "", "Name: " + clean(c.name)];
    lines.push("Company: " + clean(c.company));
    lines.push("Mobile: " + clean(c.mobile));
    if (clean(c.email)) lines.push("Email: " + clean(c.email));
    if (clean(c.gst)) lines.push("GST Number: " + clean(c.gst).toUpperCase());
    lines.push("Delivery City: " + clean(c.city));
    if (clean(c.address)) lines.push("Delivery Address: " + clean(c.address));
    lines.push("");
    return lines;
  }

  function footer(c, totalUnits, count) {
    var lines = ["Total: " + count + " product" + (count === 1 ? "" : "s") + ", " + totalUnits + " unit" + (totalUnits === 1 ? "" : "s"), ""];
    if (cleanMultiline(c.requirements)) {
      lines.push("*ADDITIONAL REQUIREMENTS:*", cleanMultiline(c.requirements), "");
    }
    lines.push("Please share the quotation, availability and delivery details.");
    return lines;
  }

  function buildMessage(opts, mode) {
    var c = opts.customer, items = opts.items;
    var units = items.reduce(function (s, i) { return s + i.qty; }, 0);
    var lines = header(opts.reference).concat(customerLines(c), ["*PRODUCT REQUIREMENTS*", ""]);
    items.forEach(function (item, idx) {
      if (mode === "compact") {
        lines.push((idx + 1) + ". " + item.code + " – " + item.name + " × " + item.qty);
      } else {
        lines.push((idx + 1) + ". " + item.name);
        lines.push("   Model Code: " + item.code);
        if (item.categoryName) lines.push("   Series: " + item.categoryName);
        lines.push("   Quantity: " + item.qty);
        lines.push("");
      }
    });
    if (mode === "compact") lines.push("");
    return lines.concat(footer(c, units, items.length)).join("\n");
  }

  function chatUrl(text) {
    return "https://wa.me/" + AOF.business.whatsapp + "?text=" + encodeURIComponent(text);
  }

  /**
   * Builds the best WhatsApp hand-off for a quotation.
   * Returns { reference, message (always the full text), url, mode }
   *  - mode "full":     the complete message is in the link
   *  - mode "compact":  one line per product (long lists)
   *  - mode "clipboard": the list is too long for a link; the link carries a short
   *                      intro and the customer pastes the full copied message.
   */
  function prepareQuotation(customer, items, reference) {
    var ref = reference || generateReference();
    var full = buildMessage({ reference: ref, customer: customer, items: items }, "full");
    var url = chatUrl(full);
    if (url.length <= LIMIT_FULL) return { reference: ref, message: full, url: url, mode: "full" };

    var compact = buildMessage({ reference: ref, customer: customer, items: items }, "compact");
    url = chatUrl(compact);
    if (url.length <= LIMIT_COMPACT) return { reference: ref, message: compact, url: url, mode: "compact" };

    var intro = [
      BRAND_LINE, "*NEW QUOTATION REQUEST*", "",
      "Quotation Reference: *" + ref + "*",
      "Name: " + clean(customer.name) + " | Company: " + clean(customer.company),
      "Products: " + items.length + " | Delivery City: " + clean(customer.city), "",
      "My complete product list is pasted below:", ""
    ].join("\n");
    return { reference: ref, message: compact, url: chatUrl(intro), mode: "clipboard" };
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  AOF.whatsapp = {
    greeting: GREETING,
    brandLine: BRAND_LINE,
    generateReference: generateReference,
    buildMessage: buildMessage,
    prepareQuotation: prepareQuotation,
    chatUrl: chatUrl,
    copyText: copyText,
    enquiryUrl: function (text) {
      return chatUrl(text || GREETING + "I would like to enquire about your office furniture range.");
    }
  };
})();
