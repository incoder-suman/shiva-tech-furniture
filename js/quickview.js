/**
 * Product quick view: a native <dialog> opened from any [data-quick-view] button.
 * Shows the key product details and lets the visitor add it to the quotation list
 * without leaving the page. Uses the same "Add to Quotation" handler as the rest of
 * the site (common.js), so the cart logic is unchanged.
 */
(function () {
  "use strict";
  var AOF = window.AOF;
  if (!AOF) return;
  var e = AOF.esc;
  var dlg = null, lastTrigger = null, currentId = null;

  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "qv";
    dlg.setAttribute("aria-labelledby", "qv-title");
    dlg.innerHTML = '<div class="qv__inner" id="qv-body"></div>';
    document.body.appendChild(dlg);

    // Click on the backdrop (outside the panel) closes the dialog.
    dlg.addEventListener("click", function (ev) {
      if (ev.target === dlg || ev.target.closest("[data-qv-close]")) close();
    });
    dlg.addEventListener("cancel", function (ev) { ev.preventDefault(); close(); });

    // Quantity stepper inside the dialog
    dlg.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-qv-step]");
      if (!b) return;
      var input = dlg.querySelector("#qv-qty");
      input.value = AOF.cart.clampQty(AOF.cart.clampQty(input.value) + Number(b.getAttribute("data-qv-step")));
      syncStepper();
    });
    dlg.addEventListener("change", function (ev) {
      if (ev.target.id === "qv-qty") { ev.target.value = AOF.cart.clampQty(ev.target.value); syncStepper(); }
    });
    dlg.addEventListener("keydown", function (ev) {
      if (ev.target.id === "qv-qty" && ["e", "E", "+", "-", ".", ","].indexOf(ev.key) !== -1) ev.preventDefault();
    });

    // Toasts sit behind a modal dialog, so confirm additions inside the dialog instead.
    window.addEventListener("quote:change", function () {
      if (!dlg.open || !currentId) return;
      var status = dlg.querySelector("#qv-status");
      var item = AOF.cart.get(currentId);
      if (status && item) {
        status.innerHTML = AOF.icon("check-circle") + "<span>In your quotation list – quantity " + item.qty + '. <a href="cart.html">View list</a></span>';
        status.classList.remove("is-flash"); void status.offsetWidth; status.classList.add("is-flash");
      }
    });
  }

  function syncStepper() {
    var input = dlg.querySelector("#qv-qty");
    var dec = dlg.querySelector('[data-qv-step="-1"]');
    if (input && dec) dec.disabled = AOF.cart.clampQty(input.value) <= 1;
  }

  function content(p) {
    var specs = (p.specifications || []).slice(0, 5).map(function (s) {
      return "<div><dt>" + e(s.label) + "</dt><dd>" + e(s.value) + "</dd></div>";
    }).join("");
    var inList = AOF.cart.get(p.id);
    var url = AOF.productUrl(p);
    return '<button type="button" class="qv__close" data-qv-close aria-label="Close quick view">' + AOF.icon("close") + "</button>" +
      '<div class="qv__media' + (p.photo ? " qv__media--photo" : "") + '"><img src="' + e(p.image) + '" alt="' + e(p.name + " " + p.code) + '" width="' + (p.imageWidth || 600) + '" height="' + (p.imageHeight || 600) + '"></div>' +
      '<div class="qv__info">' +
        '<a class="pd__cat" href="' + AOF.categoryUrl(p.category) + '">' + e(p.categoryName) + "</a>" +
        '<h2 class="qv__title" id="qv-title">' + e(p.name) + "</h2>" +
        '<p class="pd__code">Model code <strong>' + e(p.code) + "</strong></p>" +
        (p.description ? '<p class="qv__desc">' + e(p.description) + "</p>" : "") +
        (specs ? '<dl class="qv__specs">' + specs + "</dl>" : "") +
        '<div class="pd__buy">' +
          '<div class="qty">' +
            '<button type="button" data-qv-step="-1" aria-label="Decrease quantity" disabled>' + AOF.icon("minus") + "</button>" +
            '<input id="qv-qty" type="number" inputmode="numeric" min="1" max="' + AOF.cart.MAX_QTY + '" step="1" value="1" aria-label="Quantity">' +
            '<button type="button" data-qv-step="1" aria-label="Increase quantity">' + AOF.icon("plus") + "</button>" +
          "</div>" +
          '<button type="button" class="btn btn--primary btn--lg" data-add-quote="' + e(p.id) + '" data-qty-from="#qv-qty">' + AOF.icon("clipboard") + "<span>Add to Quotation</span></button>" +
        "</div>" +
        '<p class="qv__status" id="qv-status" aria-live="polite">' +
          (inList ? AOF.icon("check-circle") + "<span>Already in your list – quantity " + inList.qty + '. <a href="cart.html">View list</a></span>' : "") + "</p>" +
        '<a class="link-arrow" href="' + url + '">View full details' + AOF.icon("arrow-right") + "</a>" +
      "</div>";
  }

  function open(id, trigger) {
    AOF.loadCatalogue().then(function (data) {
      var p = data.byId.get(id);
      if (!p) { location.href = "product-details.html?id=" + encodeURIComponent(id); return; }
      if (!dlg) build();
      if (typeof dlg.showModal !== "function") { location.href = AOF.productUrl(p); return; }
      currentId = id;
      lastTrigger = trigger || null;
      dlg.querySelector("#qv-body").innerHTML = content(p);
      dlg.classList.remove("is-closing");
      dlg.showModal();
      document.documentElement.classList.add("qv-open");
      var add = dlg.querySelector("[data-add-quote]");
      if (add) add.focus();
    }).catch(function () {
      AOF.toast("Product details could not be loaded. Please try again.", { type: "error" });
    });
  }

  function close() {
    if (!dlg || !dlg.open || dlg.classList.contains("is-closing")) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dlg.classList.add("is-closing");
    setTimeout(function () {
      dlg.close();
      dlg.classList.remove("is-closing");
      document.documentElement.classList.remove("qv-open");
      currentId = null;
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    }, reduce ? 0 : 180);
  }

  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-quick-view]");
    if (!b) return;
    ev.preventDefault();
    open(b.getAttribute("data-quick-view"), b);
  });

  AOF.quickView = { open: open, close: close };
})();
