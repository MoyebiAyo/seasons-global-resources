/* =====================================================================
   SEASONS GLOBAL RESOURCES LIMITED — partners.js
   Loads partners.json, renders grid + filter + modal
   ===================================================================== */
(function () {
  "use strict";

  var grid = document.getElementById("partner-grid");
  if (!grid) return;

  var filterBar = document.getElementById("filter-bar");
  var modalOverlay = document.getElementById("partner-modal");
  var modalContent = document.getElementById("modal-content");
  var modalClose = document.getElementById("modal-close");
  var partners = [];
  var activeFilter = "all";

  /* ---------- Build a brief one-line summary (max ~14 words) ---------- */
  function briefSummary(text) {
    if (!text) return "";
    // Take the first sentence, then trim to a word limit
    var match = /([^.!?]*[.!?])/.exec(text);
    var firstSentence = match ? match[1].trim() : text;
    var words = firstSentence.split(/\s+/);
    if (words.length <= 14) return firstSentence;
    return words.slice(0, 14).join(" ") + "\u2026";
  }

  // Load data
  fetch("assets/data/partners.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      partners = data;
      buildFilters(data);
      render(data);
    })
    .catch(function (err) {
      console.error("Failed to load partners:", err);
      grid.innerHTML =
        '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted)">Unable to load partner data. Please check the file path.</p>';
    });

  /* ---------- Build filter buttons ---------- */
  function buildFilters(data) {
    if (!filterBar) return;
    var cats = {};
    data.forEach(function (p) {
      cats[p.categoryKey] = p.category;
    });
    // Category order
    var order = ["oilgas", "power", "industrial", "steel", "water"];
    var sorted = Object.keys(cats).sort(function (a, b) {
      return order.indexOf(a) - order.indexOf(b);
    });

    var html =
      '<button class="filter-btn active" data-filter="all">All Partners (' +
      data.length +
      ")</button>";
    sorted.forEach(function (key) {
      html +=
        '<button class="filter-btn" data-filter="' + key + '">' + cats[key] + "</button>";
    });
    filterBar.innerHTML = html;

    filterBar.querySelectorAll(".filter-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterBar
          .querySelectorAll(".filter-btn")
          .forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        activeFilter = btn.getAttribute("data-filter");
        var filtered =
          activeFilter === "all"
            ? partners
            : partners.filter(function (p) {
                return p.categoryKey === activeFilter;
              });
        render(filtered);
      });
    });
  }

  /* ---------- Render grid ---------- */
  function render(data) {
    grid.innerHTML = "";
    if (!data.length) {
      grid.innerHTML =
        '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted)">No partners in this category.</p>';
      return;
    }
    data.forEach(function (p, i) {
      var card = document.createElement("div");
      card.className = "partner-card fade-up";
      if (i % 4 === 1) card.classList.add("delay-1");
      if (i % 4 === 2) card.classList.add("delay-2");
      if (i % 4 === 3) card.classList.add("delay-3");
      card.setAttribute("data-id", p.id);

      var logoHTML = p.logo
        ? '<img src="assets/img/partners/' + p.logo + '" alt="' + p.name + ' logo" loading="lazy" onerror="this.parentElement.innerHTML=\'<span class=monogram>' + (p.monogram || p.name.charAt(0)) + '</span>\'">'
        : '<span class="monogram">' + (p.monogram || p.name.charAt(0)) + "</span>";

      // Brief one-line summary for the card (truncate the full summary)
      var brief = briefSummary(p.summary);

      card.innerHTML =
        '<div class="logo-box">' + logoHTML + "</div>" +
        '<div class="info">' +
        '<div class="name">' + p.name + "</div>" +
        '<div class="meta"><span>' + p.flag + "</span><span>" + p.country + "</span></div>" +
        '<p class="brief">' + brief + "</p>" +
        '<span class="category-chip">' + p.category + "</span>" +
        '<span class="view-link">View Profile</span>' +
        "</div>";

      card.addEventListener("click", function () {
        openModal(p);
      });
      grid.appendChild(card);
    });

    // Trigger fade-up for freshly rendered cards
    var fadeEls = grid.querySelectorAll(".fade-up");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      fadeEls.forEach(function (el) { io.observe(el); });
    } else {
      fadeEls.forEach(function (el) { el.classList.add("in-view"); });
    }
  }

  /* ---------- Modal ---------- */
  function openModal(p) {
    if (!modalOverlay) return;
    var logoHTML = p.logo
      ? '<img src="assets/img/partners/' + p.logo + '" alt="' + p.name + '" onerror="this.parentElement.innerHTML=\'<span class=monogram>' + (p.monogram || p.name.charAt(0)) + '</span>\'">'
      : '<span class="monogram">' + (p.monogram || p.name.charAt(0)) + "</span>";

    var productsHTML = p.products
      .map(function (pr) { return "<li>" + pr + "</li>"; })
      .join("");

    modalContent.innerHTML =
      '<button class="modal-close" id="modal-close" aria-label="Close">&times;</button>' +
      '<div class="modal-header">' +
      '<div class="logo-wrap">' + logoHTML + "</div>" +
      '<div>' +
      "<h3>" + p.name + "</h3>" +
      '<div class="country">' + p.flag + " " + p.country + " &middot; " + p.category + "</div>" +
      "</div>" +
      "</div>" +
      '<div class="modal-body">' +
      '<p class="summary">' + p.summary + "</p>" +
      "<h4>Key Products & Services</h4>" +
      '<ul class="products">' + productsHTML + "</ul>" +
      '<div class="modal-meta">' +
      '<div class="meta-item"><strong>Industry</strong><span>' + p.industry + "</span></div>" +
      '<div class="meta-item"><strong>Origin</strong><span>' + p.flag + " " + p.country + "</span></div>" +
      "</div>" +
      '<a href="' + p.website + '" target="_blank" rel="noopener" class="btn btn-primary btn-arrow">Visit Website</a>' +
      "</div>";

    modalOverlay.classList.add("active");
    document.body.style.overflow = "hidden";

    // Re-bind close
    var closeBtn = document.getElementById("modal-close");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
  }

  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (modalOverlay) {
    modalOverlay.addEventListener("click", function (e) {
      if (e.target === modalOverlay) closeModal();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });
})();
