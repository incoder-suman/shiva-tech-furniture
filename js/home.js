/** Homepage: categories, featured products and finish swatches. */
(function () {
  "use strict";
  var AOF = window.AOF;
  var e = AOF.esc;

  var HOME_CATEGORIES = [
    "presidential-chairs", "executive", "mesh", "visitor", "cafeteria", "auditorium",
    "sofa", "modular-workstations", "presidential-tables", "conference", "reception", "storage"
  ];

  function categoryCard(c) {
    return '<a class="cat-card reveal" href="' + AOF.categoryUrl(c.slug) + '">' +
      '<div class="cat-card__media' + (c.imagePhoto ? " cat-card__media--photo" : "") + '">' +
        '<img src="' + e(c.image) + '" alt="' + e(c.name) + ' from Asian Office Furniture" loading="lazy" decoding="async" width="400" height="300">' +
      "</div>" +
      '<div class="cat-card__body"><div><h3>' + e(c.name) + "</h3><span>" + c.count + " models</span></div>" +
        '<span class="cat-card__arrow">' + AOF.icon("arrow-right") + "</span></div>" +
    "</a>";
  }

  function renderFinishes(f) {
    var root = document.getElementById("finish-panels");
    if (!root || !f) return;
    var groups = [
      { key: "laminates", label: "Laminate shades", panel: "laminate" },
      { key: "fabrics", label: "Fabric colours", panel: "fabric" },
      { key: "powderCoats", label: "Powder-coat shades", panel: "powder" }
    ];
    root.innerHTML = groups.map(function (g, i) {
      var items = f[g.key] || [];
      return '<div class="finish-panel" id="panel-' + g.panel + '" role="tabpanel" aria-labelledby="tab-' + g.panel + '"' + (i ? " hidden" : "") + ">" +
        '<div class="swatch-grid">' + items.map(function (s) {
          return '<figure class="swatch"><div class="swatch__chip"><img src="' + e(s.image) + '" alt="' + e(s.name) + ' ' + e(g.label.toLowerCase().replace(/s$/, "")) + ' swatch" loading="lazy" width="120" height="120"></div>' +
            "<figcaption>" + e(s.name) + "</figcaption></figure>";
        }).join("") + "</div></div>";
    }).join("");

    var tabs = document.querySelectorAll(".finish-tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { select(tab); });
      tab.addEventListener("keydown", function (ev) {
        var list = Array.prototype.slice.call(tabs);
        var i = list.indexOf(tab);
        if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
          ev.preventDefault();
          var next = list[(i + (ev.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
          select(next); next.focus();
        }
      });
    });
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    }
  }

  AOF.loadCatalogue().then(function (data) {
    var catRoot = document.getElementById("home-categories");
    if (catRoot) {
      catRoot.innerHTML = HOME_CATEGORIES.map(function (s) { return data.categoryBySlug.get(s); })
        .filter(Boolean).map(categoryCard).join("");
    }
    var featRoot = document.getElementById("featured-products");
    if (featRoot) {
      var featured = data.products.filter(function (p) { return p.featured; }).slice(0, 8);
      featRoot.innerHTML = featured.map(function (p) { return AOF.productCard(p); }).join("");
      featRoot.removeAttribute("aria-busy");
    }
    renderFinishes(data.finishes);
    AOF.observeReveal();
  }).catch(function () {
    ["home-categories", "featured-products"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = '<div class="notice notice--warn">Products could not be loaded right now. <a href="products.html">Open the full catalogue</a>.</div>';
    });
  });
})();
