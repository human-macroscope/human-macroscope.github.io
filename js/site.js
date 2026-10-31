"use strict";

/* Human Macroscope — progressive enhancement only. Every page is complete
   without this file; it adds the zoom stage, menu toggle, header contrast,
   reveal motion, and reading aids. No storage, network calls, or analytics. */

document.documentElement.classList.add("js");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ menu */
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.getElementById("site-nav");
if (navToggle && siteNav) {
  navToggle.hidden = false;
  const setOpen = (open) => {
    navToggle.setAttribute("aria-expanded", String(open));
    siteNav.classList.toggle("is-open", open);
  };
  navToggle.addEventListener("click", () => setOpen(navToggle.getAttribute("aria-expanded") !== "true"));
  siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
      setOpen(false);
      navToggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".header-bar")) setOpen(false);
  });
}

/* ------------------------------------------------------ reveal motion */
if (!reduceMotion && "IntersectionObserver" in window) {
  const targets = document.querySelectorAll(
    ".shortcut, .moves-list li, .situation, .chain li, .research-card, .closing-inner, .principle, .flow-step, .record, .next-card, .source-card, .prose .callout, .prose .definition-grid > div"
  );
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      revealer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  targets.forEach((target) => {
    const index = [...target.parentElement.children].indexOf(target);
    target.style.setProperty("--delay", `${(index % 6) * 70}ms`);
    target.classList.add("reveal");
    revealer.observe(target);
  });
}

/* ------------------------- header contrast, progress, and page index */
const header = document.querySelector(".site-header");
const darkZones = [...document.querySelectorAll(".on-deep")];
const progress = document.querySelector(".read-progress span");
const tocLinks = [...document.querySelectorAll(".toc a")];
const tocTargets = tocLinks
  .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
  .filter(Boolean);

let queued = false;
function onScroll() {
  queued = false;
  const probe = 40;
  const dark = darkZones.some((zone) => {
    const rect = zone.getBoundingClientRect();
    return rect.top <= probe && rect.bottom >= probe;
  });
  if (header) header.classList.toggle("is-dark-zone", dark);

  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
  }

  if (tocTargets.length) {
    let active = tocTargets[0];
    tocTargets.forEach((target) => { if (target.getBoundingClientRect().top < 160) active = target; });
    tocLinks.forEach((link) => {
      const on = link.hash.slice(1) === active.id;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
}
window.addEventListener("scroll", () => {
  if (queued) return;
  queued = true;
  window.requestAnimationFrame(onScroll);
}, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();
