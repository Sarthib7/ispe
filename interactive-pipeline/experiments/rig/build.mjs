import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "file:///Users/sarthiborkar/.agents/skills/anatomy/kit/iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "rig-fragment.html");
const EXPLAINER = "/Users/sarthiborkar/Desktop/ISPE/manufacturing-explainer.html";
const KIT_FILE = "/Users/sarthiborkar/.agents/skills/anatomy/kit/iso-kit.mjs";
const kitScript = () => readFileSync(KIT_FILE, "utf8").replace(/^export /gm, "");

const WIDTH = 650;
const HEIGHT = 390;
const BASE = { x: -155, y: -62, w: 310, d: 124, r: 8 };
const BASE_H = 10;
const FOOT_H = 4;
const STATIONS = [-95, 0, 95];
const GATE_X = [-56, 56];

const P = k.fitProjection(
  [
    ...k.boxCorners(BASE, -BASE_H - FOOT_H, 0),
    [-138, -42, 56],
    [138, -42, 56],
    [0, 40, 42],
  ],
  WIDTH,
  HEIGHT,
  { pad: 28, azimuth: 45, elevation: 31 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const box = (plan, z, h, tone = "mid", steps = 4, bevel = 0.5) => S(k.slabOf(plan, z, h, P, steps, bevel), { tone });
const cyl = (x, y, r, z, h, tone = "mid", steps = 28) => S(k.cylinder(x, y, r, z, h, P, steps), { tone });

function basePlate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, -BASE_H - FOOT_H, BASE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(BASE, 18))) {
    out.push(cyl(x, y, 5.8, -BASE_H - FOOT_H, 1.4, "lo"));
    out.push(cyl(x, y, 4.5, -BASE_H - FOOT_H + 1.4, FOOT_H - 1.4, "mid"));
  }
  out.push(S(k.slabOf(BASE, -BASE_H, BASE_H, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BASE, 4.6), 0, P), { tone: "lo" }));
  const screws = k.corners(BASE, 9);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 1.8, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.45 }));

  const strip = { x: -128, y: BASE.y + BASE.d - 13, w: 256, d: 6.2, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.55, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 5, strip.x + strip.w - 5, 5, 5, strip.y + 0.7, 0.55, [1.7, 3.1], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));

  for (const x of STATIONS) {
    const plate = { x: x - 15, y: -14, w: 30, d: 28, r: 2.4 };
    out.push(S(k.slabOf(plate, 0, 0.7, P, 4), { tone: "lo", crease: "none" }));
    out.push(L(k.planOutline(k.insetPlan(plate, 2.4), 0.7, P), { tone: "faint" }));
    out.push(D([at([x - 10, -9, 0.7]), at([x + 10, -9, 0.7]), at([x - 10, 9, 0.7]), at([x + 10, 9, 0.7])], { size: 0.34, tone: "lo" }));
  }
  return out.join("");
}

function rails() {
  const out = [];
  for (const y of [-8, 8]) {
    out.push(box({ x: -126, y: y - 2.1, w: 252, d: 4.2, r: 1 }, 0, 3, "mid", 3, 0.35));
    out.push(D([-119, -63, 0, 63, 119].map((x) => at([x, y, 3])), { size: 0.34 }));
  }
  for (const x of [-132, 132]) {
    out.push(box({ x: x - 3, y: -14, w: 6, d: 28, r: 1.2 }, 0, 7, "mid", 3, 0.45));
    out.push(D([at([x, -9, 7]), at([x, 9, 7])], { size: 0.42 }));
  }
  return out.join("");
}

function warehouseShelf() {
  const out = [];
  for (const x of [-137, -84]) {
    for (const y of [-45, -20]) {
      out.push(box({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.8 }, 0, 49, "mid", 3, 0.3));
    }
  }
  for (const z of [14, 30, 46]) {
    out.push(box({ x: -139, y: -46, w: 58, d: 28, r: 1.5 }, z, 2.2, "mid", 3, 0.35));
    out.push(D([at([-134, -41, z + 2.2]), at([-89, -41, z + 2.2])], { size: 0.35 }));
  }
  const bins = [
    [-132, -42, 16.2, 15, 11],
    [-112, -42, 16.2, 14, 11],
    [-130, -42, 32.2, 16, 10],
    [-108, -42, 32.2, 14, 10],
  ];
  for (const [x, y, z, w, d] of bins) {
    out.push(box({ x, y, w, d, r: 1.6 }, z, 8, "hi", 4, 0.45));
    out.push(L(k.planOutline(k.insetPlan({ x, y, w, d, r: 1.6 }, 2), z + 8, P), { tone: "faint" }));
  }
  return out.join("");
}

