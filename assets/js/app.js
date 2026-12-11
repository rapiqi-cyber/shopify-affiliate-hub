/**
 * Benzy Store — Dark Mode Shopee Malaysia Showcase Engine
 * Loads products from ./products.json, renders category pills,
 * filters in real time by showcase number (#01 / 01 / 1) or name,
 * and supports one-tap referral code copying.
 */
(function () {
  "use strict";

  var DEFAULT_CATEGORIES = [
    "All",
    "Study & Desk",
    "Hostel & Dorm",
    "Campus Carry",
    "Student Fitness"
  ];

  // Fallback used ONLY when opened directly via file:// where browser blocks fetch()
  var FILE_PROTOCOL_FALLBACK = [
    {
      number: "#01",
      title: "Aluminum Foldable Desk Phone Stand",
      category: "Study & Desk",
      priceTag: "RM 29.90",
      imageUrl: "./assets/images/sample-01.svg",
      affiliateUrl: "https://s.shopee.com.my/A0006Rhyxq"
    },
    {
      number: "#02",
      title: "USB-C Motion Sensor LED Light Bar (40cm)",
      category: "Hostel & Dorm",
      priceTag: "RM 24.50",
      imageUrl: "./assets/images/sample-02.svg",
      affiliateUrl: "https://s.shopee.com.my/A0006Rhyxq"
    },
    {
      number: "#03",
      title: "Insulated Stainless Gym Shaker Bottle 700ml",
      category: "Student Fitness",
      priceTag: "RM 39.90",
      imageUrl: "./assets/images/sample-03.svg",
      affiliateUrl: "https://s.shopee.com.my/A0006Rhyxq"
    }
  ];

  var FALLBACK_IMG_SVG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#18181b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#a1a1aa" font-family="system-ui,sans-serif" font-size="18" font-weight="600">Product Image</text></svg>'
    );

  var state = {
    products: [],
    activeCategory: "All",
    query: ""
  };

  var els = {};

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUrl(url) {
    var raw = String(url || "").trim();
    if (/^(https?:\/\/|\.\/|\.\.\/|\/)/i.test(raw)) {
      return raw;
    }
    return "#";
  }

  function normalizeNumberToken(val) {
    return String(val || "")
      .toLowerCase()
      .replace(/^#/, "")
      .trim();
  }

  function matchesQuery(product, rawQuery) {
    var q = rawQuery.trim().toLowerCase();
    if (!q) return true;

    var numRaw = String(product.number || "").toLowerCase();
    var numStripped = normalizeNumberToken(numRaw);
    var numInt = numStripped.replace(/^0+/, "") || "0";

    var qStripped = normalizeNumberToken(q);
    var qInt = qStripped.replace(/^0+/, "");

    var title = String(product.title || "").toLowerCase();
    var category = String(product.category || "").toLowerCase();

    if (numRaw.indexOf(q) !== -1 || numStripped.indexOf(qStripped) !== -1) {
      return true;
    }
    if (qInt && /^\d+$/.test(qStripped) && numInt === qInt) {
      return true;
    }
    if (title.indexOf(q) !== -1 || category.indexOf(q) !== -1) {
      return true;
    }

    return false;
  }

  function getCategories(products) {
    var list = DEFAULT_CATEGORIES.slice();
    products.forEach(function (item) {
      var cat = String(item.category || "").trim();
      if (cat && list.indexOf(cat) === -1) {
        list.push(cat);
      }
    });
    return list;
  }

  function renderCategoryPills() {
    var categories = getCategories(state.products);
    els.categoryBar.innerHTML = categories
      .map(function (cat) {
        var isActive = cat === state.activeCategory;
        var count =
          cat === "All"
            ? state.products.length
            : state.products.filter(function (p) {
                return p.category === cat;
              }).length;

        var classes = isActive
          ? "bg-[#ee4d2d] text-white border-[#ee4d2d] shadow-sm shadow-orange-950/50"
          : "bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white";

        return (
          '<button type="button" data-category="' +
          escapeHtml(cat) +
          '" aria-pressed="' +
          String(isActive) +
          '" class="shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ' +
          classes +
          '">' +
          "<span>" +
          escapeHtml(cat) +
          "</span>" +
          '<span class="font-mono-num text-[10px] ' +
          (isActive ? "text-orange-100" : "text-zinc-500") +
          '">' +
          count +
          "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  function renderProducts() {
    var filtered = state.products.filter(function (item) {
      var catOk =
        state.activeCategory === "All" || item.category === state.activeCategory;
      return catOk && matchesQuery(item, state.query);
    });

    if (els.resultCount) {
      var label = filtered.length === 1 ? "item" : "items";
      els.resultCount.textContent = "Showing " + filtered.length + " " + label;
    }

    if (els.clearSearchBtn) {
      els.clearSearchBtn.classList.toggle("hidden", state.query.length === 0);
    }

    if (filtered.length === 0) {
      els.grid.innerHTML = "";
      els.grid.classList.add("hidden");
      els.emptyState.classList.remove("hidden");
      return;
    }

    els.emptyState.classList.add("hidden");
    els.grid.classList.remove("hidden");

    els.grid.innerHTML = filtered
      .map(function (item) {
        var badge = escapeHtml(item.number || "#00");
        var title = escapeHtml(item.title || "Untitled Product");
        var category = escapeHtml(item.category || "");
        var price = escapeHtml(item.priceTag || "Check Price");
        var imgUrl = escapeHtml(sanitizeUrl(item.imageUrl) || FALLBACK_IMG_SVG);
        var affUrl = escapeHtml(sanitizeUrl(item.affiliateUrl));

        return (
          '<article class="product-card flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/90 shadow-lg shadow-black/30 transition hover:border-zinc-700">' +
          '  <a href="' +
          affUrl +
          '" target="_blank" rel="noopener noreferrer" class="relative block aspect-square w-full overflow-hidden bg-zinc-950">' +
          '    <img src="' +
          imgUrl +
          '" alt="' +
          title +
          '" loading="lazy" class="h-full w-full object-cover transition duration-300 hover:scale-[1.03]" onerror="this.onerror=null;this.src=\'' +
          FALLBACK_IMG_SVG +
          '\';" />' +
          '    <span class="font-mono-num absolute left-2 top-2 rounded-lg bg-zinc-950/90 px-2.5 py-1 text-xs font-extrabold tracking-tight text-white shadow-md ring-1 ring-white/15 backdrop-blur-sm">' +
          badge +
          "</span>" +
          "  </a>" +
          '  <div class="flex flex-1 flex-col p-3 sm:p-3.5">' +
          (category
            ? '    <span class="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">' +
              category +
              "</span>"
            : "") +
          '    <h2 class="mt-1 line-clamp-2 text-[13px] font-bold leading-snug text-zinc-100 sm:text-sm">' +
          title +
          "</h2>" +
          '    <div class="mt-2 flex items-center">' +
          '      <span class="font-mono-num inline-flex items-center rounded-md bg-orange-500/15 px-2 py-0.5 text-xs font-extrabold text-[#ff7354] ring-1 ring-inset ring-orange-500/30">' +
          price +
          "</span>" +
          "    </div>" +
          '    <div class="mt-auto pt-3">' +
          '      <a href="' +
          affUrl +
          '" target="_blank" rel="noopener noreferrer" class="flex min-h-[40px] w-full items-center justify-center gap-1 rounded-xl bg-[#ee4d2d] px-2.5 py-2 text-center text-xs font-bold text-white shadow-sm shadow-orange-950/50 transition hover:bg-[#ff5b3b] active:scale-[0.98] sm:text-[13px]">' +
          "        <span>Check Price on Shopee</span>" +
          '        <svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>' +
          "      </a>" +
          "    </div>" +
          "  </div>" +
          "</article>"
        );
      })
      .join("");
  }

  function applyQueryFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get("q");
      if (q) {
        state.query = q;
        els.searchInput.value = q;
      }
    } catch (_) {
      // Ignore URL parsing errors
    }
  }

  function initCopyReferralCode() {
    var copyBtn = document.getElementById("copy-ref-btn");
    if (!copyBtn) return;

    var labelEl = copyBtn.querySelector("[data-copy-label]");
    var code = copyBtn.getAttribute("data-copy-code") || "VTHX279";
    var timer = null;

    copyBtn.addEventListener("click", function () {
      function showCopied() {
        if (labelEl) labelEl.textContent = "Copied!";
        copyBtn.classList.add("border-emerald-500/60", "text-emerald-300");
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (labelEl) labelEl.textContent = "Copy " + code;
          copyBtn.classList.remove("border-emerald-500/60", "text-emerald-300");
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(showCopied).catch(showCopied);
      } else {
        var ta = document.createElement("textarea");
        ta.value = code;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch (_) {}
        document.body.removeChild(ta);
        showCopied();
      }
    });
  }

  function bindEvents() {
    els.searchInput.addEventListener("input", function (e) {
      state.query = e.target.value;
      renderProducts();
    });

    els.clearSearchBtn.addEventListener("click", function () {
      state.query = "";
      els.searchInput.value = "";
      els.searchInput.focus();
      renderProducts();
    });

    els.categoryBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-category]");
      if (!btn) return;
      state.activeCategory = btn.getAttribute("data-category");
      renderCategoryPills();
      renderProducts();
    });

    els.resetFiltersBtn.addEventListener("click", function () {
      state.query = "";
      state.activeCategory = "All";
      els.searchInput.value = "";
      renderCategoryPills();
      renderProducts();
    });
  }

  function loadProducts() {
    fetch("./products.json", { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!Array.isArray(data)) throw new Error("products.json must be an array");
        state.products = data;
        els.loadingState.classList.add("hidden");
        renderCategoryPills();
        renderProducts();
      })
      .catch(function () {
        if (window.location.protocol === "file:") {
          state.products = FILE_PROTOCOL_FALLBACK;
          els.loadingState.classList.add("hidden");
          if (els.localPreviewNotice) {
            els.localPreviewNotice.classList.remove("hidden");
          }
          renderCategoryPills();
          renderProducts();
          return;
        }
        els.loadingState.classList.add("hidden");
        els.errorState.classList.remove("hidden");
      });
  }

  document.addEventListener("DOMContentLoaded", function () {
    els = {
      searchInput: document.getElementById("search-input"),
      clearSearchBtn: document.getElementById("clear-search-btn"),
      categoryBar: document.getElementById("category-bar"),
      resultCount: document.getElementById("result-count"),
      grid: document.getElementById("product-grid"),
      loadingState: document.getElementById("loading-state"),
      emptyState: document.getElementById("empty-state"),
      errorState: document.getElementById("error-state"),
      resetFiltersBtn: document.getElementById("reset-filters-btn"),
      localPreviewNotice: document.getElementById("local-preview-notice")
    };

    var yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    applyQueryFromUrl();
    bindEvents();
    initCopyReferralCode();
    loadProducts();
  });
})();
