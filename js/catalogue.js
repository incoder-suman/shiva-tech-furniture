/**
 * Product catalogue page: search, category filter, sort, load more.
 * State is mirrored in the URL (?category=&q=&sort=) so results can be shared and bookmarked.
 */
(function () {
  "use strict";
  var AOF = window.AOF;
  var e = AOF.esc;
  var PAGE = 24;

  var els = {
    grid: document.getElementById("product-grid"),
    filters: document.getElementById("filters"),
    catList: document.getElementById("filter-categories"),
    search: document.getElementById("search"),
    searchWrap: document.querySelector(".search"),
    clear: document.querySelector(".search__clear"),
    sort: document.getElementById("sort"),
    count: document.getElementById("results-count"),
    chips: document.getElementById("active-filters"),
    intro: document.getElementById("cat-intro"),
    more: document.getElementById("load-more"),
    moreBtn: document.getElementById("load-more-btn"),
    moreInfo: document.getElementById("load-more-info"),
    empty: document.getElementById("empty-state"),
    toggle: document.querySelector(".filter-toggle"),
    title: document.getElementById("catalogue-title")
  };
  if (!els.grid) return;

  var state = { category: AOF.qs("category") || "", q: AOF.qs("q") || "", sort: AOF.qs("sort") || "catalogue", shown: PAGE };
  var data = null;
  var results = [];

  els.grid.innerHTML = AOF.skeletonCards(8);
  els.grid.setAttribute("aria-busy", "true");

  function norm(s) { return String(s || "").toLowerCase(); }
  function compact(s) { return norm(s).replace(/[^a-z0-9]/g, ""); }

  function matches(p, tokens) {
    if (!tokens.length) return true;
    var hay = p._hay || (p._hay = norm([p.name, p.code, p.categoryName, p.dimensions].join(" ")));
    var hayC = p._hayC || (p._hayC = compact(p.code) + " " + compact(p.name));
    return tokens.every(function (t) { return hay.indexOf(t) !== -1 || hayC.indexOf(compact(t)) !== -1; });
  }

  function codeKey(p) {
    // natural sort: "AOF-901" < "AOF-1001"
    return p.code.replace(/\d+/g, function (n) { return n.padStart(6, "0"); });
  }

  function compute() {
    var tokens = norm(state.q).split(/\s+/).filter(Boolean);
    results = data.products.filter(function (p) {
      return (!state.category || p.category === state.category) && matches(p, tokens);
    });
    var sorters = {
      catalogue: function (a, b) { return a.catalogueOrder - b.catalogueOrder; },
      "code-asc": function (a, b) { return codeKey(a).localeCompare(codeKey(b)); },
      "code-desc": function (a, b) { return codeKey(b).localeCompare(codeKey(a)); },
      "name-asc": function (a, b) { return a.name.localeCompare(b.name) || a.catalogueOrder - b.catalogueOrder; }
    };
    results.sort(sorters[state.sort] || sorters.catalogue);
  }

  function syncUrl() {
    var params = new URLSearchParams();
    if (state.category) params.set("category", state.category);
    if (state.q) params.set("q", state.q);
    if (state.sort && state.sort !== "catalogue") params.set("sort", state.sort);
    var qs = params.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
  }

  function renderFilters() {
    var groups = [];
    data.categories.forEach(function (c) {
      var g = groups.find(function (x) { return x.name === c.group; });
      if (!g) groups.push(g = { name: c.group, items: [] });
      g.items.push(c);
    });
    var html = '<div class="filter-block"><ul class="filter-list"><li>' +
      filterBtn("", "All products", data.products.length) + "</li></ul></div>";
    html += groups.map(function (g) {
      return '<div class="filter-block"><h3 class="filter-block__title">' + e(g.name) + '</h3><ul class="filter-list">' +
        g.items.map(function (c) { return "<li>" + filterBtn(c.slug, c.name, c.count) + "</li>"; }).join("") + "</ul></div>";
    }).join("");
    els.catList.innerHTML = html;
  }

  function filterBtn(slug, label, count) {
    return '<button type="button" class="filter-btn" data-category="' + e(slug) + '" aria-pressed="' + (state.category === slug) + '">' +
      "<span>" + e(label) + "</span><small>" + count + "</small></button>";
  }

  function render() {
    compute();
    var cat = state.category ? data.categoryBySlug.get(state.category) : null;

    els.catList.querySelectorAll(".filter-btn").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-category") === state.category));
    });

    if (els.title) els.title.textContent = cat ? cat.name : "All Products";
    document.title = (cat ? cat.name + " – " : "") + "Office Furniture Catalogue | Asian Office Furniture";

    if (cat) {
      els.intro.hidden = false;
      els.intro.innerHTML = "<div><h2>" + e(cat.name) + "</h2><p>" + e(cat.description) + "</p></div>";
    } else {
      els.intro.hidden = true;
    }

    var visible = results.slice(0, state.shown);
    els.grid.innerHTML = visible.map(function (p, i) { return AOF.productCard(p, { eager: i < 4 }); }).join("");
    els.grid.removeAttribute("aria-busy");
    els.grid.hidden = results.length === 0;
    els.empty.hidden = results.length !== 0;

    els.count.innerHTML = results.length
      ? "Showing <strong>" + visible.length + "</strong> of <strong>" + results.length + "</strong> product" + (results.length === 1 ? "" : "s")
      : "No products found";

    var chips = [];
    if (cat) chips.push('<span class="chip">' + e(cat.name) + '<button type="button" data-clear="category" aria-label="Remove category filter">' + AOF.icon("close") + "</button></span>");
    if (state.q) chips.push('<span class="chip">“' + e(state.q) + '”<button type="button" data-clear="q" aria-label="Clear search">' + AOF.icon("close") + "</button></span>");
    els.chips.innerHTML = chips.join("");

    var remaining = results.length - visible.length;
    els.more.hidden = remaining <= 0;
    if (remaining > 0) {
      els.moreBtn.textContent = "Load " + Math.min(PAGE, remaining) + " more products";
      els.moreInfo.textContent = remaining + " more product" + (remaining === 1 ? "" : "s") + " in this selection";
    }
    els.searchWrap.classList.toggle("has-value", !!state.q);
    syncUrl();
  }

  function update(changes) {
    Object.assign(state, changes, { shown: PAGE });
    render();
  }

  /* ---------- Events ---------- */
  els.catList.addEventListener("click", function (ev) {
    var b = ev.target.closest(".filter-btn");
    if (!b) return;
    update({ category: b.getAttribute("data-category") });
    closeFilters();
    var top = els.grid.closest(".catalogue").getBoundingClientRect().top + window.scrollY - 100;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
  });

  var timer;
  els.search.addEventListener("input", function () {
    clearTimeout(timer);
    var v = els.search.value.trim();
    els.searchWrap.classList.toggle("has-value", !!v);
    timer = setTimeout(function () { update({ q: v }); }, 180);
  });
  els.search.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter") { ev.preventDefault(); clearTimeout(timer); update({ q: els.search.value.trim() }); }
    if (ev.key === "Escape" && els.search.value) { els.search.value = ""; update({ q: "" }); }
  });
  els.clear.addEventListener("click", function () { els.search.value = ""; update({ q: "" }); els.search.focus(); });
  els.sort.addEventListener("change", function () { update({ sort: els.sort.value }); });

  els.chips.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-clear]");
    if (!b) return;
    var key = b.getAttribute("data-clear");
    if (key === "q") els.search.value = "";
    var ch = {}; ch[key] = ""; update(ch);
  });

  els.empty.addEventListener("click", function (ev) {
    if (ev.target.closest("[data-reset]")) { els.search.value = ""; update({ q: "", category: "" }); }
  });

  els.moreBtn.addEventListener("click", function () {
    var firstNew = state.shown;
    state.shown += PAGE;
    render();
    var card = els.grid.children[firstNew];
    if (card) { var link = card.querySelector(".product-card__title a"); if (link) link.focus({ preventScroll: true }); }
  });

  // Off-canvas filters (tablet / mobile)
  function openFilters() {
    els.filters.classList.add("is-open");
    els.toggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    var bd = document.querySelector(".filters-backdrop");
    if (bd) bd.classList.add("is-open");
  }
  function closeFilters() {
    if (!els.filters.classList.contains("is-open")) return;
    els.filters.classList.remove("is-open");
    els.toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
    var bd = document.querySelector(".filters-backdrop");
    if (bd) bd.classList.remove("is-open");
  }
  if (els.toggle) els.toggle.addEventListener("click", openFilters);
  document.querySelectorAll("[data-filters-close]").forEach(function (b) { b.addEventListener("click", closeFilters); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeFilters(); });

  /* ---------- Init ---------- */
  AOF.loadCatalogue().then(function (d) {
    data = d;
    if (state.category && !data.categoryBySlug.has(state.category)) state.category = "";
    els.search.value = state.q;
    els.sort.value = state.sort;
    if (!els.sort.value) { els.sort.value = "catalogue"; state.sort = "catalogue"; }
    renderFilters();
    render();
  }).catch(function () {
    els.grid.removeAttribute("aria-busy");
    els.grid.innerHTML = "";
    els.count.textContent = "";
    els.empty.hidden = false;
    els.empty.querySelector("h3").textContent = "The catalogue could not be loaded";
    els.empty.querySelector("p").textContent = "Please check your connection and refresh the page, or contact us on WhatsApp for product details.";
  });
})();
