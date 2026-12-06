/** "My Quotation List" page (cart.html). */
(function () {
  "use strict";
  var AOF = window.AOF;
  var e = AOF.esc;
  var root = document.getElementById("quote-root");
  if (!root) return;

  function itemRow(i) {
    var url = "product-details.html?id=" + encodeURIComponent(i.id);
    return '<li class="qitem" data-id="' + e(i.id) + '">' +
      '<div class="qitem__product">' +
        '<a class="qitem__media' + (i.photo ? " qitem__media--photo" : "") + '" href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + e(i.image) + '" alt="" loading="lazy" width="92" height="92"></a>' +
        '<div class="qitem__info">' +
          '<span class="qitem__cat">' + e(i.categoryName || "") + "</span>" +
          '<a class="qitem__name" href="' + url + '">' + e(i.name) + "</a>" +
          '<span class="qitem__code">' + e(i.code) + "</span>" +
          (i.size ? '<div class="qitem__size">' + e(i.size) + "</div>" : "") +
        "</div>" +
      "</div>" +
      '<div class="qitem__qty"><span class="qitem__qty-label">Quantity</span>' +
        '<div class="qty qty--sm">' +
          '<button type="button" data-step="-1" aria-label="Decrease quantity of ' + e(i.code) + '"' + (i.qty <= 1 ? " disabled" : "") + ">" + AOF.icon("minus") + "</button>" +
          '<input type="number" inputmode="numeric" min="1" max="' + AOF.cart.MAX_QTY + '" step="1" value="' + i.qty + '" aria-label="Quantity of ' + e(i.code) + '">' +
          '<button type="button" data-step="1" aria-label="Increase quantity of ' + e(i.code) + '"' + (i.qty >= AOF.cart.MAX_QTY ? " disabled" : "") + ">" + AOF.icon("plus") + "</button>" +
        "</div>" +
      "</div>" +
      '<button type="button" class="qitem__remove" data-remove aria-label="Remove ' + e(i.code) + ' from quotation list">' + AOF.icon("trash") + "</button>" +
    "</li>";
  }

  function emptyView() {
    return '<div class="quote-empty">' +
      '<div class="quote-empty__icon">' + AOF.icon("clipboard") + "</div>" +
      "<h2>Your quotation list is empty</h2>" +
      "<p>Browse the catalogue and tap <strong>Add to Quote</strong> on the products you need. Your list is saved on this device, so you can come back to it anytime.</p>" +
      '<div class="quote-empty__actions"><a class="btn btn--primary" href="products.html">' + AOF.icon("grid") + "Explore Our Collection</a>" +
      '<a class="btn btn--outline" href="' + AOF.whatsapp.enquiryUrl() + '" target="_blank" rel="noopener">' + AOF.icon("whatsapp", "icon--fill") + "Chat on WhatsApp</a></div>" +
    "</div>";
  }

  function render() {
    var items = AOF.cart.items();
    if (!items.length) { root.innerHTML = emptyView(); return; }
    var units = items.reduce(function (s, i) { return s + i.qty; }, 0);
    root.innerHTML = '<div class="quote-layout">' +
      "<div>" +
        '<div class="qlist">' +
          '<div class="qlist__head" aria-hidden="true"><span>Product</span><span>Quantity</span><span></span></div>' +
          '<ul class="qlist__items" id="qlist-items">' + items.map(itemRow).join("") + "</ul>" +
          '<div class="qlist__foot">' +
            '<a class="link-arrow" href="products.html">' + AOF.icon("arrow-left") + "Continue browsing</a>" +
            '<button type="button" class="btn-text" data-clear-all>' + AOF.icon("trash") + "Clear list</button>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<aside class="quote-aside">' +
        '<div class="summary">' +
          "<h2>Quotation summary</h2>" +
          '<div class="summary__row"><span>Products</span><strong>' + items.length + "</strong></div>" +
          '<div class="summary__row"><span>Total units</span><strong>' + units + "</strong></div>" +
          '<p class="summary__note">' + AOF.icon("info") + "<span>Prices are not listed online. Our team will share a quotation with availability and delivery details on WhatsApp.</span></p>" +
          '<a class="btn btn--accent btn--block btn--lg" href="checkout.html">Proceed to Request Quote' + AOF.icon("arrow-right") + "</a>" +
          '<a class="btn btn--outline btn--block" href="products.html">Add more products</a>' +
        "</div>" +
        '<div class="help-card"><strong>Need help choosing?</strong>Share your floor plan or requirement and we will suggest suitable models.' +
          '<br><a href="' + AOF.whatsapp.enquiryUrl("Hello Asian Office Furniture, I need help choosing furniture for my workspace.") + '" target="_blank" rel="noopener">' + AOF.icon("whatsapp", "icon--fill") + "Talk to us on WhatsApp</a></div>" +
      "</aside>" +
    "</div>";
  }

  // Event delegation (root content is re-rendered on every change)
  root.addEventListener("click", function (ev) {
    var row = ev.target.closest(".qitem");
    if (ev.target.closest("[data-clear-all]")) {
      if (window.confirm("Remove all products from your quotation list?")) {
        AOF.cart.clear();
        AOF.toast("Your quotation list has been cleared.");
      }
      return;
    }
    if (!row) return;
    var id = row.getAttribute("data-id");
    var step = ev.target.closest("[data-step]");
    if (step) {
      var item = AOF.cart.get(id);
      if (item) AOF.cart.setQty(id, item.qty + Number(step.getAttribute("data-step")));
      focusAfter(id, '[data-step="' + step.getAttribute("data-step") + '"]');
      return;
    }
    if (ev.target.closest("[data-remove]")) {
      var it = AOF.cart.get(id);
      row.classList.add("is-removing");
      setTimeout(function () {
        AOF.cart.remove(id);
        if (it) AOF.toast(it.code + " removed from your list.");
        var first = root.querySelector(".qitem__remove, .quote-empty a");
        if (first) first.focus();
      }, 220);
    }
  });

  root.addEventListener("change", function (ev) {
    var input = ev.target.closest(".qitem input");
    if (!input) return;
    var id = input.closest(".qitem").getAttribute("data-id");
    var raw = input.value.trim();
    var q = AOF.cart.clampQty(raw);
    if (raw === "" || Number(raw) < 1 || !Number.isFinite(Number(raw))) AOF.toast("Quantity must be at least 1. To remove a product, use the delete button.", { type: "error" });
    else if (Number(raw) > AOF.cart.MAX_QTY) AOF.toast("Maximum quantity per product is " + AOF.cart.MAX_QTY + ". Mention larger needs in additional requirements.", { type: "error" });
    AOF.cart.setQty(id, q);
    focusAfter(id, "input");
  });
  root.addEventListener("keydown", function (ev) {
    if (ev.target.matches(".qitem input") && ["e", "E", "+", "-", ".", ","].indexOf(ev.key) !== -1) ev.preventDefault();
    if (ev.target.matches(".qitem input") && ev.key === "Enter") ev.target.blur();
  });

  function focusAfter(id, sel) {
    requestAnimationFrame(function () {
      var row = root.querySelector('.qitem[data-id="' + CSS.escape(id) + '"]');
      var el = row && row.querySelector(sel);
      if (el && !el.disabled) el.focus();
    });
  }

  window.addEventListener("quote:change", render);
  render();
  // Refresh stored names/images from the latest catalogue (drops products no longer listed).
  AOF.loadCatalogue().then(function (data) { AOF.cart.sync(data); }).catch(function () {});
})();
