/**
 * ARCADIAN — site interactions (no framework).
 * Mobile navigation, scroll-top button and partner logo strip.
 */
(function () {
  "use strict";

  const nav = document.getElementById("site-nav");
  if (nav) {
    const burger = nav.querySelector(".nav-burger");
    const groups = [...nav.querySelectorAll(".nav-group")];
    const compact = matchMedia("(max-width:1060px)");
    const collapse = except => {
      for (const group of groups) if (group !== except) group.open = false;
    };
    const mobile = active => {
      nav.classList.toggle("nav-open", active);
      burger.setAttribute("aria-expanded", String(active));
      if (!active) collapse();
    };
    burger.addEventListener("click", () => mobile(!nav.classList.contains("nav-open")));
    for (const group of groups) {
      group.querySelector("summary").addEventListener("click", () => collapse(group));
    }
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) mobile(false);
    });
    document.addEventListener("click", event => {
      if (!nav.contains(event.target)) mobile(false);
    });
    nav.addEventListener("focusout", event => {
      if (!event.relatedTarget) return;
      if (!nav.contains(event.relatedTarget)) mobile(false);
      // On small screens an early collapse would move the next target between press and click.
      else if (!compact.matches) collapse(event.relatedTarget.closest(".nav-group"));
    });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      const group = groups.find(item => item.open);
      if (group) {
        group.open = false;
        group.querySelector("summary").focus();
      } else if (nav.classList.contains("nav-open")) {
        mobile(false);
        burger.focus();
      }
    });
    compact.addEventListener("change", () => mobile(false));
    const trigger = nav.querySelector('.brand-lock[aria-controls="symbol"]');
    const emblem = document.getElementById("symbol");
    if (trigger && emblem) {
      trigger.addEventListener("click", () => {
        mobile(false);
        emblem.showModal();
      });
      emblem.addEventListener("click", event => {
        if (event.target === emblem || event.target.closest("button")) emblem.close();
      });
    }

    const syncLanguage = () => {
      for (const link of nav.querySelectorAll(".lang a")) {
        link.hash = location.hash && document.getElementById(location.hash.slice(1)) ? location.hash : "";
      }
    };
    syncLanguage();
    window.addEventListener("hashchange", syncLanguage);
  }

  var scrollTop = document.getElementById("scroll-top");
  if (scrollTop) {
    var toggle = function () {
      scrollTop.classList.toggle("active", window.scrollY > 300);
    };
    window.addEventListener("scroll", toggle, { passive: true });
    toggle();
    scrollTop.addEventListener("click", function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const partners = document.getElementById("partners");
  if (partners && CSS.supports("selector(:has(:focus-visible))")) {
    const track = partners.querySelector(".partners-track");
    const pause = partners.querySelector(".partners-toggle");
    const copy = track.firstElementChild.cloneNode(true);
    // The duplicate is clickable while moving, but only the original links take keyboard focus.
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("a").forEach(link => { link.tabIndex = -1; });
    track.appendChild(copy);
    partners.classList.add("partners-enhanced");

    pause.addEventListener("click", () => {
      const paused = partners.classList.toggle("partners-paused");
      pause.setAttribute("aria-pressed", String(paused));
    });
  }
})();
