/**
 * Quotation list store ("cart"), persisted in localStorage.
 * Items keep a small snapshot (name, code, image...) so the list can still be
 * shown even if the catalogue fails to load. Prices are never stored or shown.
 *
 * Emits a `quote:change` event on window whenever the list changes
 * (including changes made in another browser tab).
 */
(function () {
  "use strict";
  var AOF = (window.AOF = window.AOF || {});
  var KEY = "aof_quotation_list_v1";
  var MAX_QTY = 9999;
  var memory = null; // used when localStorage is unavailable (private mode etc.)

  function isValidItem(i) {
    return i && typeof i.id === "string" && Number.isInteger(i.qty) && i.qty >= 1 && i.qty <= MAX_QTY;
  }

  function read() {
    if (memory) return memory.slice();
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      return raw && Array.isArray(raw.items) ? raw.items.filter(isValidItem) : [];
    } catch (e) {
      return [];
    }
  }

  function write(items) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, updatedAt: Date.now(), items: items }));
      memory = null;
    } catch (e) {
      memory = items.slice(); // keep working for this page view
    }
    emit();
  }

  function emit() {
    window.dispatchEvent(new CustomEvent("quote:change", { detail: { items: read() } }));
  }

  function clampQty(value) {
    var n = Math.floor(Number(value));
    if (!Number.isFinite(n) || n < 1) return 1;
    return Math.min(n, MAX_QTY);
  }

  function snapshot(p) {
    return {
      id: p.id, name: p.name, code: p.code, category: p.category, categoryName: p.categoryName,
      image: p.image, photo: !!p.photo, size: p.dimensions || ""
    };
  }

  var Cart = {
    MAX_QTY: MAX_QTY,
    clampQty: clampQty,
    items: read,
    has: function (id) { return read().some(function (i) { return i.id === id; }); },
    get: function (id) { return read().find(function (i) { return i.id === id; }) || null; },
    count: function () { return read().length; },
    totalUnits: function () { return read().reduce(function (s, i) { return s + i.qty; }, 0); },

    /** Adds a product (or increases its quantity). Returns the resulting quantity. */
    add: function (product, qty) {
      var items = read();
      var q = clampQty(qty == null ? 1 : qty);
      var existing = items.find(function (i) { return i.id === product.id; });
      if (existing) {
        existing.qty = Math.min(existing.qty + q, MAX_QTY);
        Object.assign(existing, snapshot(product), { qty: existing.qty });
      } else {
        items.push(Object.assign(snapshot(product), { qty: q, addedAt: Date.now() }));
      }
      write(items);
      return existing ? existing.qty : q;
    },

    setQty: function (id, qty) {
      var items = read();
      var item = items.find(function (i) { return i.id === id; });
      if (!item) return 0;
      item.qty = clampQty(qty);
      write(items);
      return item.qty;
    },

    remove: function (id) {
      write(read().filter(function (i) { return i.id !== id; }));
    },

    clear: function () { write([]); },

    /** Refresh stored snapshots from the latest catalogue data; drops unknown ids. */
    sync: function (catalogue) {
      var items = read();
      var changed = false;
      var next = items.filter(function (i) {
        var p = catalogue.byId.get(i.id);
        if (!p) { changed = true; return false; }
        var s = snapshot(p);
        if (s.name !== i.name || s.code !== i.code || s.image !== i.image) { Object.assign(i, s); changed = true; }
        return true;
      });
      if (changed) write(next);
      return next;
    }
  };

  window.addEventListener("storage", function (e) { if (e.key === KEY) emit(); });
  AOF.cart = Cart;
})();
