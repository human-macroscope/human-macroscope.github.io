"use strict";

/* Instant, local search over the encyclopedia. Nothing is sent anywhere. */
(() => {
  document.querySelectorAll("[data-count]").forEach((node) => {
    const n = document.querySelectorAll(`#group-${node.dataset.count} .entry-card`).length;
    node.textContent = `${n} ${n === 1 ? "entry" : "entries"}`;
  });
  const box = document.querySelector(".ency-search");
  const input = document.getElementById("ency-q");
  if (!box || !input) return;
  box.hidden = false;
  const cards = [...document.querySelectorAll(".entry-card")];
  const groups = [...document.querySelectorAll(".ency-group")];
  const count = box.querySelector(".ency-count");
  const empty = document.querySelector(".ency-empty");
  const az = document.querySelector(".ency-az");
  const distances = document.querySelector(".ency-distances");
  const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const index = cards.map((card) => normalize(card.dataset.search || ""));

  function run() {
    const words = normalize(input.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    cards.forEach((card, i) => {
      const hit = words.every((word) => index[i].includes(word));
      card.hidden = !hit;
      if (hit) shown += 1;
    });
    groups.forEach((group) => { group.hidden = !group.querySelector(".entry-card:not([hidden])"); });
    const searching = words.length > 0;
    if (az) az.hidden = searching;
    if (distances) distances.hidden = searching;
    count.textContent = searching ? `${shown} of ${cards.length}` : "";
    empty.hidden = shown > 0;
  }

  input.addEventListener("input", run);
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement !== input && !event.target.closest("input, textarea")) {
      event.preventDefault();
      input.focus();
    }
  });
  const query = new URLSearchParams(window.location.search).get("q");
  if (query) {
    input.value = query;
    run();
  }
})();
