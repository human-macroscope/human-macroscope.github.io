"use strict";

/* The Human Macroscope world: one illustrated scene, built as SVG, that a
   camera can frame at six distances (person → time). Shared by the homepage
   journey and the encyclopedia's small lenses. Decorative only. */

window.HMWorld = {
  build(svg) {
    const NS = "http://www.w3.org/2000/svg";
        const GROUND = 890;
    const NOW = 0.7;

    function el(name, attrs, parent) {
      const node = document.createElementNS(NS, name);
      for (const key in attrs) node.setAttribute(key, attrs[key]);
      if (parent) parent.appendChild(node);
      return node;
    }
    let seed = 11;
    function rand() {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    const pick = (list) => list[Math.floor(rand() * list.length)];
    const between = (a, b) => a + rand() * (b - a);

    const INK = "#1f2340";
    const SKIN = ["#f2c9a5", "#d9a47e", "#b07a55", "#8a5a3c", "#f5d6bc", "#6e4630"];
    const HAIR = ["#2b1d14", "#5a3a22", "#c68a3a", "#1f2340", "#9a9aa8", "#b5562e"];
    const SHIRT = ["#8fa3bf", "#a7b4c9", "#b9a58c", "#93aea2", "#b39a96", "#9d9bb8", "#7d8aa3", "#c4b7a0"];
    const PANTS = ["#3a3f5c", "#4a4f68", "#55504a", "#3d4558", "#5a6275"];
    const STYLES = ["short", "long", "bun", "curly", "short", "bald"];

    const person = (o = {}) => ({
      skin: o.skin || pick(SKIN),
      hair: o.hair || pick(HAIR),
      style: o.style || pick(STYLES),
      shirt: o.shirt || pick(SHIRT),
      pants: o.pants || pick(PANTS),
      s: o.s || 1,
      point: o.point || false,
      face: false,
    });

    /* ---------------------------------------------------------- figures */
    function head(g, cy, r, p) {
      el("rect", { x: -6, y: cy + r - 4, width: 12, height: 12, fill: p.skin }, g);
      if (p.style === "long") {
        el("rect", { x: -r - 2, y: cy - 4, width: 9, height: r * 2.3, rx: 4.5, fill: p.hair }, g);
        el("rect", { x: r - 7, y: cy - 4, width: 9, height: r * 2.3, rx: 4.5, fill: p.hair }, g);
      }
      el("circle", { cx: 0, cy, r, fill: p.skin }, g);
      if (p.style === "curly") {
        for (let a = 190; a <= 350; a += 32) {
          const rad = (a * Math.PI) / 180;
          el("circle", { cx: Math.cos(rad) * r * 0.9, cy: cy + Math.sin(rad) * r * 0.9, r: r * 0.42, fill: p.hair }, g);
        }
      } else if (p.style !== "bald") {
        el("path", { d: `M${-r - 1} ${cy + 1}A${r + 1} ${r + 1} 0 0 1 ${r + 1} ${cy + 1}Q${r * 0.45} ${cy - r * 0.6} ${-r * 0.15} ${cy - r * 0.38}Q${-r * 0.75} ${cy - r * 0.15} ${-r - 1} ${cy + 1}Z`, fill: p.hair }, g);
        if (p.style === "bun") el("circle", { cx: 0, cy: cy - r - 6, r: r * 0.45, fill: p.hair }, g);
      }
      if (p.face) {
        el("circle", { cx: -6, cy: cy + 2, r: 2.1, fill: INK }, g);
        el("circle", { cx: 6, cy: cy + 2, r: 2.1, fill: INK }, g);
        el("path", { d: `M-5 ${cy + 8}Q0 ${cy + 12} 5 ${cy + 8}`, fill: "none", stroke: INK, "stroke-width": 1.6, "stroke-linecap": "round" }, g);
      }
    }

    /* Seated behind a table whose top surface is at y = top. */
    function seated(parent, x, top, o) {
      const p = person(o);
      const g = el("g", { transform: `translate(${x} ${top}) scale(${p.s})` }, parent);
      el("rect", { x: -37, y: -66, width: 13, height: 64, rx: 6.5, fill: p.shirt }, g);
      el("rect", { x: 24, y: -66, width: 13, height: 64, rx: 6.5, fill: p.shirt }, g);
      el("rect", { x: -30, y: -76, width: 60, height: 86, rx: 22, fill: p.shirt }, g);
      head(g, -98, 18, p);
      return p;
    }
    function hands(parent, x, top, p) {
      const g = el("g", { transform: `translate(${x} ${top}) scale(${p.s})` }, parent);
      el("circle", { cx: -30, cy: -3, r: 7, fill: p.skin }, g);
      el("circle", { cx: 30, cy: -3, r: 7, fill: p.skin }, g);
    }

    /* Standing with feet at y = floor. */
    function standing(parent, x, floor, o) {
      const p = person(o);
      const g = el("g", { transform: `translate(${x} ${floor}) scale(${p.s})` }, parent);
      el("rect", { x: -15, y: -82, width: 12, height: 80, rx: 5, fill: p.pants }, g);
      el("rect", { x: 3, y: -82, width: 12, height: 80, rx: 5, fill: p.pants }, g);
      el("rect", { x: -19, y: -8, width: 17, height: 8, rx: 4, fill: INK }, g);
      el("rect", { x: 2, y: -8, width: 17, height: 8, rx: 4, fill: INK }, g);
      el("rect", { x: -38, y: -158, width: 12, height: 66, rx: 6, fill: p.shirt }, g);
      el("circle", { cx: -32, cy: -90, r: 7, fill: p.skin }, g);
      const arm = el("g", p.point ? { transform: "rotate(-128 31 -152)" } : {}, g);
      el("rect", { x: 26, y: -158, width: 12, height: 66, rx: 6, fill: p.shirt }, arm);
      el("circle", { cx: 32, cy: -90, r: 7, fill: p.skin }, arm);
      el("rect", { x: -28, y: -164, width: 56, height: 92, rx: 20, fill: p.shirt }, g);
      head(g, -186, 19, p);
      return g;
    }

    function bubble(parent, x, y, w, h, tail, cls = "") {
      const g = el("g", { class: `bubble ${cls}` }, parent);
      el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2, fill: "#fff", stroke: "#d6d9e2", "stroke-width": 2 }, g);
      el("path", { d: `M${x + tail[0]} ${y + h / 2 - 2}l${tail[1]} ${tail[2]}l${tail[3]} ${-tail[2] + 2}z`, fill: "#fff" }, g);
      return g;
    }

    /* ---------------------------------------------------- timed growth */
    const timed = [];
    function timedGroup(parent, born, die = null, cls = "") {
      const g = el("g", { class: cls }, parent);
      timed.push({ g, born, die });
      return g;
    }

    function windows(g, x, top, w, h, lit = 0.45) {
      const cols = Math.max(1, Math.floor((w - 80) / 230));
      const rows = Math.max(1, Math.floor((h - 260) / 300));
      const gapX = (w - cols * 120) / (cols + 1);
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          el("rect", { x: x + gapX + c * (120 + gapX), y: top + 110 + r * 300, width: 120, height: 165, rx: 10, fill: rand() < lit ? "#f1e3bf" : "#d3dbe6" }, g);
        }
      }
    }

    function building(parent, x, w, h, o = {}) {
      const g = timedGroup(parent, o.born ?? 0, o.die ?? null, o.future ? "future" : "");
      const top = GROUND - h;
      if (o.roof === "gable") {
        el("path", { d: `M${x - 40} ${top + 10}L${x + w / 2} ${top - w * 0.32}L${x + w + 40} ${top + 10}Z`, fill: o.roofColor || "#b98b76" }, g);
      }
      el("rect", { x, y: top, width: w, height: h, fill: o.color || "#efe6d8" }, g);
      if (o.roof !== "gable") el("rect", { x: x - 20, y: top - 40, width: w + 40, height: 50, rx: 8, fill: o.roofColor || "#c3b8a6" }, g);
      if (!o.future) {
        windows(g, x, top, w, h);
        el("rect", { x: x + w / 2 - 80, y: GROUND - 230, width: 160, height: 230, rx: 12, fill: "#8a8496" }, g);
      }
      return g;
    }

    function hut(parent, x, o = {}) {
      const g = timedGroup(parent, o.born ?? 0, o.die ?? 0.45);
      const k = o.s || 1.9;
      const h = el("g", { transform: `translate(${x} ${GROUND}) scale(${k}) translate(${-x} ${-GROUND})` }, g);
      el("rect", { x, y: GROUND - 260, width: 380, height: 260, fill: pick(["#dccab3", "#e2d3be", "#d4c1a8"]) }, h);
      el("path", { d: `M${x - 50} ${GROUND - 240}L${x + 190} ${GROUND - 470}L${x + 430} ${GROUND - 240}Z`, fill: pick(["#b39b78", "#a99070", "#bba585"]) }, h);
      el("rect", { x: x + 150, y: GROUND - 160, width: 80, height: 160, rx: 30, fill: "#7c5a3a" }, h);
    }

    function field(parent, x, w, o = {}) {
      const g = timedGroup(parent, o.born ?? 0, o.die ?? 0.5);
      for (let i = 0; i < w; i += 160) {
        el("rect", { x: x + i, y: GROUND - 34, width: 150, height: 34, rx: 6, fill: (i / 160) % 2 ? "#ddd0a4" : "#c3d1a6" }, g);
      }
    }

    function tree(parent, x, h, o = {}) {
      const g = timedGroup(parent, o.born ?? 0, o.die ?? null);
      el("rect", { x: x - 22, y: GROUND - h * 0.45, width: 44, height: h * 0.45, rx: 10, fill: "#9a8470" }, g);
      const green = o.color || pick(["#8fae86", "#86a58a", "#9ab48d", "#7f9f86"]);
      el("circle", { cx: x, cy: GROUND - h * 0.7, r: h * 0.3, fill: green }, g);
      el("circle", { cx: x - h * 0.2, cy: GROUND - h * 0.55, r: h * 0.22, fill: green }, g);
      el("circle", { cx: x + h * 0.2, cy: GROUND - h * 0.56, r: h * 0.22, fill: green }, g);
    }

    function cloud(parent, x, y, s) {
      const g = el("g", { class: "cloud", transform: `translate(${x} ${y}) scale(${s})` }, parent);
      el("ellipse", { cx: 0, cy: 0, rx: 190, ry: 46, fill: "#fff", opacity: 0.7 }, g);
      el("ellipse", { cx: -30, cy: -28, rx: 90, ry: 40, fill: "#fff", opacity: 0.7 }, g);
      
    }

    /* ============================================================ WORLD */
    const defs = el("defs", {}, svg);
    const sky = el("linearGradient", { id: "sky", x1: 0, x2: 0, y1: -30000, y2: GROUND, gradientUnits: "userSpaceOnUse" }, defs);
    el("stop", { offset: 0, "stop-color": "#c4d6ea" }, sky);
    el("stop", { offset: 0.75, "stop-color": "#e3eaf2" }, sky);
    el("stop", { offset: 1, "stop-color": "#f4efe6" }, sky);

    const world = el("g", {}, svg);
    el("rect", { x: -90000, y: -90000, width: 180000, height: 90000 + GROUND, fill: "url(#sky)" }, world);

    const sun = el("circle", { r: 1300, fill: "#f3e3bd" }, world);
    const sunGlow = el("circle", { r: 2200, fill: "#f6eedb", opacity: 0.5 }, world);
    world.insertBefore(sunGlow, sun);

    const clouds = el("g", { class: "clouds" }, world);
    [[-14000, -14000, 9], [-4000, -17000, 7], [9000, -12500, 10], [17000, -16000, 6], [-9000, -8000, 5], [4000, -7600, 4], [13000, -6500, 4]].forEach(([x, y, s]) => cloud(clouds, x, y, s));

    /* Hills and distant mountains */
    el("ellipse", { cx: -9000, cy: GROUND, rx: 16000, ry: 5200, fill: "#cfd8e4" }, world);
    el("ellipse", { cx: 12000, cy: GROUND, rx: 15000, ry: 4300, fill: "#d6dde8" }, world);
    el("ellipse", { cx: -2000, cy: GROUND, rx: 22000, ry: 2600, fill: "#c2d3b4" }, world);
    el("ellipse", { cx: 16000, cy: GROUND, rx: 12000, ry: 2100, fill: "#b7cba8" }, world);

    /* The village that came before (disappears as the town grows) */
    for (let x = -16000; x < 16000; x += between(1100, 1900)) {
      if (x > -3600 && x < 4700) {
        hut(world, x, { born: 0, die: between(0.08, 0.12) });
        continue;
      }
      if (rand() < 0.6) hut(world, x, { born: between(0, 0.12), die: between(0.36, 0.5) });
      else field(world, x, Math.floor(between(800, 1400)), { born: between(0, 0.1), die: between(0.4, 0.55) });
    }

    /* Town buildings — two neighbourhoods with different palettes, mixed at the edges */
    const warm = { colors: ["#efe2d0", "#ecdcd2", "#f2e8da", "#e9dac6"], roofs: ["#b98b76", "#b39377", "#a77f6c"] };
    const cool = { colors: ["#dce6e8", "#dfe4ee", "#dde8e2", "#e3e1ec"], roofs: ["#7f9aa3", "#8494ad", "#8e8fae"] };
    function neighbourhood(from, to, palette, other) {
      let x = from;
      while (x < to) {
        const w = between(800, 1700);
        const mix = rand() < 0.2 ? other : palette;
        const tall = rand() < 0.3;
        building(world, x, w, tall ? between(2600, 4600) : between(1300, 2300), {
          color: pick(mix.colors),
          roofColor: pick(mix.roofs),
          roof: tall ? "flat" : "gable",
          born: tall ? between(0.45, 0.66) : between(0.18, 0.6),
        });
        x += w + between(150, 700);
      }
    }
    neighbourhood(-16500, -8000, warm, cool);
    neighbourhood(-4300, -3700, warm, cool);
    neighbourhood(9000, 16500, cool, warm);

    /* Futures that have not happened: dashed outlines */
    [[-15200, 1100, 6200], [-9600, 900, 5200], [10200, 1000, 7000], [14800, 1200, 5600], [4900, 700, 3800]].forEach(([x, w, h], n) =>
      building(world, x, w, h, { future: true, born: 0.8 + n * 0.035 }));

    /* Park with trees and a picnic */
    for (let x = -7700; x <= -4700; x += 520) tree(world, x + between(-80, 80), between(900, 1400), { born: between(0.05, 0.55) });
    for (let x = -16000; x < 16000; x += between(2600, 4200)) if (x < -8000 || x > 9000) tree(world, x, between(800, 1300), { born: between(0, 0.6) });

    /* ---------------- Town hall (rules) */
    const hall = timedGroup(world, 0.12);
    el("rect", { x: -3300, y: -60, width: 1900, height: GROUND + 60, fill: "#f4efe6" }, hall);
    el("path", { d: "M-3420 -250L-2350 -760L-1280 -250Z", fill: "#e2d6c2" }, hall);
    el("rect", { x: -3400, y: -260, width: 2100, height: 210, fill: "#ece2d1" }, hall);
    const hallText = el("text", { x: -2350, y: -120, "text-anchor": "middle", class: "world-label" }, hall);
    hallText.textContent = "TOWN HALL";
    for (let i = 0; i < 6; i += 1) el("rect", { x: -3200 + i * 330, y: -50, width: 120, height: GROUND - 40, fill: "#fbf8f1" }, hall);
    for (let i = 0; i < 3; i += 1) el("rect", { x: -3400 + i * 60, y: GROUND - 20 - i * 20, width: 2100 - i * 120, height: 20, fill: "#d8ccb6" }, hall);
    el("rect", { x: -2360, y: -1450, width: 20, height: 700, fill: "#6d6f86" }, hall);
    el("path", { d: "M-2340 -1440h360l-60 110l60 110h-360z", fill: "#8494ad" }, hall);
    el("rect", { x: -2470, y: GROUND - 330, width: 240, height: 330, rx: 16, fill: "#8b6e4e" }, hall);
    el("rect", { x: -1850, y: 300, width: 280, height: 220, rx: 10, fill: "#fff", stroke: "#d8ccb6", "stroke-width": 8 }, hall);
    for (let i = 0; i < 4; i += 1) el("rect", { x: -1820, y: 330 + i * 45, width: 220 - (i % 2) * 70, height: 16, rx: 8, fill: "#c7c9da" }, hall);
    standing(hall, -1710, GROUND + 40, {});

    /* ---------------- School (persistent practices, transmission) */
    const school = timedGroup(world, 0.3);
    el("path", { d: "M1640 10L2700 -480L3760 10Z", fill: "#b98b76" }, school);
    el("rect", { x: 1700, y: 0, width: 2000, height: GROUND, fill: "#efe2cc" }, school);
    el("rect", { x: 2560, y: -1020, width: 280, height: 640, fill: "#efe2cc" }, school);
    el("path", { d: "M2520 -1010L2700 -1300L2880 -1010Z", fill: "#a77f6c" }, school);
    el("circle", { cx: 2700, cy: -820, r: 100, fill: "#fff", stroke: "#a77f6c", "stroke-width": 14 }, school);
    el("path", { d: "M2700 -820V-890M2700 -820H2750", stroke: INK, "stroke-width": 12, "stroke-linecap": "round" }, school);
    for (let c = 0; c < 6; c += 1) for (let r = 0; r < 2; r += 1) el("rect", { x: 1800 + c * 310 + (c > 2 ? 60 : 0), y: 120 + r * 300, width: 150, height: 190, rx: 10, fill: "#d3dbe6" }, school);
    const schoolText = el("text", { x: 2700, y: 600, "text-anchor": "middle", class: "world-label" }, school);
    schoolText.textContent = "SCHOOL";
    el("rect", { x: 2610, y: GROUND - 240, width: 180, height: 240, rx: 14, fill: "#8a8496" }, school);
    standing(school, 2420, GROUND + 40, { style: "bun" });
    standing(school, 2510, GROUND + 40, { s: 0.62 });
    /* Playground */
    el("path", { d: "M3900 890L3900 520L4040 520L4400 890", fill: "none", stroke: "#a3abbd", "stroke-width": 26, "stroke-linejoin": "round" }, school);
    standing(school, 4520, GROUND + 40, { s: 0.6 });
    standing(school, 3780, GROUND + 40, { s: 0.58 });

    /* ---------------- Office building: a cut-away of four floors */
    const office = timedGroup(world, 0.55);
    el("rect", { x: -800, y: -2290, width: 1980, height: GROUND + 2290, fill: "#3a3f6b" }, office);
    const sign = el("g", {}, office);
    el("rect", { x: -120, y: -2560, width: 640, height: 220, rx: 30, fill: "#3a3f6b" }, sign);
    el("text", { x: 200, y: -2410, "text-anchor": "middle", class: "world-label world-label-light" }, sign).textContent = "OFFICE";
    /* floor interiors */
    const floors = [
      { top: 140, bottom: GROUND, wall: "#f4eee4" },
      { top: -650, bottom: 100, wall: "#f7f3ec" },
      { top: -1440, bottom: -690, wall: "#eef1f5" },
      { top: -2230, bottom: -1480, wall: "#f0eef4" },
    ];
    floors.forEach((f) => {
      el("rect", { x: -740, y: f.top, width: 1860, height: f.bottom - f.top, fill: f.wall }, office);
      el("rect", { x: -740, y: f.bottom - 14, width: 1860, height: 14, fill: "#e4d7c3" }, office);
    });

    /* Floor 4 — leadership: bookcase, a big desk, a view (authority) */
    el("rect", { x: -700, y: -2080, width: 300, height: 560, rx: 8, fill: "#b49b82" }, office);
    for (let s = 0; s < 4; s += 1) {
      el("rect", { x: -690, y: -2060 + s * 135, width: 280, height: 10, fill: "#9a8470" }, office);
      for (let b = 0; b < 7; b += 1) el("rect", { x: -680 + b * 38, y: -2050 + s * 135 - 0, width: 28, height: 112, rx: 4, fill: pick(["#8fa3bf", "#b9a58c", "#93aea2", "#b39a96", "#7d8aa3"]) }, office);
    }
    el("rect", { x: 650, y: -2130, width: 420, height: 300, rx: 12, fill: "#dde6f0" }, office);
    seated(office, 760, -1565, { shirt: "#4a5372", style: "short" });
    el("rect", { x: 560, y: -1565, width: 420, height: 18, rx: 6, fill: "#9a8470" }, office);
    el("rect", { x: 590, y: -1547, width: 360, height: 60, fill: "#b49b82" }, office);
    standing(office, 100, -1480, {});
    standing(office, 260, -1480, { style: "long" });

    /* Floor 3 — open plan: desks in rows (roles) */
    for (let i = 0; i < 5; i += 1) {
      const x = -560 + i * 380;
      el("rect", { x: x - 60, y: -900, width: 120, height: 80, rx: 8, fill: "#3a3f6b" }, office);
      const p = seated(office, x, -775, {});
      el("rect", { x: x - 150, y: -775, width: 300, height: 16, rx: 6, fill: "#b49b82" }, office);
      el("rect", { x: x - 140, y: -760, width: 16, height: 70, fill: "#9a8470" }, office);
      el("rect", { x: x + 124, y: -760, width: 16, height: 70, fill: "#9a8470" }, office);
      hands(office, x, -775, p);
    }

    /* Floor 1 — lobby: reception, notice board, door */
    el("rect", { x: -650, y: 320, width: 330, height: 240, rx: 10, fill: "#fff", stroke: "#d6c7ae", "stroke-width": 10 }, office);
    for (let i = 0; i < 4; i += 1) el("rect", { x: -620 + (i % 2) * 150, y: 345 + Math.floor(i / 2) * 105, width: 120, height: 85, rx: 6, fill: pick(["#ece4cf", "#dfe7e4", "#e9e0dc", "#e3e1ec"]) }, office);
    const rec = seated(office, 250, 780, {});
    el("rect", { x: 20, y: 780, width: 520, height: GROUND - 780, rx: 10, fill: "#4a5372" }, office);
    hands(office, 250, 780, rec);
    el("rect", { x: 880, y: 330, width: 210, height: GROUND - 330, rx: 12, fill: "#dde6f0", stroke: "#3a3f6b", "stroke-width": 12 }, office);
    standing(office, -150, GROUND, {});

    /* Floor 2 — the team room (groups) */
    el("rect", { x: -690, y: -500, width: 230, height: 300, rx: 12, fill: "#dde6f0", stroke: "#e4d7c3", "stroke-width": 14 }, office);
    el("circle", { cx: 300, cy: -540, r: 36, fill: "#fff", stroke: "#3a3f6b", "stroke-width": 7 }, office);
    el("path", { d: "M300 -540V-562M300 -540H316", stroke: "#3a3f6b", "stroke-width": 5, "stroke-linecap": "round" }, office);
    /* whiteboard: a shared plan */
    el("rect", { x: 760, y: -480, width: 310, height: 250, rx: 10, fill: "#fff", stroke: "#c9cde3", "stroke-width": 8 }, office);
    [["#ece4cf", 790, -450], ["#dfe7e4", 870, -450], ["#e9e0dc", 950, -450], ["#e3e1ec", 790, -380], ["#ece4cf", 870, -380]].forEach(([c, x, y]) =>
      el("rect", { x, y, width: 64, height: 56, rx: 6, fill: c }, office));
    el("path", { d: "M800 -260L870 -300L940 -280L1030 -340", fill: "none", stroke: "#7d8aa3", "stroke-width": 8, "stroke-linecap": "round", "stroke-linejoin": "round" }, office);
    /* lamps */
    [-260, 230].forEach((x) => {
      el("rect", { x: x - 2, y: -650, width: 4, height: 220, fill: "#3a3f6b" }, office);
      el("path", { d: `M${x - 60} -380Q${x} -460 ${x + 60} -380Z`, fill: "#cdb88f" }, office);
    });
    el("rect", { x: -690, y: -10, width: 70, height: 110, rx: 10, fill: "#b98b76" }, office);
    el("circle", { cx: -655, cy: -60, r: 60, fill: "#8fae86" }, office);

    /* The team. Index 2 is our person: violet, always. */
    const team = [
      { x: -520, o: { shirt: "#93aea2", style: "curly", skin: "#8a5a3c" } },
      { x: -250, o: { shirt: "#c4b7a0", style: "long", skin: "#f2c9a5", hair: "#b5562e" } },
      { x: 0, o: { shirt: "#5b45f2", style: "bun", skin: "#d9a47e", hair: "#2b1d14" } },
      { x: 240, o: { shirt: "#b39a96", style: "short", skin: "#f5d6bc", hair: "#5a3a22" } },
      { x: 490, o: { shirt: "#8fa3bf", style: "bald", skin: "#6e4630" } },
    ];
    const TABLE = 25;
    const seatedTeam = team.map((t) => seated(office, t.x, TABLE, t.o));
    standing(office, 690, 100, { shirt: "#7d8aa3", style: "short", skin: "#b07a55", point: true });

    /* The person's things, behind the table edge */
    const laptop = el("g", {}, office);
    el("rect", { x: -128, y: -34, width: 70, height: 52, rx: 6, fill: "#c9cdd8" }, laptop);
    

    el("rect", { x: -620, y: TABLE, width: 1240, height: 16, rx: 6, fill: "#b49b82" }, office);
    el("rect", { x: -600, y: TABLE + 16, width: 1200, height: 24, fill: "#9a8470" }, office);
    el("rect", { x: -580, y: TABLE + 40, width: 18, height: 100 - TABLE - 40, fill: "#9a8470" }, office);
    el("rect", { x: 562, y: TABLE + 40, width: 18, height: 100 - TABLE - 40, fill: "#9a8470" }, office);
    seatedTeam.forEach((p, i) => hands(office, team[i].x, TABLE, p));

    /* mug */
    el("rect", { x: 48, y: 2, width: 22, height: 24, rx: 4, fill: "#e6e2da" }, office);
    el("path", { d: "M70 8q10 0 10 8t-10 8", fill: "none", stroke: "#e6e2da", "stroke-width": 4 }, office);

    /* Relations: a thought, a conversation, a document passed along */
    const relations = el("g", { class: "detail" }, office);
    const thought = el("g", {}, office);
    el("circle", { cx: -28, cy: -128, r: 4, fill: "#fff" }, thought);
    el("circle", { cx: -42, cy: -142, r: 7, fill: "#fff" }, thought);
    bubble(thought, -78, -176, 76, 46, [0, 0, 0, 0]);
    [-188, -176, -164].forEach((y, i) => el("rect", { x: -100, y, width: 44 - i * 10, height: 4, rx: 2, fill: "#b9bfd0" }, thought));
    const talk = el("g", {}, relations);
    bubble(talk, 90, -160, 70, 40, [-20, -14, 14, 12]);
    [-166, -154].forEach((y, i) => el("rect", { x: 72, y, width: 36 - i * 10, height: 4, rx: 2, fill: "#b9bfd0" }, talk));
    const reply = el("g", {}, relations);
    bubble(reply, 196, -196, 70, 42, [16, 12, 12, 10]);
    [-202, -190].forEach((y, i) => el("rect", { x: 178, y, width: 36 - i * 12, height: 4, rx: 2, fill: "#b9bfd0" }, reply));
    const doc = el("g", {}, relations);
    el("rect", { x: -178, y: -54, width: 40, height: 50, rx: 4, fill: "#fff", stroke: "#c9cdd8", "stroke-width": 3, transform: "rotate(-10 -158 -29)" }, doc);
    [0, 1, 2].forEach((i) => el("rect", { x: -170, y: -44 + i * 11, width: 24 - (i === 2 ? 8 : 0), height: 4, rx: 2, fill: "#c9cdd8", transform: "rotate(-10 -158 -29)" }, doc));

    /* ---------------- Street life */
    el("rect", { x: -90000, y: GROUND, width: 180000, height: 90000, fill: "#c2d3b4" }, world);
    el("rect", { x: -90000, y: GROUND, width: 180000, height: 150, fill: "#a6abb9" }, world);
    el("rect", { x: -90000, y: GROUND, width: 180000, height: 22, fill: "#cfd2db" }, world);
    for (let x = -16000; x < 16000; x += 900) el("rect", { x, y: GROUND + 82, width: 420, height: 14, rx: 7, fill: "#e8e9f1" }, world);
    /* Foreground: hedges, a river, flowers */
    el("rect", { x: -90000, y: GROUND + 150, width: 180000, height: 260, fill: "#b4c8a5" }, world);
    for (let x = -17000; x < 17000; x += between(380, 620)) {
      el("ellipse", { cx: x, cy: GROUND + 190, rx: between(160, 260), ry: between(70, 110), fill: pick(["#9cb593", "#94ae8d", "#a3bb98"]) }, world);
    }
    el("path", { d: "M-90000 1900C-12000 1700 -6000 2150 0 1950S12000 1750 90000 1950V2500H-90000Z", fill: "#c3d5e2" }, world);
    el("path", { d: "M-90000 2040C-12000 1840 -6000 2290 0 2090S12000 1890 90000 2090", fill: "none", stroke: "#dbe6ee", "stroke-width": 26 }, world);
    const street = timedGroup(world, 0.4);
    for (let i = 0; i < 36; i += 1) {
      const x = between(-16000, 16000);
      if (x > -800 && x < 1200) continue;
      standing(street, x, GROUND + 120, { face: false });
    }

    /* ---------------- Market square: queues, bunting, music */
    const market = timedGroup(world, 0.45);
    el("rect", { x: 4950, y: -1100, width: 40, height: GROUND + 1100, fill: "#6d6f86" }, market);
    el("rect", { x: 8460, y: -1100, width: 40, height: GROUND + 1100, fill: "#6d6f86" }, market);
    const bunting = ["#b98b76", "#c4b7a0", "#8fa3bf", "#93aea2", "#a7a2bf", "#d0c4ae"];
    for (let row = 0; row < 2; row += 1) {
      const y0 = -1060 + row * 260;
      el("path", { d: `M4970 ${y0}Q6725 ${y0 + 420} 8480 ${y0}`, fill: "none", stroke: "#6d6f86", "stroke-width": 8 }, market);
      for (let i = 1; i < 20; i += 1) {
        const t = i / 20;
        const x = 4970 + t * 3510;
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 420) + t * t * y0;
        el("path", { d: `M${x - 70} ${y}L${x + 70} ${y}L${x} ${y + 150}Z`, fill: bunting[(i + row * 3) % 6] }, market);
      }
    }
    for (let i = 0; i < 4; i += 1) {
      const x = 5150 + i * 640;
      const awn = ["#b98b76", "#8fa3bf", "#b9a58c", "#93aea2"][i];
      el("rect", { x: x + 10, y: GROUND - 520, width: 22, height: 520, fill: "#6d6f86" }, market);
      el("rect", { x: x + 478, y: GROUND - 520, width: 22, height: 520, fill: "#6d6f86" }, market);
      standing(market, x + 250, GROUND - 40, { face: false });
      for (let s = 0; s < 5; s += 1) el("path", { d: `M${x + s * 102} ${GROUND - 540}h102l-12 110h-78z`, fill: s % 2 ? "#fff" : awn }, market);
      el("rect", { x, y: GROUND - 200, width: 510, height: 200, rx: 10, fill: "#b49b82" }, market);
      for (let f = 0; f < 6; f += 1) el("circle", { cx: x + 60 + f * 78, cy: GROUND - 220, r: 30, fill: pick(["#c99a84", "#d2bf95", "#a9bf96", "#c7a7a4"]) }, market);
    }
    /* a queue at the second stall: a norm everyone follows */
    for (let q = 0; q < 6; q += 1) standing(market, 5790 + 250 + q * 82 + 0, GROUND + 70 + q * 6, { face: false });
    /* stage with musicians */
    el("rect", { x: 7700, y: GROUND - 200, width: 740, height: 200, rx: 12, fill: "#3a3f6b" }, market);
    standing(market, 7860, GROUND - 200, { point: true });
    standing(market, 8180, GROUND - 200, {});
    el("circle", { cx: 8280, cy: GROUND - 280, r: 60, fill: "#b98b76" }, market);
    for (let i = 0; i < 18; i += 1) standing(market, between(5100, 7600), GROUND + between(90, 150), { face: false });

    /* Park picnic */
    const picnic = timedGroup(world, 0.35);
    el("rect", { x: -6600, y: GROUND - 10, width: 700, height: 26, rx: 8, fill: "#c9a99e" }, picnic);
    seated(picnic, -6450, GROUND - 2, { face: false });
    seated(picnic, -6130, GROUND - 2, { face: false });

    /* ============================================================ CAMERA */
    const K = [
      { x: -15, y: -95, w: 560 },
      { x: -15, y: -95, w: 390 },
      { x: 0, y: -125, w: 800 },
      { x: 200, y: -260, w: 2300 },
      { x: 200, y: -1300, w: 8800 },
      { x: 6400, y: -1550, w: 9200 },
      { x: 0, y: -3300, w: 16500 },
      { x: -15, y: -95, w: 390 },
    ];

    /* World-anchored labels: each names what has properties at that distance. */
    const CHIPS = [
      { s: [1, 7], x: -93, y: 44, t: "Skills", c: "person" },
      { s: [1, 7], x: 66, y: 50, t: "Preferences", c: "person" },
      { s: [1, 7], x: -78, y: -218, t: "Expectations", c: "person" },
      { s: [1, 7], x: 78, y: -112, t: "History", c: "person" },
      { s: [2], x: 196, y: -248, t: "Trust", c: "relations" },
      { s: [2], x: 90, y: -208, t: "Information", c: "relations" },
      { s: [2], x: -160, y: -90, t: "Reciprocity", c: "relations" },
      { s: [3], x: -10, y: -250, t: "Composition", c: "groups" },
      { s: [3], x: 915, y: -530, t: "Coordination", c: "groups" },
      { s: [3], x: -575, y: 70, t: "A shared task", c: "groups" },
      { s: [4], x: -2350, y: -900, t: "Rules", c: "institutions" },
      { s: [4], x: 200, y: -1060, t: "Roles", c: "institutions" },
      { s: [4], x: 760, y: -1800, t: "Authority", c: "institutions" },
      { s: [4], x: 2700, y: -1450, t: "Persistent practices", c: "institutions" },
      { s: [5], x: 6280, y: 380, t: "Norms", c: "culture" },
      { s: [5], x: 6725, y: -1350, t: "Shared meanings", c: "culture" },
      { s: [5], x: 8070, y: 160, t: "Practices", c: "culture" },
      { s: [5], x: 11800, y: -3000, t: "Variation within", c: "culture" },
      { s: [6], x: 3400, y: -1700, t: "Transmission", c: "time" },
      { s: [6], x: -2700, y: -1600, t: "Accumulated history", c: "time" },
      { s: [6], x: 10700, y: -6700, t: "Adaptation", c: "time" },
    ];
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const smooth = (t) => t * t * (3 - 2 * t);

    function camAt(a, b, u) {
      const w = Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * u);
      const k = Math.abs(b.w - a.w) > 1 ? (w - a.w) / (b.w - a.w) : u;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w };
    }

    let T = NOW;
    function applyTime(time) {
      T = time;
      timed.forEach((item) => {
        let k = clamp((time - item.born) / 0.05);
        if (item.die !== null) k = Math.min(k, clamp((item.die - time) / 0.05));
        k = smooth(k);
        if (k <= 0.001) {
          item.g.setAttribute("visibility", "hidden");
        } else {
          item.g.removeAttribute("visibility");
          item.g.setAttribute("transform", k >= 0.999 ? "" : `matrix(1 0 0 ${k.toFixed(3)} 0 ${(GROUND * (1 - k)).toFixed(1)})`);
        }
      });
      const sx = -20000 + 40000 * time;
      const sy = -7000 - 6500 * Math.sin(Math.PI * time);
      sun.setAttribute("cx", sx.toFixed(0));
      sun.setAttribute("cy", sy.toFixed(0));
      sunGlow.setAttribute("cx", sx.toFixed(0));
      sunGlow.setAttribute("cy", sy.toFixed(0));
    }

    function frame(cam) {
      svg.setAttribute("viewBox", `${(cam.x - cam.w / 2).toFixed(2)} ${(cam.y - cam.w / 2).toFixed(2)} ${cam.w.toFixed(2)} ${cam.w.toFixed(2)}`);
    }
    applyTime(NOW);
    return { K, CHIPS, GROUND, NOW, clamp, smooth, camAt, applyTime, frame, time: () => T };
  },
};
