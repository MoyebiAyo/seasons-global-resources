/* =====================================================================
   SEASONS GLOBAL RESOURCES LIMITED — main.js
   Navigation, scroll effects, counters, fade-up animations
   ===================================================================== */
(function () {
  "use strict";

  function init() {

  /* ---------- Header scroll shadow ---------- */
  const header = document.querySelector(".site-header");
  function onScroll() {
    if (window.scrollY > 20) {
      header && header.classList.add("scrolled");
    } else {
      header && header.classList.remove("scrolled");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav toggle ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    function openMenu() {
      toggle.classList.add("active");
      nav.classList.add("mobile-open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }
    function closeMenu() {
      toggle.classList.remove("active");
      nav.classList.remove("mobile-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
    toggle.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (nav.classList.contains("mobile-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });
    // Close on link click
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("mobile-open")) {
        closeMenu();
      }
    });
  }

  /* ---------- Fade-up on scroll (IntersectionObserver) ---------- */
  const fadeEls = document.querySelectorAll(".fade-up");
  if ("IntersectionObserver" in window && fadeEls.length) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );
    fadeEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    // Fallback: show all
    fadeEls.forEach(function (el) {
      el.classList.add("in-view");
    });
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const counterIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (c) {
      counterIO.observe(c);
    });
  }

  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1800;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      // ease out
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.floor(eased * target);
      el.innerHTML = value + (suffix ? '<span class="suffix">' + suffix + "</span>" : "");
      if (progress < 1) requestAnimationFrame(step);
      else el.innerHTML = target + (suffix ? '<span class="suffix">' + suffix + "</span>" : "");
    }
    requestAnimationFrame(step);
  }

  /* ---------- Set active nav link based on current page ---------- */
  var path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(function (link) {
    var href = link.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  } /* end init() */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
