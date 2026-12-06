/** Product details page: product-details.html?id=<product id> */
(function () {
  "use strict";
  var AOF = window.AOF;
  var e = AOF.esc;
  var root = document.getElementById("pd-root");
  var crumbs = document.getElementById("pd-crumb-current");
  var crumbCat = document.getElementById("pd-crumb-category");
  var relatedSection = document.getElementById("related");
  var relatedGrid = document.getElementById("related-grid");
  if (!root) return;

  var id = (AOF.qs("id") || "").trim().toLowerCase();

  function notFound() {
    document.title = "Product not found | Shiva Tech Furniture";
    root.innerHTML = '<div class="empty-state">' + AOF.icon("search") +
      "<h1 class=\"h3\">We couldn't find that product</h1>" +
      "<p>The link may be incomplete or the model may have been renamed. Browse the catalogue or search by model code.</p>" +
      '<div class="empty-state__actions"><a class="btn btn--primary" href="products.html">Browse all products</a>' +
      '<a class="btn btn--outline" href="' + AOF.whatsapp.enquiryUrl() + '" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div>';
    if (crumbs) crumbs.textContent = "Not found";
    if (relatedSection) relatedSection.hidden = true;
  }

  function setMeta(p) {
    var title = p.name + " " + p.code + " | " + p.categoryName + " | Shiva Tech Furniture";
    document.title = title;
    var desc = p.name + " (model " + p.code + ") from the " + p.categoryName + " range of Asian Office Furniture by Shiva Tech Furniture, New Delhi." +
      (p.dimensions ? " Size: " + p.dimensions + "." : "") + " Add it to your quotation list and request a quote on WhatsApp.";
    setTag('meta[name="description"]', "content", desc);
    setTag('meta[property="og:title"]', "content", title);
    setTag('meta[property="og:description"]', "content", desc);
    var abs = new URL(p.image, location.href).href;
    setTag('meta[property="og:image"]', "content", abs);
    // Product structured data: only facts confirmed by the catalogue (no price / offers / ratings).
    var ld = {
      "@context": "https://schema.org", "@type": "Product",
      name: p.name + " " + p.code, sku: p.code, mpn: p.code, category: p.categoryName,
      image: [abs], description: p.description,
      brand: { "@type": "Brand", name: "Shiva Tech Furniture" }
    };
    if (p.dimensions) ld.size = p.dimensions;
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  }
  function setTag(sel, attr, val) { var el = document.querySelector(sel); if (el) el.setAttribute(attr, val); }

  function gallery(p) {
    var imgs = [p.image].concat(p.gallery || []);
    var thumbs = imgs.length > 1 ? '<div class="pd__thumbs" role="list">' + imgs.map(function (src, i) {
      return '<button type="button" class="pd__thumb" role="listitem" data-src="' + e(src) + '" aria-current="' + (i === 0) + '" aria-label="Show image ' + (i + 1) + " of " + imgs.length + '">' +
        '<img src="' + e(src) + '" alt="" loading="lazy"></button>';
    }).join("") + "</div>" : "";
    return '<div class="pd__gallery">' +
      '<div class="pd__stage' + (p.photo ? " pd__stage--photo" : "") + '" id="pd-stage">' +
        '<img id="pd-image" src="' + e(p.image) + '" alt="' + e(p.name + " " + p.code + " – " + p.categoryName) + '" width="' + (p.imageWidth || 800) + '" height="' + (p.imageHeight || 800) + '" fetchpriority="high">' +
        '<span class="pd__stage-hint">' + AOF.icon("zoom") + "Click to zoom</span>" +
      "</div>" + thumbs + "</div>";
  }

  function render(p, data) {
    var cat = data.categoryBySlug.get(p.category);
    var inList = AOF.cart.get(p.id);
    var specs = (p.specifications || []).map(function (s) {
      return "<tr><th scope=\"row\">" + e(s.label) + "</th><td>" + e(s.value) + "</td></tr>";
    }).join("");
    var sizes = (p.sizes || []).length > 1 ? '<div class="pd__panel"><h2 class="pd__panel-title">Available sizes</h2><ul class="size-list">' +
      p.sizes.map(function (s) { return "<li>" + AOF.icon("ruler") + e(s) + "</li>"; }).join("") + "</ul>" +
      '<p class="field__hint" style="margin-top:10px">Mention your preferred size in “Additional requirements” at checkout.</p></div>' : "";
    var finishes = data.finishes ? swatchPreview(p, data.finishes) : "";

    root.innerHTML =
      '<div class="pd">' + gallery(p) +
      '<div class="pd__info">' +
        '<a class="pd__cat" href="' + AOF.categoryUrl(p.category) + '">' + e(p.categoryName) + "</a>" +
        '<h1 class="pd__title">' + e(p.name) + "</h1>" +
        '<p class="pd__code">Model code <strong>' + e(p.code) + "</strong></p>" +
        '<p class="pd__desc">' + e(p.description) + "</p>" +
        (p.note ? '<div class="notice pd__note">' + AOF.icon("info") + "<span>" + e(p.note) + "</span></div>" : "") +
        '<div class="pd__panel"><h2 class="pd__panel-title">Specifications</h2><table class="spec-table"><tbody>' + specs +
          (p.dimensions ? "" : '<tr><th scope="row">Dimensions</th><td>Shared with your quotation</td></tr>') +
          '<tr><th scope="row">Availability</th><td>' + (p.available ? "Available on request" : "Currently unavailable") + "</td></tr>" +
        "</tbody></table></div>" +
        sizes +
        '<div class="pd__buy">' +
          '<div class="qty" data-qty>' +
            '<button type="button" data-step="-1" aria-label="Decrease quantity">' + AOF.icon("minus") + "</button>" +
            '<input id="pd-qty" type="number" inputmode="numeric" min="1" max="' + AOF.cart.MAX_QTY + '" step="1" value="1" aria-label="Quantity">' +
            '<button type="button" data-step="1" aria-label="Increase quantity">' + AOF.icon("plus") + "</button>" +
          "</div>" +
          '<button type="button" class="btn btn--primary btn--lg" id="pd-add" data-add-quote="' + e(p.id) + '" data-qty-from="#pd-qty">' + AOF.icon("clipboard") + "<span>Add to Quotation</span></button>" +
        "</div>" +
        '<p class="field__hint" id="pd-in-list" aria-live="polite">' + inListText(inList) + "</p>" +
        '<div class="pd__secondary">' +
          '<a class="btn btn--outline" href="cart.html">' + AOF.icon("clipboard") + "View Quotation List</a>" +
          '<a class="btn btn--wa" target="_blank" rel="noopener" href="' + AOF.whatsapp.enquiryUrl(AOF.whatsapp.greeting + "I would like details for " + p.name + " – Model " + p.code + ".") + '">' + AOF.icon("whatsapp", "icon--fill") + "Ask on WhatsApp</a>" +
        "</div>" +
        finishes +
        '<ul class="pd__assure">' +
          "<li>" + AOF.icon("check-circle") + "No prices online – our team shares a tailored quotation for your quantity.</li>" +
          "<li>" + AOF.icon("check-circle") + "Laminate, fabric and powder-coat finishes can be discussed with the quotation.</li>" +
          "<li>" + AOF.icon("check-circle") + "Bulk and project requirements for offices and institutions are welcome.</li>" +
        "</ul>" +
      "</div></div>";

    if (crumbs) crumbs.textContent = p.code;
    if (crumbCat && cat) { crumbCat.textContent = cat.name; crumbCat.href = AOF.categoryUrl(cat.slug); }

    bindGallery();
    bindQty();
    renderRelated(p, data);
  }

  function inListText(item) {
    return item ? AOF.icon("check", "icon--sm") + " Already in your quotation list (quantity " + item.qty + "). Adding again increases the quantity." : "";
  }

  function swatchPreview(p, f) {
    var group = /sofa|chair|seating|visitor|cafeteria|auditorium|institutional|waiting|mesh|ceo|executive|manager/.test(p.category) ? f.fabrics : f.laminates;
    if (/storage|compactor|hostel|metal/.test(p.category)) group = f.powderCoats;
    var label = group === f.fabrics ? "Fabric colours" : group === f.powderCoats ? "Powder-coat shades" : "Laminate shades";
    return '<div class="pd__panel"><h2 class="pd__panel-title">' + label + " from our catalogue</h2>" +
      '<div class="finish-mini">' + group.slice(0, 12).map(function (s) {
        return '<span title="' + e(s.name) + '" style="background-image:url(\'' + e(s.image) + '\')"></span>';
      }).join("") + "</div>" +
      '<a class="link-arrow" href="index.html#finishes">See all finishes' + AOF.icon("arrow-right") + "</a></div>";
  }

  function bindGallery() {
    var stage = document.getElementById("pd-stage");
    var img = document.getElementById("pd-image");
    stage.addEventListener("click", function (ev) {
      var r = stage.getBoundingClientRect();
      stage.style.setProperty("--zx", ((ev.clientX - r.left) / r.width * 100) + "%");
      stage.style.setProperty("--zy", ((ev.clientY - r.top) / r.height * 100) + "%");
      stage.classList.toggle("is-zoomed");
    });
    stage.addEventListener("mousemove", function (ev) {
      if (!stage.classList.contains("is-zoomed")) return;
      var r = stage.getBoundingClientRect();
      stage.style.setProperty("--zx", ((ev.clientX - r.left) / r.width * 100) + "%");
      stage.style.setProperty("--zy", ((ev.clientY - r.top) / r.height * 100) + "%");
    });
    stage.addEventListener("mouseleave", function () { stage.classList.remove("is-zoomed"); });
    document.querySelectorAll(".pd__thumb").forEach(function (t) {
      t.addEventListener("click", function () {
        img.src = t.getAttribute("data-src");
        stage.classList.remove("is-zoomed");
        document.querySelectorAll(".pd__thumb").forEach(function (x) { x.setAttribute("aria-current", String(x === t)); });
      });
    });
  }

  function bindQty() {
    var input = document.getElementById("pd-qty");
    var wrap = input.closest("[data-qty]");
    var dec = wrap.querySelector('[data-step="-1"]');
    function sync() { dec.disabled = AOF.cart.clampQty(input.value) <= 1; }
    wrap.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-step]");
      if (!b) return;
      input.value = AOF.cart.clampQty(AOF.cart.clampQty(input.value) + Number(b.getAttribute("data-step")));
      sync();
    });
    input.addEventListener("change", function () { input.value = AOF.cart.clampQty(input.value); sync(); });
    input.addEventListener("keydown", function (ev) { if (["e", "E", "+", "-", ".", ","].indexOf(ev.key) !== -1) ev.preventDefault(); });
    sync();
    window.addEventListener("quote:change", function () {
      var el = document.getElementById("pd-in-list");
      if (el) el.innerHTML = inListText(AOF.cart.get(id));
    });
  }

  function renderRelated(p, data) {
    if (!relatedGrid) return;
    var same = data.products.filter(function (x) { return x.category === p.category && x.id !== p.id; });
    // Nearest neighbours in catalogue order first
    same.sort(function (a, b) { return Math.abs(a.catalogueOrder - p.catalogueOrder) - Math.abs(b.catalogueOrder - p.catalogueOrder); });
    var list = same.slice(0, 4);
    if (!list.length) { relatedSection.hidden = true; return; }
    relatedGrid.innerHTML = list.map(function (x) { return AOF.productCard(x); }).join("");
    var more = document.getElementById("related-more");
    if (more) { more.href = AOF.categoryUrl(p.category); more.querySelector("span").textContent = "View all " + p.categoryName; }
    relatedSection.hidden = false;
  }

  AOF.loadCatalogue().then(function (data) {
    var p = data.byId.get(id);
    if (!p) return notFound();
    setMeta(p);
    render(p, data);
  }).catch(function () {
    root.innerHTML = '<div class="notice notice--warn">' + AOF.icon("alert") + "<span>The product could not be loaded. Please refresh the page or <a href=\"products.html\">return to the catalogue</a>.</span></div>";
  });
})();
