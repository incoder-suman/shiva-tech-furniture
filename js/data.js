/**
 * Catalogue data loader.
 * Source of truth: data/products.json + data/categories.json.
 * When the site is opened straight from disk (file://), browsers block fetch(),
 * so we fall back to data/catalogue-data.js, which is generated from the same JSON.
 */
(function () {
  "use strict";
  var AOF = (window.AOF = window.AOF || {});
  var promise = null;

  function fromScript() {
    return new Promise(function (resolve, reject) {
      if (window.AOF_DATA) return resolve(window.AOF_DATA);
      var s = document.createElement("script");
      s.src = "data/catalogue-data.js";
      s.onload = function () {
        window.AOF_DATA ? resolve(window.AOF_DATA) : reject(new Error("Catalogue data missing"));
      };
      s.onerror = function () { reject(new Error("Catalogue data could not be loaded")); };
      document.head.appendChild(s);
    });
  }

  function fromJSON() {
    return Promise.all([fetch("data/products.json"), fetch("data/categories.json")]).then(function (res) {
      if (!res[0].ok || !res[1].ok) throw new Error("HTTP error while loading catalogue");
      return Promise.all([res[0].json(), res[1].json()]);
    }).then(function (json) {
      return { products: json[0], categories: json[1].categories, finishes: json[1].finishes };
    });
  }

  function index(data) {
    data.byId = new Map(data.products.map(function (p) { return [p.id, p]; }));
    data.categoryBySlug = new Map(data.categories.map(function (c) { return [c.slug, c]; }));
    return data;
  }

  AOF.loadCatalogue = function () {
    if (!promise) {
      var loader = location.protocol === "file:" ? fromScript() : fromJSON().catch(fromScript);
      promise = loader.then(index);
    }
    return promise;
  };
})();