function machineBody(plan, height, tone = "hi") {
  const out = [];
  out.push(box(plan, 0, height, tone, 5, 0.8));
  out.push(L(k.sideSeam(plan, height - 5, P, 5), { tone: "faint" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 3.5), height, P), { tone: "faint" }));
  for (const [x, y] of k.corners(plan, 6)) out.push(D([at([x, y, height])], { size: 0.38 }));
  return out.join("");
}

function manufacturingMachine() {
  const out = [];
  const body = { x: -28, y: -49, w: 56, d: 30, r: 3 };
  out.push(machineBody(body, 38));
  const panel = { x: -19, y: -43, w: 23, d: 15, r: 1.8 };
  out.push(box(panel, 38, 1.2, "mid", 3, 0.3));
  out.push(D([at([-15, -38, 39.2]), at([-10, -38, 39.2]), at([-5, -38, 39.2])], { size: 0.55, tone: "hi" }));
  out.push(box({ x: 10, y: -40, w: 10, d: 12, r: 1.4 }, 38, 7, "mid", 3, 0.4));
  out.push(cyl(15, -34, 4, 45, 3.6, "mid"));
  out.push(L(k.knurl(15, -34, 4, 45, 48.6, 28, P), { tone: "lo" }));

  out.push(box({ x: -5, y: -23, w: 10, d: 13, r: 1.2 }, 27, 9, "mid", 3, 0.4));
  out.push(box({ x: -4, y: -12, w: 8, d: 13, r: 1 }, 31, 5, "mid", 3, 0.35));
  out.push(cyl(0, -1.5, 3.2, 22, 9, "mid"));
  out.push(cyl(0, -1.5, 2.1, 18.5, 3.5, "hi"));
  return out.join("");
}

function qualityAnalyzer() {
  const out = [];
  const body = { x: 78, y: -48, w: 57, d: 30, r: 3 };
  out.push(machineBody(body, 34));
  out.push(box({ x: 89, y: -43, w: 26, d: 14, r: 1.8 }, 34, 1.2, "mid", 3, 0.3));
  out.push(D([at([94, -37, 35.2]), at([99, -37, 35.2]), at([104, -37, 35.2])], { size: 0.55, tone: "hi" }));
  out.push(box({ x: 93, y: -22, w: 22, d: 17, r: 1.5 }, 8, 6, "mid", 3, 0.4));
  out.push(L(k.planOutline(k.insetPlan({ x: 96, y: -19, w: 16, d: 11, r: 1 }, 1.7), 14, P), { tone: "lo" }));
  out.push(cyl(119, -28, 5.8, 34, 4.2, "mid", 32));
  out.push(L(k.knurl(119, -28, 5.8, 34, 38.2, 32, P), { tone: "lo" }));
  return out.join("");
}

function gatesAndScanners() {
  const out = [];
  for (const [index, x] of GATE_X.entries()) {
    for (const y of [-17, 17]) {
      out.push(box({ x: x - 2.6, y: y - 2.6, w: 5.2, d: 5.2, r: 1 }, 0, 43, "mid", 3, 0.35));
      out.push(cyl(x, y, 3.8, 43, 2.4, "mid"));
    }
    out.push(box({ x: x - 3.2, y: -19, w: 6.4, d: 38, r: 1.4 }, 42, 5.5, "mid", 3, 0.45));
    out.push(box({ x: x - 4.8, y: -5.5, w: 9.6, d: 11, r: 1.4 }, 31, 8, "hi", 3, 0.45));
    const lens = at([x, 0, 31]);
    out.push(`<circle class="scan-lens" data-scan="${index}" cx="${lens[0].toFixed(1)}" cy="${lens[1].toFixed(1)}" r="2.2"/>`);
    out.push(L(k.rise([x, 0, 0], 5, 30, P), { tone: "lit", dotted: true, className: "scan-beam" }));
    out.push(D([at([x - 2.8, -4, 39]), at([x + 2.8, -4, 39])], { size: 0.38 }));
  }
  return out.join("");
}

