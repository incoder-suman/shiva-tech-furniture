/**
 * Motion layer: staggered scroll reveals, card entrances, counters, light parallax,
 * scroll progress, image fade-in and small feedback animations.
 *
 * Rules: transform / opacity only, one IntersectionObserver, one rAF-throttled
 * scroll handler, nothing runs when the visitor prefers reduced motion.
 * Loaded after the page scripts, so it only decorates content they render.
 */
(function () {
  "use strict";
  var AOF = window.AOF || {};
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) root.classList.add("motion");

  /* ---------- Stagger indexes for static reveal groups ---------- */
  function indexGroup(parent, selector, cap) {
    var i = 0;
    Array.prototype.forEach.call(parent.children, function (el) {
      if (selector && !el.matches(selector)) return;
      el.style.setProperty("--i", Math.min(i++, cap || 6));
    });
  }

  function tagStatic() {
    // Section headings: eyebrow, title, paragraph and button arrive one after another.
    document.querySelectorAll(".section-head").forEach(function (head) {
      var text = head.querySelector(".section-head__text");
      var parts = text ? Array.prototype.slice.call(text.children) : [];
      Array.prototype.forEach.call(head.children, function (c) { if (c !== text) parts.push(c); });
      parts.forEach(function (el, i) { el.classList.add("reveal", "reveal--soft"); el.style.setProperty("--i", i); });
    });
    // Existing reveal groups get a stagger index among their siblings.
    [".feature-grid", ".industry-grid", ".process", ".why__list", ".contact-cards", ".hero__facts"].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (g) { indexGroup(g, ".reveal", 6); });
    });
    document.querySelectorAll(".contact-cards > *, .footer__grid > *").forEach(function (el) {
      el.classList.add("reveal", "reveal--soft");
      el.style.setProperty("--i", Array.prototype.indexOf.call(el.parentNode.children, el));
    });
    document.querySelectorAll(".media-stack, .split > .reveal img").forEach(function (el) { el.classList.add("reveal--media"); });
  }

  /* ---------- Dynamic grids (catalogue, home, related, quotation list) ---------- */
  function watchGrid(grid, store) {
    store = store || { seen: new Set() };
    function decorate() {
      var fresh = 0, now = new Set();
      Array.prototype.forEach.call(grid.children, function (el) {
        if (el.classList.contains("skeleton-card") || el.classList.contains("reveal")) return;
        var id = el.getAttribute("data-product-id") || el.getAttribute("href") || el.getAttribute("data-id");
        if (id) now.add(id);
        if (id && store.seen.has(id)) { el.classList.add("reveal", "is-visible", "no-anim"); return; } // already on screen before (e.g. "Load more")
        el.classList.add("reveal", "reveal--card");
        el.style.setProperty("--i", Math.min(fresh++, 8));
      });
      store.seen = now;
      markImages(grid);
      if (AOF.observeReveal) AOF.observeReveal(grid);
    }
    new MutationObserver(decorate).observe(grid, { childList: true });
    decorate();
  }

  /* ---------- Image fade-in once decoded ---------- */
  function markImages(scope) {
    (scope || document).querySelectorAll(".product-card__media img, .cat-card__media img, .qitem__media img, .swatch__chip img").forEach(function (img) {
      if (img.complete) img.classList.add("is-loaded");
    });
  }
  document.addEventListener("load", function (ev) { if (ev.target.tagName === "IMG") ev.target.classList.add("is-loaded"); }, true);
  document.addEventListener("error", function (ev) { if (ev.target.tagName === "IMG") ev.target.classList.add("is-loaded"); }, true);

  /* ---------- Counters ---------- */
  function counters() {
    var els = document.querySelectorAll("[data-countup]");
    if (!els.length || reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, end = Number(el.getAttribute("data-countup")), start = null, dur = 1400;
        el.textContent = "0"; // the real number stays in the HTML until the counter is actually on screen
        setTimeout(function () {
          requestAnimationFrame(function tick(t) {
            if (start === null) start = t;
            var k = Math.min((t - start) / dur, 1);
            el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
            if (k < 1) requestAnimationFrame(tick);
          });
        }, el.closest(".hero") ? 650 : 0);
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Scroll: parallax + progress bar (one rAF per frame) ---------- */
  function scrollEffects() {
    var header = document.querySelector(".site-header");
    var bar = null;
    if (header) {
      bar = document.createElement("span");
      bar.className = "scroll-progress";
      bar.setAttribute("aria-hidden", "true");
      header.appendChild(bar);
    }
    var allowParallax = !reduce && window.matchMedia("(min-width: 1025px) and (pointer: fine)").matches;
    var items = allowParallax ? Array.prototype.slice.call(document.querySelectorAll("[data-parallax]")) : [];
    var inView = new Set();
    if (items.length && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) inView.add(en.target); else inView.delete(en.target); });
        request();
      }, { rootMargin: "10% 0px" });
      items.forEach(function (el) { io.observe(el); });
    }
    var ticking = false;
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    function update() {
      ticking = false;
      var vh = window.innerHeight;
      if (bar) {
        var max = document.documentElement.scrollHeight - vh;
        bar.style.transform = "scaleX(" + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ")";
      }
      inView.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var offset = (r.top + r.height / 2 - vh / 2) * Number(el.getAttribute("data-parallax"));
        offset = Math.max(-40, Math.min(40, offset)); // keep it subtle
        el.style.translate = "0 " + offset.toFixed(1) + "px";
      });
    }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
    update();
  }

  /* ---------- Small feedback animations ---------- */
  function feedback() {
    var lastAdd = null;
    document.addEventListener("click", function (ev) {
      var add = ev.target.closest("[data-add-quote]");
      if (add) lastAdd = add;
      var thumb = ev.target.closest(".pd__thumb");
      if (thumb && !reduce) {
        var img = document.getElementById("pd-image");
        if (img && img.animate) img.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" });
      }
    }, true);
    window.addEventListener("quote:change", function () {
      if (!lastAdd || !document.contains(lastAdd)) return;
      var b = lastAdd; lastAdd = null;
      b.classList.remove("is-pulse"); void b.offsetWidth; b.classList.add("is-pulse");
    });
    // Catalogue: soft fade while results change
    var grid = document.getElementById("product-grid");
    if (grid) {
      new MutationObserver(function () {
        grid.classList.remove("is-refreshing"); void grid.offsetWidth; grid.classList.add("is-refreshing");
      }).observe(grid, { childList: true });
    }
  }

  function init() {
    tagStatic();
    ["featured-products", "home-categories", "product-grid", "related-grid"].forEach(function (id) {
      var g = document.getElementById(id);
      if (g) watchGrid(g);
    });
    // The quotation list is re-rendered as a whole; watch its container for a new list.
    var quoteRoot = document.getElementById("quote-root");
    if (quoteRoot) {
      var quoteStore = { seen: new Set() }; // shared, so a re-render only animates newly added rows
      var hook = function () {
        var list = document.getElementById("qlist-items");
        if (list && !list._watched) { list._watched = true; watchGrid(list, quoteStore); }
      };
      new MutationObserver(hook).observe(quoteRoot, { childList: true });
      hook();
    }
    markImages();
    counters();
    scrollEffects();
    feedback();
    if (AOF.observeReveal) AOF.observeReveal();
    // Safety net: never leave an image hidden.
    setTimeout(function () { document.querySelectorAll("img:not(.is-loaded)").forEach(function (i) { i.classList.add("is-loaded"); }); }, 4000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
