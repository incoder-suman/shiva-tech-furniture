/**
 * Checkout (quotation request) page.
 * Validates the form, builds the WhatsApp message and opens WhatsApp.
 * The quotation list is NOT cleared here – the customer can clear it after sending.
 */
(function () {
  "use strict";
  var AOF = window.AOF;
  var e = AOF.esc;
  var form = document.getElementById("checkout-form");
  var summary = document.getElementById("checkout-summary");
  var layout = document.getElementById("checkout-layout");
  var emptyRoot = document.getElementById("checkout-empty");
  var errorBox = document.getElementById("form-errors");
  if (!form) return;

  var LAST_KEY = "aof_last_request";
  var DRAFT_KEY = "aof_checkout_draft";
  var FIELDS = ["name", "mobile", "company", "city", "email", "gst", "address", "requirements"];

  /* ---------- Validation ---------- */
  function normaliseMobile(v) {
    var d = String(v || "").replace(/[\s\-().]/g, "");
    d = d.replace(/^\+?91(?=\d{10}$)/, "").replace(/^0(?=\d{10}$)/, "");
    return d;
  }
  var rules = {
    name: function (v) {
      if (!v) return "Please enter your full name.";
      if (v.length < 2) return "Name looks too short.";
      if (!/^[\p{L} .'-]+$/u.test(v)) return "Please use letters only in the name.";
    },
    mobile: function (v) {
      if (!v) return "Please enter your mobile number.";
      if (!/^[6-9]\d{9}$/.test(normaliseMobile(v))) return "Enter a valid 10-digit Indian mobile number (e.g. 98765 43210).";
    },
    company: function (v) { if (!v) return "Please enter your company or organisation name."; },
    city: function (v) { if (!v) return "Please enter the delivery city."; },
    email: function (v) {
      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Please enter a valid email address, or leave it blank.";
    },
    gst: function (v) {
      if (v && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v.toUpperCase().replace(/\s/g, ""))) return "GST number should be 15 characters (e.g. 07ABCDE1234F1Z5), or leave it blank.";
    }
  };

  function field(name) { return form.elements[name]; }
  function value(name) { var el = field(name); return el ? el.value.trim() : ""; }

  function setError(name, msg) {
    var el = field(name);
    if (!el) return;
    var wrap = el.closest(".field");
    var err = wrap.querySelector(".field__error");
    wrap.classList.toggle("has-error", !!msg);
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    if (err) err.textContent = msg || "";
  }

  function validateField(name) {
    var msg = rules[name] ? rules[name](value(name)) : "";
    setError(name, msg);
    return msg;
  }

  /* ---------- Order summary ---------- */
  function renderSummary() {
    var items = AOF.cart.items();
    if (!items.length) {
      layout.hidden = true;
      emptyRoot.hidden = false;
      return false;
    }
    layout.hidden = false;
    emptyRoot.hidden = true;
    var units = items.reduce(function (s, i) { return s + i.qty; }, 0);
    summary.innerHTML = "<h2>Your quotation list</h2>" +
      '<ul class="mini-list">' + items.map(function (i) {
        return '<li class="mini-item"><span class="mini-item__media"><img src="' + e(i.image) + '" alt="" loading="lazy" width="56" height="56"></span>' +
          '<span><span class="mini-item__name">' + e(i.name) + '</span><span class="mini-item__code">' + e(i.code) + "</span></span>" +
          '<span class="mini-item__qty" aria-label="Quantity ' + i.qty + '">× ' + i.qty + "</span></li>";
      }).join("") + "</ul>" +
      '<div class="summary__row"><span>Products</span><strong>' + items.length + "</strong></div>" +
      '<div class="summary__row"><span>Total units</span><strong>' + units + "</strong></div>" +
      '<p class="summary__note">' + AOF.icon("info") + "<span>No payment is taken on this website. Pricing, availability and delivery details will be shared by our team.</span></p>" +
      '<a class="edit-link" href="cart.html">' + AOF.icon("edit", "icon--sm") + "Edit quotation list</a>";
    return true;
  }

  /* ---------- Draft (session only, so details survive a back/forward) ---------- */
  function saveDraft() {
    try {
      var d = {};
      FIELDS.forEach(function (f) { d[f] = field(f) ? field(f).value : ""; });
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    } catch (err) { /* storage unavailable */ }
  }
  function loadDraft() {
    try {
      var d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
      if (d) FIELDS.forEach(function (f) { if (field(f) && d[f]) field(f).value = d[f]; });
    } catch (err) { /* ignore */ }
  }

  /* ---------- Submit ---------- */
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var items = AOF.cart.items();
    if (!items.length) { renderSummary(); return; }
    if (items.some(function (i) { return !Number.isInteger(i.qty) || i.qty < 1; })) {
      showErrors(["One or more quantities are invalid. Please review your quotation list."]);
      return;
    }

    var failed = Object.keys(rules).map(function (n) { return [n, validateField(n)]; }).filter(function (r) { return r[1]; });
    if (failed.length) {
      showErrors(failed.map(function (r) { return r[1]; }));
      field(failed[0][0]).focus();
      return;
    }
    hideErrors();

    var mobile = normaliseMobile(value("mobile"));
    var customer = {
      name: value("name"), company: value("company"), city: value("city"),
      mobile: "+91 " + mobile.slice(0, 5) + " " + mobile.slice(5),
      email: value("email"), gst: value("gst").toUpperCase().replace(/\s/g, ""),
      address: value("address"), requirements: value("requirements")
    };
    var q = AOF.whatsapp.prepareQuotation(customer, items);

    try {
      localStorage.setItem(LAST_KEY, JSON.stringify({
        reference: q.reference, message: q.message, url: q.url, mode: q.mode,
        products: items.length, units: items.reduce(function (s, i) { return s + i.qty; }, 0), createdAt: Date.now()
      }));
    } catch (err) { /* the thank-you page falls back to the reference in the URL */ }

    if (q.mode === "clipboard") AOF.whatsapp.copyText(q.message);

    // Must run synchronously inside the submit gesture so the browser allows the new tab.
    // ("noopener" would make window.open always return null, so we detach the opener manually.)
    var win = null;
    try { win = window.open(q.url, "_blank"); if (win) win.opener = null; } catch (err) { win = null; }
    var opened = !!win;
    location.href = "thank-you.html?ref=" + encodeURIComponent(q.reference) + (opened ? "" : "&blocked=1");
  });

  function showErrors(list) {
    errorBox.hidden = false;
    errorBox.innerHTML = '<div class="notice notice--warn" role="alert">' + AOF.icon("alert") +
      "<div><strong>Please check the following:</strong><ul>" + list.map(function (m) { return "<li>" + e(m) + "</li>"; }).join("") + "</ul></div></div>";
  }
  function hideErrors() { errorBox.hidden = true; errorBox.innerHTML = ""; }

  /* ---------- Live validation ---------- */
  Object.keys(rules).forEach(function (n) {
    var el = field(n);
    if (!el) return;
    el.addEventListener("blur", function () { if (el.value.trim() || el.closest(".field").classList.contains("has-error")) validateField(n); });
    el.addEventListener("input", function () { if (el.closest(".field").classList.contains("has-error")) validateField(n); });
  });
  form.addEventListener("input", saveDraft);
  var gst = field("gst");
  if (gst) gst.addEventListener("input", function () { var p = gst.selectionStart; gst.value = gst.value.toUpperCase(); gst.setSelectionRange(p, p); });

  window.addEventListener("quote:change", renderSummary);
  loadDraft();
  renderSummary();
})();