function consoleRig() {
  const out = [];
  out.push(box({ x: -18, y: 35, w: 36, d: 19, r: 2.5 }, 0, 15, "mid", 4, 0.55));
  out.push(L(k.sideSeam({ x: -18, y: 35, w: 36, d: 19, r: 2.5 }, 10, P, 4), { tone: "faint" }));
  out.push(box({ x: -14, y: 37, w: 28, d: 4, r: 1 }, 15, 20, "mid", 3, 0.35));
  out.push(box({ x: -11, y: 37.8, w: 22, d: 1.6, r: 0.6 }, 19, 12, "hi", 2, 0.2));
  const lights = [
    [-7, 39.6, 29, "blue"],
    [0, 39.6, 29, "green"],
    [7, 39.6, 29, "red"],
  ];
  for (const [x, y, z, name] of lights) {
    const p = at([x, y, z]);
    out.push(`<circle class="console-light" data-light="${name}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.7"/>`);
  }
  out.push(D([at([-8, 45, 15]), at([0, 45, 15]), at([8, 45, 15])], { size: 0.55, tone: "hi" }));
  out.push(cyl(13, 47, 3.4, 15, 3, "mid"));
  out.push(L(k.knurl(13, 47, 3.4, 15, 18, 24, P), { tone: "lo" }));
  return out.join("");
}

function shuttle() {
  const out = [];
  for (const x of [-11, 11]) {
    for (const y of [-8, 8]) {
      out.push(cyl(x, y, 3.1, 1.5, 3, "lo", 20));
    }
  }
  out.push(box({ x: -16, y: -13, w: 32, d: 26, r: 3 }, 4, 5, "mid", 5, 0.55));
  out.push(L(k.planOutline(k.insetPlan({ x: -16, y: -13, w: 32, d: 26, r: 3 }, 2.4), 9, P), { tone: "faint" }));
  out.push(D([at([-12, -9, 9]), at([12, -9, 9]), at([-12, 9, 9]), at([12, 9, 9])], { size: 0.42 }));

  const tote = [];
  tote.push(box({ x: -13, y: -9, w: 14, d: 18, r: 1.5 }, 9, 1.2, "hi", 3, 0.25));
  tote.push(box({ x: -13, y: -9, w: 14, d: 1.6, r: 0.6 }, 10, 7, "hi", 2, 0.2));
  tote.push(box({ x: -13, y: 7.4, w: 14, d: 1.6, r: 0.6 }, 10, 7, "hi", 2, 0.2));
  tote.push(box({ x: -13, y: -9, w: 1.6, d: 18, r: 0.6 }, 10, 7, "hi", 2, 0.2));
  tote.push(box({ x: -0.6, y: -9, w: 1.6, d: 18, r: 0.6 }, 10, 7, "hi", 2, 0.2));
  tote.push(L(k.lineOnTop([-10, -4], [-4, -4], 10.4, P), { tone: "lo", free: true }));
  tote.push(L(k.lineOnTop([-10, 0], [-5, 0], 10.4, P), { tone: "lo", free: true }));

  const sample = [];
  sample.push(box({ x: 3, y: -8, w: 10, d: 16, r: 1.5 }, 9, 2.2, "mid", 3, 0.3));
  sample.push(L(k.planOutline(k.insetPlan({ x: 3, y: -8, w: 10, d: 16, r: 1.5 }, 1.7), 11.2, P), { tone: "faint" }));
  sample.push(cyl(8, 0, 3.1, 11.2, 10, "hi", 32));
  sample.push(cyl(8, 0, 3.6, 21.2, 2.6, "lit", 32));
  sample.push(L(k.sideArc(8, 0, 3.1, 18.5, P, 20), { tone: "faint" }));
  sample.push(D([at([8, 0, 23.8])], { size: 0.5, tone: "hi" }));

  out.push(`<g data-part="material-cargo">${tote.join("")}</g>`);
  out.push(`<g data-part="sample-cargo">${sample.join("")}</g>`);
  return `<g data-part="shuttle">${out.join("")}</g>`;
}

