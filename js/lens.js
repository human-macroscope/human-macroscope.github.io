"use strict";

/* Small lenses on encyclopedia entries: frame the shared illustrated world at
   the distance where a concept lives, with one label. Decorative only. */
(() => {
  if (!window.HMWorld) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SCENE = { person: 1, relations: 2, groups: 3, institutions: 4, culture: 5, time: 6 };
  const DEFAULT_ANCHOR = {
    person: [0, -150], relations: [100, -215], groups: [150, -250], institutions: [200, -1060],
    culture: [6725, -1350], time: [0, -2700], town: [0, -2700],
  };

  document.querySelectorAll(".mini-lens").forEach((figure) => {
    const svg = figure.querySelector(".world");
    const chipLayer = figure.querySelector(".chips");
    const W = window.HMWorld.build(svg);
    const scene = figure.dataset.scene;
    const anchor = figure.dataset.anchor ? figure.dataset.anchor.split(",").map(Number) : DEFAULT_ANCHOR[scene];
    const chip = document.createElement("span");
    chip.className = "chip is-on";
    const chipGroup = figure.dataset.chip;
    if (chipGroup in SCENE) chip.dataset.scale = chipGroup;
    else chip.dataset.group = chipGroup;
    chip.textContent = figure.dataset.label;
    if (anchor && scene !== "zoom") chipLayer.appendChild(chip);
    if (scene === "person") svg.classList.add("hide-detail");

    let cam = scene === "town" ? { x: 0, y: -3300, w: 16500 } : W.K[SCENE[scene] ?? 1];
    function place() {
      W.frame(cam);
      if (!anchor) return;
      const size = svg.clientWidth || 1;
      const k = size / cam.w;
      const px = (anchor[0] - (cam.x - cam.w / 2)) * k;
      const py = (anchor[1] - (cam.y - cam.w / 2)) * k;
      chip.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%)`;
    }
    place();
    window.addEventListener("resize", place);

    /* Time: run the town's history on a loop. */
    if (scene === "time" && !reduce) {
      const start = performance.now();
      const loop = (now) => {
        const p = ((now - start) / 16000) % 1;
        const t = p < 0.2 ? W.NOW : p < 0.5 ? W.NOW - (W.NOW - 0.02) * W.smooth((p - 0.2) / 0.3) : p < 0.85 ? 0.02 + 0.98 * W.smooth((p - 0.5) / 0.35) : 1 - (1 - W.NOW) * W.smooth((p - 0.85) / 0.15);
        W.applyTime(t);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    /* Zoom: travel through every distance and back. */
    if (scene === "zoom") {
      const order = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2];
      let i = 0;
      cam = W.K[1];
      place();
      if (!reduce) {
        const travel = () => {
          const from = W.K[order[i]];
          i = (i + 1) % order.length;
          const to = W.K[order[i]];
          const t0 = performance.now();
          const step = (now) => {
            const u = W.clamp((now - t0) / 1600);
            cam = W.camAt(from, to, W.smooth(u));
            place();
            if (u < 1) requestAnimationFrame(step);
            else setTimeout(travel, 1400);
          };
          requestAnimationFrame(step);
        };
        setTimeout(travel, 1200);
      }
    }
  });
})();
