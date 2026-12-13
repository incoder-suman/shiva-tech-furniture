/**
 * Shared UI behaviour for every page: header, mega menu, mobile drawer,
 * quotation badge, toasts, product cards, "Add to Quotation" buttons and reveal animations.
 */
(function () {
  "use strict";
  var AOF = (window.AOF = window.AOF || {});
  document.documentElement.classList.remove("no-js");

  /* ---------- Helpers ---------- */
  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  AOF.esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  AOF.icon = function (name, cls) {
    return '<svg class="icon' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  };
  AOF.qs = function (name) { return new URLSearchParams(location.search).get(name); };
  AOF.productUrl = function (p) { return "product-details.html?id=" + encodeURIComponent(p.id); };
  AOF.categoryUrl = function (slug) { return "products.html?category=" + encodeURIComponent(slug); };

  /* ---------- Toasts ---------- */
  var region;
  AOF.toast = function (message, opts) {
    opts = opts || {};
    if (!region) {
      region = document.createElement("div");
      region.className = "toast-region";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }
    var t = document.createElement("div");
    t.className = "toast" + (opts.type === "error" ? " toast--error" : "");
    t.innerHTML = AOF.icon(opts.type === "error" ? "alert" : "check-circle") +
      "<span>" + AOF.esc(message) + "</span>" +
      (opts.link ? '<a href="' + AOF.esc(opts.link.href) + '">' + AOF.esc(opts.link.text) + "</a>" : "");
    region.appendChild(t);
    while (region.children.length > 3) region.removeChild(region.firstChild);
    setTimeout(function () {
      t.classList.add("is-leaving");
      setTimeout(function () { t.remove(); }, 320);
    }, opts.duration || 3600);
  };

  /* ---------- Quotation badge ---------- */
  function updateBadges(animate) {
    var n = AOF.cart.count();
    document.querySelectorAll("[data-quote-count]").forEach(function (el) {
      el.textContent = n > 99 ? "99+" : String(n);
      el.setAttribute("data-count", String(n));
      if (animate) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
    });
    document.querySelectorAll("[data-quote-label]").forEach(function (el) {
      el.setAttribute("aria-label", "My quotation list, " + n + " product" + (n === 1 ? "" : "s"));
    });
  }

  /* ---------- Product card ---------- */
  AOF.productCard = function (p, opts) {
    opts = opts || {};
    var inList = AOF.cart.has(p.id);
    var e = AOF.esc;
    var lazy = opts.eager ? 'fetchpriority="high"' : 'loading="lazy"';
    return '<article class="product-card' + (inList ? " is-in-list" : "") + '" data-product-id="' + e(p.id) + '">' +
      '<a class="product-card__media' + (p.photo ? " product-card__media--photo" : "") + '" href="' + AOF.productUrl(p) + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + e(p.image) + '" alt="' + e(p.name + " " + p.code) + '" width="' + (p.imageWidth || 600) + '" height="' + (p.imageHeight || 600) + '" ' + lazy + ' decoding="async">' +
      "</a>" +
      (opts.badge ? '<span class="product-card__badge">' + e(opts.badge) + "</span>" : "") +
      '<button type="button" class="product-card__quick" data-quick-view="' + e(p.id) + '" aria-label="Quick view of ' + e(p.name + " " + p.code) + '">' + AOF.icon("eye") + "<span>Quick view</span></button>" +
      '<span class="product-card__in-list">' + AOF.icon("check", "icon--sm") + "In list</span>" +
      '<div class="product-card__body">' +
        '<span class="product-card__cat">' + e(shortSeries(p.categoryName)) + "</span>" +
        '<h3 class="product-card__title"><a href="' + AOF.productUrl(p) + '">' + e(p.name) + "</a></h3>" +
        '<p class="product-card__code">' + e(p.code) + "</p>" +
      "</div>" +
      '<div class="product-card__actions">' +
        '<a class="btn btn--outline btn--sm btn--view" href="' + AOF.productUrl(p) + '">' + AOF.icon("eye") + "View Details</a>" +
        addButton(p, inList) +
      "</div>" +
    "</article>";
  };

  function shortSeries(name) { return String(name || "").replace(/\s+Series$/i, ""); }

  function addButton(p, inList) {
    return '<button type="button" class="btn btn--primary btn--sm' + (inList ? " is-added" : "") + '" data-add-quote="' + AOF.esc(p.id) + '"' +
      ' aria-label="' + (inList ? "Added – add one more " : "Add ") + AOF.esc(p.code) + ' to quotation list">' +
      AOF.icon(inList ? "check" : "plus") + "<span>" + (inList ? "Added" : "Add to Quote") + "</span></button>";
  }

  function refreshCards() {
    document.querySelectorAll("[data-product-id]").forEach(function (card) {
      var id = card.getAttribute("data-product-id");
      var inList = AOF.cart.has(id);
      card.classList.toggle("is-in-list", inList);
      var btn = card.querySelector("[data-add-quote]");
      if (btn && btn.classList.contains("is-added") !== inList) {
        btn.classList.toggle("is-added", inList);
        btn.innerHTML = AOF.icon(inList ? "check" : "plus") + "<span>" + (inList ? "Added" : "Add to Quote") + "</span>";
      }
    });
  }

  AOF.skeletonCards = function (n) {
    var out = "";
    for (var i = 0; i < n; i++) {
      out += '<div class="skeleton-card" aria-hidden="true"><div class="skeleton-card__media shimmer"></div>' +
        '<div class="skeleton-card__line shimmer"></div><div class="skeleton-card__line shimmer"></div></div>';
    }
    return out;
  };

  /** Global "Add to Quotation" handler for any [data-add-quote] button. */
  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-add-quote]");
    if (!btn) return;
    ev.preventDefault();
    var id = btn.getAttribute("data-add-quote");
    var qtyInput = btn.hasAttribute("data-qty-from") ? document.querySelector(btn.getAttribute("data-qty-from")) : null;
    var qty = qtyInput ? AOF.cart.clampQty(qtyInput.value) : 1;
    AOF.loadCatalogue().then(function (data) {
      var p = data.byId.get(id);
      if (!p) { AOF.toast("Sorry, this product could not be found.", { type: "error" }); return; }
      var wasInList = AOF.cart.has(id);
      var total = AOF.cart.add(p, qty);
      AOF.toast(wasInList ? p.code + " quantity updated to " + total + "." : p.code + " added to your quotation list.",
        { link: { href: "cart.html", text: "View list" } });
    }).catch(function () {
      AOF.toast("Catalogue could not be loaded. Please refresh and try again.", { type: "error" });
    });
  });

  window.addEventListener("quote:change", function () { updateBadges(true); refreshCards(); });

  /* ---------- Header / navigation ---------- */
  function initHeader() {
    var header = document.querySelector(".site-header");
    if (header) {
      var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    // Mega menu: keyboard / touch toggle; hover handled by CSS.
    document.querySelectorAll(".nav__item--dropdown").forEach(function (item) {
      var trigger = item.querySelector("[data-mega-toggle]");
      if (!trigger) return;
      trigger.addEventListener("click", function (ev) {
        if (window.matchMedia("(hover: hover)").matches && ev.detail > 0) return; // real mouse click follows the link
        ev.preventDefault();
        var open = item.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", String(open));
      });
      item.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") { item.classList.remove("is-open"); trigger.setAttribute("aria-expanded", "false"); trigger.focus(); }
      });
      document.addEventListener("click", function (ev) {
        if (!item.contains(ev.target)) { item.classList.remove("is-open"); trigger.setAttribute("aria-expanded", "false"); }
      });
    });

    // Mobile drawer
    var drawer = document.getElementById("mobile-drawer");
    var backdrop = document.querySelector(".drawer-backdrop");
    var toggle = document.querySelector(".menu-toggle");
    if (!drawer || !toggle) return;
    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      drawer.classList.add("is-open");
      drawer.removeAttribute("inert");
      drawer.setAttribute("aria-hidden", "false");
      if (backdrop) backdrop.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("no-scroll");
      var first = drawer.querySelector(".drawer__close");
      if (first) first.focus();
    }
    function close() {
      drawer.classList.remove("is-open");
      drawer.setAttribute("inert", "");
      drawer.setAttribute("aria-hidden", "true");
      if (backdrop) backdrop.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
      if (lastFocus) lastFocus.focus();
    }
    toggle.addEventListener("click", open);
    drawer.querySelectorAll("[data-drawer-close]").forEach(function (b) { b.addEventListener("click", close); });
    if (backdrop) backdrop.addEventListener("click", close);
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && drawer.classList.contains("is-open")) close(); });
    window.matchMedia("(min-width: 1025px)").addEventListener("change", function (m) { if (m.matches && drawer.classList.contains("is-open")) close(); });
  }

  /* ---------- Reveal on scroll ---------- */
  AOF.observeReveal = function (root) {
    var els = (root || document).querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("is-visible"); }); return; }
    var io = AOF._io || (AOF._io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }));
    els.forEach(function (el) { io.observe(el); });
  };

  /* ---------- Misc ---------- */
  function initMisc() {
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
    // Mark current nav item
    var page = location.pathname.split("/").pop() || "index.html";
    if (page === "product-details.html") page = "products.html";
    document.querySelectorAll(".nav__link[href], .drawer__nav a[href]").forEach(function (a) {
      if (a.getAttribute("href").split("?")[0] === page && a.getAttribute("href").indexOf("?") === -1) a.setAttribute("aria-current", "page");
    });
  }

  function init() {
    initHeader();
    initMisc();
    updateBadges(false);
    AOF.observeReveal();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