function wireflow() {
  const out = [];
  const points = [
    [-104, 22, 1.2],
    [-56, 22, 1.2],
    [0, 22, 1.2],
    [56, 22, 1.2],
    [104, 22, 1.2],
  ];
  for (let i = 0; i < points.length - 1; i++) {
    out.push(L(k.segment(points[i], points[i + 1], P), { tone: "faint", flow: true, className: "event-flow" }));
  }
  for (const p of points) out.push(D([at(p)], { size: 0.6, tone: "mid", pulse: true }));
  return out.join("");
}

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "A small pharmaceutical handover test rig. A shuttle carries a material tote and a sample vial between warehouse, manufacturing, and quality stations while scanners record each handover.",
  body: [basePlate(), warehouseShelf(), manufacturingMachine(), qualityAnalyzer(), gatesAndScanners(), rails(), wireflow(), consoleRig(), shuttle()].join(""),
});

const plate = k.plateHtml({
  fig: "Fig 1",
  title: "Handover test rig",
  hint: "Hover or use arrow keys",
  readout: "warehouse.staged · line-side demand open",
  keys: [
    { mark: "lit", label: "Sample vial: the object that must stay traceable" },
    { mark: "dotted", label: "Scanner beam: automatic verification point" },
    { mark: "dim", label: "Moving shuttle: warehouse, line, and laboratory transfer" },
  ],
  caption:
    "A physical model of the manufacturing flow. The shuttle carries inbound material to the line, then carries the sealed sample to quality. Each gate scan creates an event. Each station confirms or rejects the handover.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Handover test rig: arrow keys move the shuttle between warehouse, manufacturing, and quality" aria-valuemin="0" aria-valuemax="2" aria-valuenow="1">${svg}</div>`,
});

const live = `
const stage = document.querySelector(".iso-stage");
const shuttleEl = document.querySelector('[data-part="shuttle"]');
const materialEl = document.querySelector('[data-part="material-cargo"]');
const sampleEl = document.querySelector('[data-part="sample-cargo"]');
const readout = document.querySelector("[data-readout]");
const lenses = [...document.querySelectorAll(".scan-lens")];
const lights = Object.fromEntries([...document.querySelectorAll(".console-light")].map((el) => [el.dataset.light, el]));
const stops = ${JSON.stringify(STATIONS)};
const projection = ${JSON.stringify(P)};
let target = stops[0];
let x = stops[0];
let stopIndex = 0;
let last = performance.now();
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const follow = (current, goal, dt, seconds) => current + (goal - current) * (1 - Math.exp(-dt / seconds));
function phase(value) {
  if (Math.abs(value - stops[0]) < 8) return ["warehouse.staged", "material tote waiting for release", "tote waiting"];
  if (value < -58) return ["material.in_transit", "warehouse to manufacturing", "to line"];
  if (Math.abs(value - stops[1]) < 9) return ["handover.accepted", "line_1.filler_1.infeed_1", "line infeed"];
  if (value < 54) return ["sample.sealed", "waiting for quality pickup", "await pickup"];
  if (Math.abs(value - stops[2]) < 9) return ["sample.received", "qc_receiving.bench_1", "qc bench"];
  return ["sample.in_transit", "manufacturing to quality", "to qc"];
}
function draw(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  x = follow(x, target, dt, 0.42);
  shuttleEl.setAttribute("transform", translateAlong(projection, [x, 0, 0]));
  const [state, detail, compactDetail] = phase(x);
  readout.textContent = state + " · " + (innerWidth < 560 ? compactDetail : detail);
  const inbound = x < 2;
  materialEl.style.opacity = inbound ? "1" : "0.16";
  sampleEl.style.opacity = inbound ? "0.2" : "1";
  lenses.forEach((el, index) => {
    const near = Math.abs(x - ${JSON.stringify(GATE_X)}[index]) < 10;
    el.classList.toggle("is-on", near);
  });
  lights.blue.classList.toggle("is-on", x < -58);
  lights.green.classList.toggle("is-on", Math.abs(x) < 10 || Math.abs(x - stops[2]) < 10);
  lights.red.classList.toggle("is-on", Math.abs(x - stops[1]) < 10 && inbound);
  stage.setAttribute("aria-valuenow", String(stops.reduce((best, stop, index) => Math.abs(stop - x) < Math.abs(stops[best] - x) ? index : best, 0)));
  requestAnimationFrame(draw);
}
function steerTo(index) {
  stopIndex = clamp(index, 0, stops.length - 1);
  target = stops[stopIndex];
}
stage.addEventListener("pointermove", (event) => {
  const box = stage.getBoundingClientRect();
  const share = clamp((event.clientX - box.left) / box.width, 0, 1);
  target = stops[0] + share * (stops[2] - stops[0]);
});
stage.addEventListener("pointerleave", () => steerTo(stopIndex));
stage.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Home") steerTo(0);
  else if (event.key === "End") steerTo(2);
  else steerTo(stopIndex + (event.key === "ArrowRight" ? 1 : -1));
});
requestAnimationFrame(draw);
`;

const inlineScript = (kitScript() + "\n" + live).replace(/<\/(script)/gi, "<\\/$1");

const fragment = `<style>
${k.ISO_CSS}
.anatomy-rig .iso-figure{margin:0}
.anatomy-rig .iso-plate{border-radius:18px;box-shadow:var(--anatomy-lift)}
.anatomy-rig .iso-stage{outline:none}
.anatomy-rig .iso-stage:focus-visible{box-shadow:0 0 0 2px var(--anatomy-blue);border-radius:12px}
.scan-lens{fill:var(--anatomy-lo);stroke:none;opacity:.45;transition:opacity .2s,fill .2s}
.scan-lens.is-on{fill:var(--anatomy-lit);opacity:1}
.console-light{fill:var(--anatomy-lo);stroke:none;opacity:.35;transition:opacity .2s,fill .2s}
.console-light[data-light="blue"].is-on{fill:var(--anatomy-blue);opacity:1}
.console-light[data-light="green"].is-on{fill:var(--anatomy-green);opacity:1}
.console-light[data-light="red"].is-on{fill:var(--anatomy-red);opacity:1}
[data-part="material-cargo"],[data-part="sample-cargo"]{transition:opacity .35s var(--anatomy-ease)}
@media (max-width:560px){.anatomy-rig .iso-svg{width:112%;margin-left:-6%!important}.anatomy-rig .iso-plate{overflow:hidden}}
</style>
<div class="iso anatomy-rig" data-theme="light">${plate}</div>
<script type="module">${inlineScript}</script>`;

writeFileSync(OUT, fragment);

const source = readFileSync(EXPLAINER, "utf8");
const start = "<!-- ANATOMY_RIG_START -->";
const end = "<!-- ANATOMY_RIG_END -->";
if (!source.includes(start) || !source.includes(end)) {
  console.log("fragment written; explainer markers not present");
} else {
  const before = source.slice(0, source.indexOf(start));
  const after = source.slice(source.indexOf(end) + end.length);
  const section = `${start}
