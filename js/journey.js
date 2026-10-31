"use strict";

/* The macroscope journey: one illustrated world seen through a lens.
   Scrolling moves a camera from one person out to a team, an office among
   other institutions, a whole town, and the town's history, then back.
   The illustration is decorative (aria-hidden); the step text carries the
   meaning. Nothing here stores, sends, or measures anything. */

(() => {
  const journey = document.querySelector("[data-journey]");
  if (!journey) return;
  const svg = journey.querySelector(".world");
  const chipLayer = journey.querySelector(".chips");
  const ruler = journey.querySelector(".time-ruler");
  const rulerMark = journey.querySelector(".time-mark");
  const railItems = [...journey.querySelectorAll("[data-rail]")];
  const steps = [...journey.querySelectorAll(".step")];
  if (!svg || steps.length === 0) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!window.HMWorld) return;
  const W = window.HMWorld.build(svg);
  const { K, CHIPS, NOW, clamp, smooth, camAt } = W;
  const chips = CHIPS.map((def) => {
    const node = document.createElement("span");
    node.className = "chip";
    node.dataset.scale = def.c;
    node.textContent = def.t;
    chipLayer.appendChild(node);
    return { ...def, node };
  });

  let lastStage = -1;
  function render(cam, stageFloat, time) {
    W.frame(cam);
    if (Math.abs(time - W.time()) > 0.0005) {
      W.applyTime(time);
      if (rulerMark) rulerMark.style.left = `${(time * 100).toFixed(2)}%`;
    }

    const size = svg.clientWidth || 1;
    const k = size / cam.w;
    chips.forEach((chip) => {
      const on = chip.s.some((s) => Math.abs(stageFloat - s) < 0.14);
      const px = (chip.x - (cam.x - cam.w / 2)) * k;
      const py = (chip.y - (cam.y - cam.w / 2)) * k;
      const inside = Math.hypot(px - size / 2, py - size / 2) < size * 0.47;
      chip.node.classList.toggle("is-on", on && inside);
      chip.node.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%)`;
    });

    const stage = Math.round(stageFloat);
    if (stage !== lastStage) {
      lastStage = stage;
      journey.dataset.stage = String(stage);
      railItems.forEach((item) => {
        const n = Number(item.dataset.rail);
        item.classList.toggle("is-active", n === stage);
        item.classList.toggle("is-past", n < stage);
      });
      if (ruler) ruler.classList.toggle("is-on", stage === 6);
    }
  }

  /* --------------------------------------------- scroll → camera
     Each step has a hold range [a, b] in scroll space where the camera rests.
     Ordinary steps hold at their centre; the time step holds for most of its
     height while history runs. The camera travels between holds. */
  let holds = [];
  function measure() {
    const vh = window.innerHeight;
    holds = steps.map((step) => {
      const rect = step.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      if (step.dataset.stage === "6") return [top + rect.height * 0.12 - vh / 2, top + rect.height * 0.74 - vh / 2];
      const c = top + rect.height / 2 - vh / 2;
      return [c, c];
    });
  }

  const stageOf = (i) => Number(steps[i].dataset.stage);
  function timeCurve(p) {
    if (reduce) return p < 0.33 ? NOW : p < 0.66 ? 0.05 : 1;
    if (p < 0.08) return NOW;
    if (p < 0.45) return NOW - (NOW - 0.02) * smooth((p - 0.08) / 0.37);
    return 0.02 + 0.98 * smooth(clamp((p - 0.45) / 0.45));
  }

  function frame() {
    queued = false;
    const s = window.scrollY;
    const last = steps.length - 1;
    let cam;
    let stageFloat;
    let time = NOW;
    if (s <= holds[0][1]) {
      cam = K[stageOf(0)];
      stageFloat = stageOf(0);
    } else {
      let i = 0;
      while (i < last && s >= holds[i + 1][0]) i += 1;
      if (i === last || s <= holds[i][1]) {
        cam = K[stageOf(i)];
        stageFloat = stageOf(i);
        if (stageOf(i) === 6) time = timeCurve(clamp((s - holds[i][0]) / Math.max(1, holds[i][1] - holds[i][0])));
      } else {
        const u = clamp((s - holds[i][1]) / Math.max(1, holds[i + 1][0] - holds[i][1]));
        const eased = reduce ? (u > 0.5 ? 1 : 0) : smooth(clamp((u - 0.1) / 0.8));
        cam = camAt(K[stageOf(i)], K[stageOf(i + 1)], eased);
        stageFloat = stageOf(i) + eased * (stageOf(i + 1) - stageOf(i));
        if (stageOf(i) === 6) time = 1 - (1 - NOW) * clamp(u / 0.3);
      }
    }
    render(cam, stageFloat, time);
  }

  let queued = false;
  const request = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(frame);
  };
  measure();
  frame();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", () => { measure(); request(); });
  window.addEventListener("load", () => { measure(); request(); });

  /* Steps fade in and out with the middle of the viewport. */
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle("is-active", entry.isIntersecting));
    }, { rootMargin: "-40% 0px -40% 0px" });
    steps.forEach((step) => observer.observe(step));
  }
  journey.classList.add("is-live");
})();
