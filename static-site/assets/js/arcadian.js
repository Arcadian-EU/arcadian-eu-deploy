/**
 * ARCADIAN — site interactions (no framework).
 * Mobile navigation, scroll-top button and partner logo strip.
 */
(function () {
  "use strict";

  var nav = document.getElementById("site-nav");
  var burger = nav ? nav.querySelector(".nav-burger") : null;
  if (burger) {
    burger.addEventListener("click", function () {
      nav.classList.toggle("nav-open");
    });
    nav.querySelectorAll(".nav-links a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("nav-open");
      });
    });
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