<section id="live-rig" aria-labelledby="live-rig-title">
  <div class="section-head">
    <div>
      <span class="kicker">Interactive model</span>
      <h2 id="live-rig-title">Watch one handover happen</h2>
    </div>
    <p>This machine is a small physical model of the proposed flow. Move the pointer across it. Use the arrow keys for exact station stops.</p>
  </div>
  ${fragment}
  <div class="grid-3 rig-guide">
    <article class="card card-pad">
      <h3>1. Material enters</h3>
      <p>The left station is the warehouse handoff. The tote represents released material. The first scanner gate starts the manufacturing custody record.</p>
    </article>
    <article class="card card-pad">
      <h3>2. Manufacturing accepts</h3>
      <p>The middle station is the line. The system compares material, batch, quantity, and destination with the production order. Acceptance creates proof.</p>
    </article>
    <article class="card card-pad">
      <h3>3. Sample leaves</h3>
      <p>The vial represents a sealed sample. The second gate records departure. The right station represents quality receipt and result feedback.</p>
    </article>
  </div>
  <div class="callout">
    <strong>Important distinction.</strong> The robot moves the object. The orchestrator moves the work. MES, WMS, and LIMS remain the systems of record.
  </div>
</section>
${end}`;
  writeFileSync(EXPLAINER, before + section + after);
  console.log("embedded anatomy rig in explainer");
}
console.log("wrote", OUT);
