import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "file:///Users/sarthiborkar/.agents/skills/anatomy/kit/iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "index.html");
const KIT_FILE = "/Users/sarthiborkar/.agents/skills/anatomy/kit/iso-kit.mjs";
const kitScript = () => readFileSync(KIT_FILE, "utf8").replace(/^export /gm, "");

const WIDTH = 1100;
const HEIGHT = 620;
const PLATE = { x: -460, y: -74, w: 920, d: 166, r: 12 };
const PLATE_H = 11;
const FOOT_H = 5;

// Shuttle x position per step (10 steps, indices 0..9).
const STOPS = [-300, -300, -190, -190, -100, -100, 115, 262, 315, -300];

const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    [-300, -40, 60],
    [2, -34, 64],
    [155, -30, 48],
    [320, -30, 44],
    [-190, 0, 40],
    [-396, 46, 38],
  ],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 45, elevation: 31 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const slab = (plan, z, h, tone = "mid", options = {}) =>
  S(k.slabOf(plan, z, h, P, options.steps ?? 5, options.bevel ?? 0.5), { tone, crease: options.crease ?? "faint", lit: options.lit ?? false, inner: options.inner ?? "" });
const cyl = (x, y, r, z, h, tone = "mid", options = {}) =>
  S(k.cylinder(x, y, r, z, h, P, options.steps ?? 28, options.bevel ?? 0), { tone, crease: options.crease ?? "faint", lit: options.lit ?? false });
const station = (name, body) => `<g class="station" data-station="${name}">${Array.isArray(body) ? body.join("") : body}</g>`;
const pilot = (point, color = "green", size = 1.5) => {
  const [x, y] = at(point);
  return `<circle class="pilot pilot-${color}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size}"/>`;
};
const labelOnTop = (x, y, z, text, size = 2.4) =>
  k.faceTextSvg(k.topMatrix([x, y], z, P, "x"), text, { size, tone: "mid", anchor: "middle" });
const dynamicTextOnTop = (x, y, z, text, size, name) => {
  const transform = k.topMatrix([x, y], z, P, "x");
  return `<text class="iso-face-text screen-text" data-screen="${name}" transform="${transform}" font-size="${size}" text-anchor="middle">${escapeHtml(text)}</text>`;
};
const screenWell = (plan, z) => `<path class="screen-well" d="${k.planOutline(plan, z, P, 5)}"/>`;
const frontPlane = (y) => k.sideMatrix([0, y], 0, P, "left");
const flatRect = (x0, z0, x1, z1, r, steps = 5) =>
  k.pathOf(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps).map(([x, z]) => [x, -z]), true);
const faceScreen = (y, x0, z0, x1, z1, text = "", size = 4) =>
  `<g transform="${frontPlane(y)}"><path class="screen-well" d="${flatRect(x0, z0, x1, z1, Math.min(2, (z1 - z0) / 4))}"/>${text ? `<text class="screen-text-face" x="${x0 + 2.5}" y="${-(z0 + (z1 - z0) * 0.62)}" font-size="${size}">${escapeHtml(text)}</text>` : ""}</g>`;
const faceSlots = (y, slots) =>
  `<g transform="${frontPlane(y)}">${slots.map(([x0, z0, x1, z1, r]) => `<path class="iso-line" data-tone="faint" d="${flatRect(x0, z0, x1, z1, r)}"/>`).join("")}</g>`;
const cornerDots = (plan, z, inset = 5, size = 0.42) =>
  D(k.corners(plan, inset).map(([x, y]) => at([x, y, z])), { size });

// ---------------------------------------------------------------- base plate
function basePlate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 26))) {
    out.push(cyl(x, y, 6.6, -PLATE_H - FOOT_H, 1.6, "lo", { steps: 20 }));
    out.push(cyl(x, y, 5.1, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, "mid", { steps: 20 }));
  }
  out.push(slab(PLATE, -PLATE_H, PLATE_H, "mid", { steps: 9, bevel: 1.5 }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5.5), 0, P, 9), { tone: "lo" }));
  const screws = k.corners(PLATE, 11);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.1, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  const strip = { x: -430, y: 80, w: 860, d: 6.4, r: 1 };
  out.push(slab(strip, 0, 0.6, "lo", { steps: 3, bevel: 0, crease: "none" }));
  const ticks = k.topTicks(strip.x + 6, strip.x + strip.w - 6, 10, 5, strip.y + 0.8, 0.6, [1.6, 3.1], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  return out.join("");
}

function zoneTiles() {
  const zones = [
    { plan: { x: -440, y: 24, w: 96, d: 44, r: 5 }, text: "A1 CONTROL" },
    { plan: { x: -382, y: -64, w: 146, d: 82, r: 5 }, text: "WMS" },
    { plan: { x: -224, y: -34, w: 70, d: 60, r: 5 }, text: "AIRLOCK" },
    { plan: { x: -142, y: -20, w: 88, d: 82, r: 5 }, text: "DISPENSE" },
    { plan: { x: -24, y: -60, w: 88, d: 76, r: 5 }, text: "GRANULATE" },
    { plan: { x: 68, y: -56, w: 124, d: 74, r: 5 }, text: "COMPRESS" },
    { plan: { x: 196, y: -8, w: 60, d: 64, r: 5 }, text: "IPC" },
    { plan: { x: 280, y: -58, w: 80, d: 72, r: 5 }, text: "QC LIMS" },
  ];
  const out = [];
  for (const { plan, text } of zones) {
    out.push(slab(plan, 0, 0.4, "lo", { steps: 6, bevel: 0.2, crease: "none" }));
    out.push(L(k.planOutline(k.insetPlan(plan, 3.5), 0.4, P, 6), { tone: "faint" }));
    out.push(labelOnTop(plan.x + plan.w / 2, plan.y + plan.d - 7, 0.5, text, 2.1));
    out.push(cornerDots(plan, 0.45, 6, 0.3));
  }
  return out.join("");
}

function cableTray() {
  const out = [];
  out.push(slab({ x: -380, y: -68.5, w: 736, d: 4.6, r: 1 }, 0.4, 1.3, "lo", { steps: 2, bevel: 0.15, crease: "none" }));
  for (const x of [-300, -100, 2, 115, 225, 320]) {
    out.push(slab({ x: x - 1.6, y: -68.5, w: 3.2, d: 8, r: 0.8 }, 0.4, 2, "mid", { steps: 2, bevel: 0.2 }));
  }
  const drops = [
    [-396, 28],
    [-309, -14],
    [-190, -20],
    [-100, -18],
    [30, -22],
    [158, -18],
    [225, -18],
    [320, -18],
  ];
  for (const [x, y1] of drops) {
    out.push(L(k.segment([x, -64, 1.1], [x, y1, 1.1], P), { tone: "faint", flow: true }));
  }
  return out.join("");
}

// ---------------------------------------------------------------- bed dressing: staging pallets + charge dock
function dressing() {
  const out = [];
  // staged pallets in front of the rack
  for (const [x, y, w, d] of [[-336, 32, 28, 22], [-296, 28, 24, 18]]) {
    out.push(slab({ x, y, w, d, r: 1 }, 0, 2, "mid", { steps: 3, bevel: 0.3 }));
    out.push(L(k.lineOnTop([x + 2, y + d / 2], [x + w - 2, y + d / 2], 2.1, P), { tone: "lo", free: true }));
    const tote = { x: x + 3, y: y + 3, w: w - 6, d: d - 6, r: 1.4 };
    out.push(slab(tote, 2, 8, "hi", { steps: 3, bevel: 0.4, crease: "lo" }));
    out.push(L(k.planOutline(k.insetPlan(tote, 1.8), 10, P, 3), { tone: "faint" }));
  }
  // shuttle charge dock pad with posts
  out.push(slab({ x: -262, y: 24, w: 30, d: 18, r: 1.6 }, 0, 1.1, "lo", { steps: 3, bevel: 0.2, crease: "none" }));
  out.push(L(k.ring(-247, 33, 5.5, 1.2, P, 24), { tone: "mid" }));
  out.push(D([at([-256, 28, 1.3]), at([-238, 28, 1.3])], { size: 0.5, tone: "hi" }));
  out.push(slab({ x: -236, y: 26, w: 3.4, d: 3.4, r: 0.7 }, 0, 9, "mid", { steps: 2, bevel: 0.25 }));
  out.push(pilot([-234.3, 27.7, 9.6], "green", 1.2));
  return out.join("");
}

// ---------------------------------------------------------------- lane rails
function laneRails() {
  const out = [];
  for (const y of [-7.5, 7.5]) {
    out.push(slab({ x: -386, y: y - 1.4, w: 766, d: 2.8, r: 0.9 }, 0.4, 2.2, "mid", { steps: 2, bevel: 0.25 }));
  }
  for (let x = -378; x <= 374; x += 26) {
    out.push(slab({ x: x - 1, y: -9.6, w: 2, d: 19.2, r: 0.5 }, 0.3, 0.8, "lo", { steps: 2, bevel: 0, crease: "none" }));
  }
  for (const x of [-388, 382]) {
    out.push(slab({ x: x - 2.2, y: -11, w: 4.4, d: 22, r: 1 }, 0.5, 5, "mid", { steps: 3, bevel: 0.35 }));
    out.push(D([at([x, -6, 5.5]), at([x, 6, 5.5])], { size: 0.42 }));
  }
  return out.join("");
}

// ---------------------------------------------------------------- 1. Architecture One console
function consoleStation() {
  const out = [];
  const desk = { x: -428, y: 30, w: 62, d: 32, r: 3 };
  out.push(slab(desk, 0, 15, "mid", { steps: 5, bevel: 0.7, inner: L(k.sideSeam(desk, 9, P, 5), { tone: "faint" }) }));
  // upright monitor
  out.push(slab({ x: -420, y: 33, w: 44, d: 5, r: 1.2 }, 15, 21, "mid", { steps: 3, bevel: 0.4 }));
  out.push(faceScreen(38.2, -416, 19, -382, 33, "A1", 4.6));
  const lights = [
    [-412, 35.2, "blue"],
    [-404, 35.2, "green"],
    [-396, 35.2, "red"],
  ];
  for (const [x, z, name] of lights) {
    const p = at([x, 34.5, z]);
    out.push(`<circle class="console-light" data-light="${name}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.7"/>`);
  }
  // desk surface: order screen with dynamic text + knob + keys
  const pad = { x: -414, y: 44, w: 34, d: 13, r: 1.8 };
  out.push(screenWell(pad, 15.15));
  out.push(dynamicTextOnTop(pad.x + pad.w / 2, pad.y + 6.5, 15.3, "ORDER 1042", 2.5, "console"));
  out.push(cyl(-374, 52, 3.4, 15, 2.8, "mid", { steps: 24 }));
  out.push(L(k.knurl(-374, 52, 3.4, 15, 17.8, 24, P), { tone: "lo" }));
  out.push(D(k.dotGrid(-412, 58.5, 8, 1, 4.6, 15.1, P), { size: 0.55, tone: "mid" }));
  out.push(cornerDots(desk, 15, 5, 0.4));
  out.push(labelOnTop(-397, 31.5, 0.8, "ARCHITECTURE ONE", 2));
  return station("console", out.join(""));
}

// ---------------------------------------------------------------- 2. WMS rack
function rackStation() {
  const out = [];
  const x0 = -368, x1 = -250, y0 = -58, y1 = -16;
  for (const x of [x0, x1]) {
    for (const y of [y0, y1]) {
      out.push(slab({ x: x - 1.8, y: y - 1.8, w: 3.6, d: 3.6, r: 0.7 }, 0, 56, "mid", { steps: 2, bevel: 0.25 }));
      out.push(D([at([x, y, 56])], { size: 0.5 }));
    }
  }
  for (const z of [12, 32, 52]) {
    out.push(slab({ x: x0 - 4, y: y0 - 3, w: x1 - x0 + 8, d: y1 - y0 + 6, r: 1.5 }, z, 2, "mid", { steps: 3, bevel: 0.3 }));
  }
  const bins = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      bins.push([-362 + col * 28, -52 + row * 21, row === 0 ? 14 : 34]);
    }
  }
  for (const [x, y, z] of bins) {
    const plan = { x, y, w: 22, d: 15, r: 1.6 };
    out.push(slab(plan, z, 8.5, "hi", { steps: 3, bevel: 0.35, crease: "lo" }));
    out.push(L(k.planOutline(k.insetPlan(plan, 2), z + 8.5, P, 3), { tone: "faint" }));
    out.push(L(k.lineOnTop([x + 4, y + 2.6], [x + 18, y + 2.6], z + 8.6, P), { tone: "lo", free: true }));
  }
  // pick-face scanner at lane edge of rack
  out.push(slab({ x: -312, y: -13, w: 6, d: 5, r: 1 }, 0, 26, "mid", { steps: 3, bevel: 0.3 }));
  out.push(slab({ x: -313, y: -13, w: 8, d: 8, r: 1.2 }, 26, 3.4, "hi", { steps: 3, bevel: 0.3 }));
  const lens = at([-309, -9, 24]);
  out.push(`<circle class="scan-lens" data-scanx="-300" cx="${lens[0].toFixed(1)}" cy="${lens[1].toFixed(1)}" r="2"/>`);
  out.push(L(k.rise([-309, -8], 3, 23, P), { tone: "lit", dotted: true, className: "scan-beam" }));
  out.push(pilot([-252, -14, 57.5], "green", 1.6));
  out.push(pilot([-258, -14, 57.5], "blue", 1.6));
  out.push(labelOnTop(-310, -55, 54.2, "WMS RACK", 2.2));
  return station("rack", out.join(""));
}

// ---------------------------------------------------------------- 4. Material airlock
function airlockBack() {
  const out = [];
  // rear posts + rear wall panel
  for (const x of [-208, -172]) {
    out.push(slab({ x: x - 2.6, y: -22, w: 5.2, d: 5.2, r: 1 }, 0, 34, "mid", { steps: 3, bevel: 0.35 }));
  }
  out.push(slab({ x: -212, y: -22.5, w: 44, d: 3, r: 1 }, 2, 28, "mid", { steps: 3, bevel: 0.3, crease: "faint" }));
  out.push(D([at([-206, -19, 31]), at([-174, -19, 31])], { size: 0.4 }));
  // roof spanning both portals
  out.push(slab({ x: -215, y: -24, w: 50, d: 48, r: 2 }, 33, 3.6, "mid", { steps: 4, bevel: 0.5 }));
  out.push(L(k.planOutline(k.insetPlan({ x: -215, y: -24, w: 50, d: 48, r: 2 }, 3), 36.6, P, 4), { tone: "faint" }));
  // interlock lamps on roof
  out.push(pilot([-200, -12, 37.4], "red", 1.6));
  out.push(pilot([-192, -12, 37.4], "green", 1.6));
  out.push(pilot([-184, -12, 37.4], "blue", 1.6));
  out.push(labelOnTop(-190, 2, 36.8, "AIRLOCK", 2.2));
  return station("airlock", out.join(""));
}

function airlockFront() {
  // front posts + door slabs drawn after the shuttle so they occlude it
  const out = [];
  for (const x of [-208, -172]) {
    out.push(slab({ x: x - 2.6, y: 17, w: 5.2, d: 5.2, r: 1 }, 0, 34, "mid", { steps: 3, bevel: 0.35 }));
    out.push(cyl(x, 19.6, 3.6, 34, 2.2, "mid", { steps: 20 }));
  }
  // lintel beams on the front face of each portal
  for (const [x, tag] of [[-208, "outer"], [-172, "inner"]]) {
    out.push(slab({ x: x - 3, y: -20, w: 6, d: 40, r: 1.2 }, 30.5, 3.5, "mid", { steps: 3, bevel: 0.4 }));
    // door slab: hangs in the portal, slides up when open
    const door = [];
    door.push(slab({ x: x - 1.4, y: -15, w: 2.8, d: 30, r: 0.8 }, 4, 24, "hi", { steps: 3, bevel: 0.3, crease: "lo" }));
    door.push(L(k.lineOnTop([x, -12], [x, 12], 28.2, P), { tone: "faint", free: true }));
    door.push(D([at([x, -11, 7]), at([x, 11, 7])], { size: 0.5, tone: "lo" }));
    out.push(`<g data-door="${tag}">${door.join("")}</g>`);
  }
  return `<g class="station-front" data-station-front="airlock">${out.join("")}</g>`;
}

// ---------------------------------------------------------------- 5. Dispensing scale
function scaleStation() {
  const out = [];
  // bench on the front side of the lane
  const bench = { x: -132, y: 24, w: 64, d: 32, r: 3 };
  out.push(slab(bench, 0, 22, "hi", { steps: 5, bevel: 0.8, inner: L(k.sideSeam(bench, 15, P, 5), { tone: "faint" }) }));
  out.push(cornerDots(bench, 22, 6, 0.4));
  // weighing pan on bench
  out.push(cyl(-114, 36, 8.5, 22, 2.2, "mid", { steps: 32, bevel: 0.3 }));
  out.push(L(k.ring(-114, 36, 6.2, 24.2, P, 32), { tone: "lo" }));
  out.push(D([at([-114, 36, 24.4])], { size: 0.6, tone: "hi" }));
  // weight display
  const pad = { x: -98, y: 28, w: 24, d: 12, r: 1.6 };
  out.push(screenWell(pad, 22.15));
  out.push(dynamicTextOnTop(pad.x + pad.w / 2, pad.y + 6, 22.3, "--.-- kg", 2.3, "scale"));
  // scanner arch over the lane at x -100
  for (const y of [-15, 15]) {
    out.push(slab({ x: -102.6, y: y - 2.4, w: 5.2, d: 4.8, r: 1 }, 0, 30, "mid", { steps: 3, bevel: 0.3 }));
  }
  out.push(slab({ x: -104, y: -17, w: 8, d: 34, r: 1.4 }, 29, 4.6, "mid", { steps: 3, bevel: 0.4 }));
  const lens = at([-100, 0, 28.6]);
  out.push(`<circle class="scan-lens" data-scanx="-100" cx="${lens[0].toFixed(1)}" cy="${lens[1].toFixed(1)}" r="2.2"/>`);
  out.push(L(k.rise([-100, 0], 4, 28, P), { tone: "lit", dotted: true, className: "scan-beam" }));
  out.push(pilot([-126, 30, 23], "green", 1.5));
  out.push(pilot([-126, 36, 23], "blue", 1.5));
  out.push(labelOnTop(-100, 48, 22.3, "DISPENSE SCALE", 2));
  return station("scale", out.join(""));
}

// ---------------------------------------------------------------- 6. Granulation vessel
function granulationStation() {
  const out = [];
  // vessel body
  out.push(cyl(2, -34, 20, 0, 42, "hi", { steps: 44, bevel: 0.8, crease: "lo" }));
  out.push(L(k.ring(2, -34, 20, 14, P, 44), { tone: "faint" }));
  out.push(L(k.sideArc(2, -34, 20, 20, P, 26), { tone: "faint" }));
  // lid + rim knurl
  out.push(cyl(2, -34, 21, 42, 3.6, "mid", { steps: 44, bevel: 0.4 }));
  out.push(L(k.knurl(2, -34, 21, 42, 45.6, 40, P), { tone: "lo" }));
  // agitator motor on top
  out.push(cyl(2, -34, 6.5, 45.6, 9, "mid", { steps: 28, bevel: 0.4 }));
  out.push(cyl(2, -34, 3.2, 54.6, 2.6, "hi", { steps: 20 }));
  out.push(D([at([2, -34, 57.2])], { size: 0.55, tone: "hi" }));
  // spray nozzle pipe over the lid
  out.push(slab({ x: -20, y: -36.5, w: 18, d: 3.4, r: 1 }, 48, 2.6, "mid", { steps: 2, bevel: 0.25 }));
  out.push(cyl(-21, -34.8, 2.6, 45, 5.5, "mid", { steps: 16 }));
  out.push(L(k.rise([-13, -34.8], 45.6, 48, P), { tone: "lo" }));
  // sight glass ring on the vessel shoulder
  out.push(L(k.sideArc(2, -34, 20.3, 34, P, 22), { tone: "lo" }));
  // control panel beside the vessel
  const panel = { x: 28, y: -48, w: 30, d: 26, r: 2.4 };
  out.push(slab(panel, 0, 30, "mid", { steps: 4, bevel: 0.6, inner: L(k.sideSeam(panel, 20, P, 4), { tone: "faint" }) }));
  const pad = { x: 32, y: -44, w: 22, d: 11, r: 1.4 };
  out.push(screenWell(pad, 30.15));
  out.push(dynamicTextOnTop(pad.x + pad.w / 2, pad.y + 5.5, 30.3, "IDLE", 2.1, "gran"));
  // indicator rows: torque, spray, temperature, moisture
  const rows = [
    [36, "blue"],
    [42, "green"],
    [48, "green"],
    [54, "red"],
  ];
  for (const [x, color] of rows) {
    const p = at([x - 2, -24.5, 30.4]);
    out.push(`<circle class="pilot pilot-${color}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.3"/>`);
  }
  out.push(D(k.dotGrid(33, -29, 5, 1, 5, 30.3, P), { size: 0.42, tone: "lo" }));
  out.push(pilot([2, -15, 43], "blue", 1.6));
  out.push(labelOnTop(2, -22, 46, "GRANULATOR", 2.1));
  return station("granulation", out.join(""));
}

// ---------------------------------------------------------------- 7. Blender and compression press
function blenderPressStation() {
  const out = [];
  // blender: rotation frame + bin
  for (const x of [76, 114]) {
    out.push(slab({ x: x - 2.4, y: -44, w: 4.8, d: 4.8, r: 0.9 }, 0, 24, "mid", { steps: 3, bevel: 0.3 }));
    out.push(slab({ x: x - 2.4, y: -22, w: 4.8, d: 4.8, r: 0.9 }, 0, 24, "mid", { steps: 3, bevel: 0.3 }));
  }
  out.push(L(k.sideRing([76, -33, 15], 6.5, "x", P, 22), { tone: "mid" }));
  out.push(L(k.sideRing([114, -33, 15], 6.5, "x", P, 22), { tone: "mid" }));
  const bin = { x: 80, y: -42, w: 30, d: 18, r: 2 };
  out.push(slab(bin, 8, 15, "hi", { steps: 4, bevel: 0.5, crease: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(bin, 2.4), 23, P, 4), { tone: "faint" }));
  out.push(slab({ x: 88, y: -37, w: 14, d: 8, r: 1.4 }, 23, 3, "mid", { steps: 3, bevel: 0.3 }));
  out.push(pilot([95, -33, 26.6], "green", 1.5));
  out.push(labelOnTop(95, -39, 23.3, "BLENDER", 1.9));
  // press body
  const press = { x: 132, y: -50, w: 52, d: 32, r: 3 };
  out.push(slab(press, 0, 34, "hi", { steps: 5, bevel: 0.8, inner: L(k.sideSeam(press, 22, P, 5), { tone: "faint" }) }));
  out.push(cornerDots(press, 34, 6, 0.4));
  // punch tower + hopper
  out.push(slab({ x: 146, y: -44, w: 14, d: 14, r: 1.6 }, 34, 8, "mid", { steps: 3, bevel: 0.4 }));
  out.push(cyl(153, -37, 4.4, 42, 4, "mid", { steps: 24 }));
  out.push(L(k.knurl(153, -37, 4.4, 42, 46, 26, P), { tone: "lo" }));
  out.push(cyl(172, -30, 5.5, 34, 7, "mid", { steps: 24, bevel: 0.4 }));
  // front face: force display + lamp
  out.push(faceScreen(-17.6, 138, 18, 162, 30, "kN", 3.6));
  const padp = { x: 136, y: -46, w: 22, d: 11, r: 1.4 };
  out.push(screenWell(padp, 34.15));
  out.push(dynamicTextOnTop(padp.x + padp.w / 2, padp.y + 5.5, 34.3, "0.0 kN", 2.1, "press"));
  out.push(pilot([178, -20, 35], "green", 1.5));
  // outfeed chute toward the lane with tablets
  out.push(slab({ x: 146, y: -18, w: 24, d: 12, r: 1.2 }, 6, 1.6, "mid", { steps: 3, bevel: 0.25 }));
  const tablets = [];
  for (let i = 0; i < 6; i++) {
    tablets.push(cyl(149 + i * 3.7, -12, 1.35, 7.6, 1, "hi", { steps: 12 }));
  }
  tablets.push(D([at([149, -12, 8.7]), at([167.5, -12, 8.7])], { size: 0.3, tone: "lo" }));
  out.push(`<g data-part="tablets" opacity="0">${tablets.join("")}</g>`);
  out.push(labelOnTop(158, -44, 34.3, "PRESS", 2));
  return station("press", out.join(""));
}

// ---------------------------------------------------------------- 8. IPC sample station
function ipcStation() {
  const out = [];
  const bench = { x: 204, y: 22, w: 42, d: 28, r: 2.6 };
  out.push(slab(bench, 0, 19, "hi", { steps: 5, bevel: 0.7, inner: L(k.sideSeam(bench, 12, P, 5), { tone: "faint" }) }));
  out.push(cornerDots(bench, 19, 5, 0.38));
  // sealer bell with sample vial
  out.push(cyl(218, 34, 5.5, 19, 2.4, "mid", { steps: 24, bevel: 0.3 }));
  out.push(cyl(218, 34, 3, 21.4, 7.5, "hi", { steps: 24 }));
  out.push(cyl(218, 34, 3.5, 28.9, 2.2, "lit", { steps: 24 }));
  out.push(L(k.sideArc(218, 34, 3, 26, P, 18), { tone: "faint" }));
  // sealer arm
  out.push(slab({ x: 228, y: 31, w: 4.5, d: 4.5, r: 0.9 }, 19, 14, "mid", { steps: 3, bevel: 0.3 }));
  out.push(slab({ x: 218.5, y: 31.5, w: 12, d: 4, r: 0.8 }, 31, 2.6, "mid", { steps: 3, bevel: 0.25 }));
  const lens = at([224, 33.5, 30]);
  out.push(`<circle class="scan-lens" data-scanx="225" cx="${lens[0].toFixed(1)}" cy="${lens[1].toFixed(1)}" r="1.8"/>`);
  const pad = { x: 230, y: 25, w: 13, d: 10, r: 1.2 };
  out.push(screenWell(pad, 19.15));
  out.push(dynamicTextOnTop(pad.x + pad.w / 2, pad.y + 5, 19.3, "IPC", 1.9, "ipc"));
  out.push(pilot([210, 44, 20], "blue", 1.5));
  out.push(pilot([210, 39, 20], "green", 1.5));
  out.push(labelOnTop(225, 26, 19.3, "IPC SAMPLE", 1.9));
  return station("ipc", out.join(""));
}

// ---------------------------------------------------------------- 9. QC analyzer + LIMS
function qcStation() {
  const out = [];
  const body = { x: 288, y: -52, w: 64, d: 34, r: 3 };
  out.push(slab(body, 0, 36, "hi", { steps: 5, bevel: 0.8, inner: L(k.sideSeam(body, 24, P, 5), { tone: "faint" }) }));
  out.push(cornerDots(body, 36, 6, 0.4));
  // sample receiving tray at the lane end
  out.push(slab({ x: 306, y: -16, w: 22, d: 14, r: 1.4 }, 8, 5, "mid", { steps: 3, bevel: 0.4 }));
  out.push(L(k.planOutline(k.insetPlan({ x: 309, y: -13.5, w: 16, d: 9, r: 1 }, 1.6), 13, P), { tone: "lo" }));
  const vial = [];
  vial.push(cyl(317, -9, 2.9, 13, 9, "hi", { steps: 24 }));
  vial.push(cyl(317, -9, 3.4, 22, 2.4, "lit", { steps: 24 }));
  vial.push(L(k.sideArc(317, -9, 2.9, 19, P, 18), { tone: "faint" }));
  vial.push(D([at([317, -9, 24.4])], { size: 0.5, tone: "hi" }));
  out.push(`<g data-part="qc-vial" opacity="0">${vial.join("")}</g>`);
  // analyzer top: knob + result screen
  out.push(cyl(338, -30, 5.6, 36, 4, "mid", { steps: 28 }));
  out.push(L(k.knurl(338, -30, 5.6, 36, 40, 30, P), { tone: "lo" }));
  const pad = { x: 294, y: -47, w: 26, d: 13, r: 1.6 };
  out.push(screenWell(pad, 36.15));
  out.push(dynamicTextOnTop(pad.x + pad.w / 2, pad.y + 6.5, 36.3, "IDLE", 2.3, "qc"));
  out.push(faceScreen(-17.6, 294, 18, 322, 32, "LIMS", 4));
  const lp = [
    [298, "blue"],
    [306, "green"],
    [314, "red"],
  ];
  for (const [x, color] of lp) {
    const p = at([x, -19.5, 36.4]);
    out.push(`<circle class="pilot pilot-${color}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.5"/>`);
  }
  out.push(D(k.dotGrid(292, -24, 6, 1, 4.4, 36.2, P), { size: 0.45, tone: "lo" }));
  out.push(labelOnTop(320, -46, 36.3, "QC ANALYZER", 2));
  return station("qc", out.join(""));
}

// ---------------------------------------------------------------- event wiring
function wireflow() {
  const out = [];
  const xs = [-396, -300, -190, -100, 6, 115, 225, 320];
  const y = 20;
  for (let i = 0; i < xs.length - 1; i++) {
    out.push(L(k.segment([xs[i], y, 1.2], [xs[i + 1], y, 1.2], P), { tone: "faint", flow: true, className: "event-flow" }));
  }
  for (const x of xs) out.push(D([at([x, y, 1.2])], { size: 0.6, tone: "mid", pulse: true }));
  // record return link: QC back to the Architecture One console
  const ret = k.pathOf([
    at([320, -2, 1.4]),
    at([296, 52, 1.4]),
    at([260, 62, 1.4]),
    at([-40, 64, 1.4]),
    at([-260, 64, 1.4]),
    at([-350, 60, 1.4]),
    at([-394, 54, 1.4]),
  ]);
  out.push(`<g class="return-link" data-part="return-link">${L(ret, { tone: "green", flow: true })}</g>`);
  return out.join("");
}

// ---------------------------------------------------------------- shuttle + cargo
function shuttle() {
  const out = [];
  for (const x of [-11, 11]) {
    for (const y of [-8, 8]) {
      out.push(cyl(x, y, 3.1, 1.2, 3, "lo", { steps: 18 }));
    }
  }
  out.push(slab({ x: -16, y: -13, w: 32, d: 26, r: 3 }, 3.6, 5, "mid", { steps: 5, bevel: 0.55 }));
  out.push(L(k.planOutline(k.insetPlan({ x: -16, y: -13, w: 32, d: 26, r: 3 }, 2.4), 8.6, P), { tone: "faint" }));
  out.push(D([at([-12, -9, 8.6]), at([12, -9, 8.6]), at([-12, 9, 8.6]), at([12, 9, 8.6])], { size: 0.42 }));
  out.push(pilot([0, 13.2, 6.5], "blue", 1.4));

  const tote = [];
  tote.push(slab({ x: -13, y: -9, w: 14, d: 18, r: 1.5 }, 8.6, 1.2, "hi", { steps: 3, bevel: 0.25 }));
  tote.push(slab({ x: -13, y: -9, w: 14, d: 1.6, r: 0.6 }, 9.8, 7, "hi", { steps: 2, bevel: 0.2 }));
  tote.push(slab({ x: -13, y: 7.4, w: 14, d: 1.6, r: 0.6 }, 9.8, 7, "hi", { steps: 2, bevel: 0.2 }));
  tote.push(slab({ x: -13, y: -9, w: 1.6, d: 18, r: 0.6 }, 9.8, 7, "hi", { steps: 2, bevel: 0.2 }));
  tote.push(slab({ x: -0.6, y: -9, w: 1.6, d: 18, r: 0.6 }, 9.8, 7, "hi", { steps: 2, bevel: 0.2 }));
  tote.push(L(k.lineOnTop([-10, -4], [-4, -4], 10.2, P), { tone: "lo", free: true }));
  tote.push(L(k.lineOnTop([-10, 0], [-5, 0], 10.2, P), { tone: "lo", free: true }));

  const sample = [];
  sample.push(slab({ x: 3, y: -8, w: 10, d: 16, r: 1.5 }, 8.6, 2.2, "mid", { steps: 3, bevel: 0.3 }));
  sample.push(L(k.planOutline(k.insetPlan({ x: 3, y: -8, w: 10, d: 16, r: 1.5 }, 1.7), 10.8, P), { tone: "faint" }));
  sample.push(cyl(8, 0, 3.1, 10.8, 10, "hi", { steps: 28 }));
  sample.push(cyl(8, 0, 3.6, 20.8, 2.6, "lit", { steps: 28 }));
  sample.push(L(k.sideArc(8, 0, 3.1, 18, P, 20), { tone: "faint" }));
  sample.push(D([at([8, 0, 23.4])], { size: 0.5, tone: "hi" }));

  out.push(`<g data-part="material-cargo">${tote.join("")}</g>`);
  out.push(`<g data-part="sample-cargo" opacity="0">${sample.join("")}</g>`);
  return `<g data-part="shuttle">${out.join("")}</g>`;
}

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "A tablet manufacturing pipeline model. A shuttle carries released material from the warehouse rack through the airlock, dispensing scale, granulator, blender and press, then carries a sealed sample to quality control while events flow back to the Architecture One console.",
  body: [
    basePlate(),
    zoneTiles(),
    cableTray(),
    dressing(),
    rackStation(),
    granulationStation(),
    blenderPressStation(),
    qcStation(),
    airlockBack(),
    laneRails(),
    wireflow(),
    consoleStation(),
    shuttle(),
    scaleStation(),
    ipcStation(),
    airlockFront(),
  ].join(""),
});

const plate = k.plateHtml({
  fig: "Fig 1",
  title: "Architecture One tablet pipeline",
  hint: "Arrow keys or buttons",
  readout: "order.released · order intake and readiness checks",
  keys: [
    { mark: "lit", label: "Sealed sample vial: the object that must stay traceable" },
    { mark: "dotted", label: "Scanner beam: automatic verification point" },
    { mark: "dim", label: "Moving shuttle: warehouse, airlock, line, and QC transfer" },
  ],
  caption:
    "A physical model of the Architecture One tablet flow. The shuttle carries released stock from the WMS rack through the material airlock to dispensing, granulation, blending and compression. The sealed IPC sample then travels to the QC analyzer, and the record returns to Architecture One.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Tablet pipeline: arrow keys or buttons step through the manufacturing states" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0">${svg}</div>`,
});

// ---------------------------------------------------------------- live logic
const STEPS = [
  { state: "order.released", detail: "Architecture One intake: order, batch, equipment and warehouse readiness checks", compact: "order intake", stations: ["console"], task: 0, doors: [0, 0], screens: { console: "ORDER 1042", scale: "--.-- kg", gran: "IDLE", press: "0.0 kN", ipc: "IPC", qc: "IDLE" } },
  { state: "wms.stock_checked", detail: "WMS rack: released stock picked and staged at the lane", compact: "stock picked", stations: ["rack", "console"], task: 0, doors: [0, 0], screens: { console: "RELEASED", scale: "--.-- kg", gran: "IDLE", press: "0.0 kN", ipc: "IPC", qc: "IDLE" } },
  { state: "airlock.material_staged", detail: "Fleet shuttle moves the tote through the outer door into the airlock buffer", compact: "in airlock", stations: ["airlock", "rack"], task: 0, doors: [1, 0], screens: { console: "RELEASED", scale: "--.-- kg", gran: "IDLE", press: "0.0 kN", ipc: "IPC", qc: "IDLE" } },
  { state: "mes.mission_started", detail: "Interlock verified: outer door sealed, inner door open, MES mission started", compact: "mission start", stations: ["airlock", "console"], task: 1, doors: [0, 1], screens: { console: "MISSION", scale: "--.-- kg", gran: "IDLE", press: "0.0 kN", ipc: "IPC", qc: "IDLE" } },
  { state: "task1.retrieve_material", detail: "Task 1 retrieves the material tote and delivers it to the dispensing scale", compact: "retrieve", stations: ["scale"], task: 2, doors: [0, 0], screens: { console: "TASK 1", scale: "--.-- kg", gran: "IDLE", press: "0.0 kN", ipc: "IPC", qc: "IDLE" } },
  { state: "task2.verify_dispense", detail: "Task 2 verifies barcode identity, scale weight and equipment status before dispensing", compact: "verify 25.02 kg", stations: ["scale"], task: 2, doors: [0, 0], screens: { console: "TASK 2", scale: "25.02 kg", gran: "IDLE", press: "0.0 kN", ipc: "IPC", qc: "IDLE" } },
  { state: "task3.compress_execute", detail: "Task 3 executes: granulation torque and spray in spec, blend time met, press force controlled", compact: "compressing", stations: ["granulation", "press"], task: 3, doors: [0, 0], screens: { console: "TASK 3", scale: "25.02 kg", gran: "62 Nm 3.1%", press: "12.4 kN", ipc: "IPC", qc: "IDLE" } },
  { state: "sample.in_transit", detail: "IPC station seals the sample vial; the shuttle carries it toward quality control", compact: "sample to QC", stations: ["ipc"], task: 4, doors: [0, 0], screens: { console: "TASK 3", scale: "25.02 kg", gran: "62 Nm 3.1%", press: "12.4 kN", ipc: "SEALED", qc: "RUN" } },
  { state: "lims.result_returned", detail: "QC receipt scans the seal, the analyzer tests the sample, LIMS returns the result", compact: "result PASS", stations: ["qc"], task: 4, doors: [0, 0], screens: { console: "REVIEW", scale: "25.02 kg", gran: "62 Nm 3.1%", press: "12.4 kN", ipc: "SEALED", qc: "PASS" } },
  { state: "architectureone.records_closed", detail: "Events, test result, batch record and custody chain return to Architecture One", compact: "records closed", stations: ["console", "qc"], task: 5, doors: [0, 0], screens: { console: "CLOSED", scale: "25.02 kg", gran: "62 Nm 3.1%", press: "12.4 kN", ipc: "SEALED", qc: "PASS" } },
];

const live = `
const stage = document.querySelector(".iso-stage");
const shuttleEl = document.querySelector('[data-part="shuttle"]');
const materialEl = document.querySelector('[data-part="material-cargo"]');
const sampleEl = document.querySelector('[data-part="sample-cargo"]');
const tabletsEl = document.querySelector('[data-part="tablets"]');
const qcVialEl = document.querySelector('[data-part="qc-vial"]');
const returnLink = document.querySelector('[data-part="return-link"]');
const readout = document.querySelector("[data-readout]");
const stepCount = document.querySelector("[data-stepcount]");
const lenses = [...document.querySelectorAll(".scan-lens")];
const lights = Object.fromEntries([...document.querySelectorAll(".console-light")].map((el) => [el.dataset.light, el]));
const stationEls = Object.fromEntries([...document.querySelectorAll(".station")].map((el) => [el.dataset.station, el]));
const doors = [document.querySelector('[data-door="outer"]'), document.querySelector('[data-door="inner"]')];
const screens = Object.fromEntries([...document.querySelectorAll(".screen-text")].map((el) => [el.dataset.screen, el]));
const chips = [...document.querySelectorAll("[data-chip]")];
const prevBtn = document.querySelector("[data-prev]");
const nextBtn = document.querySelector("[data-next]");
const steps = ${JSON.stringify(STEPS)};
const stops = ${JSON.stringify(STOPS)};
const projection = ${JSON.stringify(P)};
let stepIndex = 0;
let target = stops[0];
let x = stops[0];
let last = performance.now();
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const follow = (current, goal, dt, seconds) => current + (goal - current) * (1 - Math.exp(-dt / seconds));
const doorShift = translateAlong(projection, [0, 0, 22]);
function applyStep() {
  const step = steps[stepIndex];
  target = stops[stepIndex];
  readout.textContent = step.state + " · " + (innerWidth < 640 ? step.compact : step.detail);
  stepCount.textContent = "step " + (stepIndex + 1) + " of " + steps.length;
  for (const [name, el] of Object.entries(stationEls)) {
    el.classList.toggle("is-active", step.stations.includes(name));
  }
  doors.forEach((door, index) => {
    if (step.doors[index]) door.setAttribute("transform", doorShift);
    else door.removeAttribute("transform");
  });
  materialEl.style.opacity = stepIndex >= 1 && stepIndex <= 6 ? "1" : stepIndex === 0 ? "0.14" : "0.14";
  sampleEl.style.opacity = stepIndex === 7 ? "1" : "0";
  tabletsEl.style.opacity = stepIndex >= 6 ? "1" : "0";
  qcVialEl.style.opacity = stepIndex >= 8 ? "1" : "0";
  returnLink.classList.toggle("is-on", stepIndex === 9);
  lights.blue.classList.toggle("is-on", [3, 4, 7].includes(stepIndex));
  lights.green.classList.toggle("is-on", [0, 1, 8, 9].includes(stepIndex));
  lights.red.classList.toggle("is-on", stepIndex === 5);
  for (const [name, el] of Object.entries(screens)) {
    if (step.screens[name] !== undefined) el.textContent = step.screens[name];
  }
  chips.forEach((chip, index) => chip.classList.toggle("is-active", index === step.task));
  prevBtn.disabled = stepIndex === 0;
  nextBtn.disabled = stepIndex === 9;
  stage.setAttribute("aria-valuenow", String(stepIndex));
}
function draw(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  x = follow(x, target, dt, 0.45);
  shuttleEl.setAttribute("transform", translateAlong(projection, [x, 0, 0]));
  lenses.forEach((el) => {
    el.classList.toggle("is-on", Math.abs(x - Number(el.dataset.scanx)) < 14);
  });
  requestAnimationFrame(draw);
}
function steerTo(index) {
  stepIndex = clamp(index, 0, steps.length - 1);
  applyStep();
}
function onKey(event) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Home") steerTo(0);
  else if (event.key === "End") steerTo(steps.length - 1);
  else steerTo(stepIndex + (event.key === "ArrowRight" ? 1 : -1));
}
stage.addEventListener("keydown", onKey);
document.addEventListener("keydown", (event) => {
  if (event.target === stage || /^(input|textarea|select)$/i.test(event.target.tagName)) return;
  onKey(event);
});
prevBtn.addEventListener("click", () => steerTo(stepIndex - 1));
nextBtn.addEventListener("click", () => steerTo(stepIndex + 1));
window.addEventListener("resize", () => applyStep());
chips.forEach((chip, index) => chip.addEventListener("click", () => {
  const first = steps.findIndex((step) => step.task === index);
  if (first >= 0) steerTo(index === steps[stepIndex].task ? stepIndex : first);
}));
applyStep();
requestAnimationFrame(draw);
`;

const inlineScript = (kitScript() + "\n" + live).replace(/<\/(script)/gi, "<\\/$1");

const chipsHtml = ["T1", "G1", "T2", "T3", "G2", "T4"]
  .map((label, index) => `<button class="chip" type="button" data-chip="${index}">${label}</button>`)
  .join('<span class="chip-link" aria-hidden="true"></span>');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Architecture One tablet pipeline</title>
<style>
${k.ISO_CSS}
*{box-sizing:border-box}
html{color-scheme:light}
body{margin:0;background:var(--anatomy-page);color:var(--anatomy-text);font:14px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
.page{width:min(1160px,100% - 28px);margin:34px auto 70px}
.page-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 18px;margin-bottom:6px}
.page-head h1{margin:0;font-size:19px;font-weight:650;color:var(--anatomy-strong);letter-spacing:.01em}
.page-head p{margin:0;color:var(--anatomy-muted);font-size:13px}
.iso-figure{margin:14px 0 10px}
.iso-plate{border-radius:18px;box-shadow:var(--anatomy-lift);padding:46px 18px 56px}
.iso-stage{outline:none}
.iso-stage:focus-visible{box-shadow:0 0 0 2px var(--anatomy-blue);border-radius:12px}
.scan-lens{fill:var(--anatomy-lo);stroke:none;opacity:.4;transition:opacity .2s,fill .2s}
.scan-lens.is-on{fill:var(--anatomy-lit);opacity:1}
.scan-beam{opacity:.1;transition:opacity .25s}
.station.is-active .scan-beam{opacity:.95}
.console-light{fill:var(--anatomy-lo);stroke:none;opacity:.3;transition:opacity .2s,fill .2s}
.console-light[data-light="blue"].is-on{fill:var(--anatomy-blue);opacity:1}
.console-light[data-light="green"].is-on{fill:var(--anatomy-green);opacity:1}
.console-light[data-light="red"].is-on{fill:var(--anatomy-red);opacity:1}
.pilot{fill:var(--anatomy-lo);stroke:none;opacity:.3;transition:opacity .25s,fill .25s}
.station.is-active .pilot-green{fill:var(--anatomy-green);opacity:1}
.station.is-active .pilot-blue{fill:var(--anatomy-blue);opacity:1}
.station.is-active .pilot-red{fill:var(--anatomy-red);opacity:1}
.screen-well{fill:var(--anatomy-face);stroke:var(--anatomy-lo);stroke-width:var(--anatomy-weight)}
.screen-text{font-family:var(--anatomy-mono);fill:var(--anatomy-hi);letter-spacing:.03em}
.screen-text-face{font-family:var(--anatomy-mono);fill:var(--anatomy-mid);letter-spacing:.08em}
.station.is-active .screen-text{fill:var(--anatomy-lit)}
[data-part="material-cargo"],[data-part="sample-cargo"],[data-part="tablets"],[data-part="qc-vial"]{transition:opacity .4s var(--anatomy-ease)}
[data-door]{transition:transform .5s var(--anatomy-ease)}
.return-link{opacity:.14;transition:opacity .35s}
.return-link.is-on{opacity:1}
.controls{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:16px 2px 8px}
.btn{font:600 12.5px/1 ui-sans-serif,system-ui,sans-serif;letter-spacing:.04em;color:var(--anatomy-strong);background:var(--anatomy-card);border:1px solid var(--anatomy-lo);border-radius:9px;padding:9px 18px;cursor:pointer;box-shadow:var(--anatomy-lift)}
.btn:hover:not(:disabled){border-color:var(--anatomy-hi)}
.btn:active:not(:disabled){transform:translateY(1px)}
.btn:disabled{opacity:.38;cursor:default}
.step-count{font-family:var(--anatomy-mono);font-size:11.5px;color:var(--anatomy-muted);letter-spacing:.05em}
.task-strip{display:flex;align-items:center;gap:0;margin:8px 2px 4px;flex-wrap:wrap}
.chip{font:600 11.5px/1 var(--anatomy-mono);letter-spacing:.06em;color:var(--anatomy-muted);background:var(--anatomy-card);border:1px solid var(--anatomy-lo);border-radius:8px;padding:7px 13px;cursor:pointer;transition:color .2s,border-color .2s,background .2s}
.chip:hover{border-color:var(--anatomy-hi)}
.chip.is-active{color:var(--anatomy-card);background:var(--anatomy-hi);border-color:var(--anatomy-hi)}
.chip-link{width:14px;height:1px;background:var(--anatomy-lo);flex:none}
.task-legend{margin:2px 2px 0;color:var(--anatomy-muted);font-size:12px;line-height:1.5}
.note{margin:14px 2px 0;padding:10px 14px;border-left:2px solid var(--anatomy-blue);background:var(--anatomy-card);border-radius:0 10px 10px 0;color:var(--anatomy-text);font-size:12.5px;line-height:1.55;box-shadow:var(--anatomy-lift)}
.legend-small{color:var(--anatomy-muted);font-size:12px;margin:10px 2px 0}
@media (max-width:640px){
  .page{width:100% - 16px;margin:18px auto 50px}
  .iso-plate{padding:42px 8px 58px}
  .iso-plate-corner[data-corner="title"]{display:none}
}
</style>
</head>
<body class="iso" data-theme="light">
<main class="page">
  <div class="page-head">
    <h1>Architecture One: tablet manufacturing pipeline</h1>
    <p>Interactive physical model of one order moving from release to closed records.</p>
  </div>
  ${plate}
  <div class="controls">
    <button class="btn" type="button" data-prev>Prev</button>
    <button class="btn" type="button" data-next>Next</button>
    <span class="step-count" data-stepcount>step 1 of 10</span>
  </div>
  <div class="task-strip" role="group" aria-label="Mission task strip">${chipsHtml}</div>
  <p class="task-legend">T1 stage material · G1 mission gate · T2 retrieve and dispense · T3 compress execute · G2 quality gate · T4 closeout</p>
  <div class="note"><strong>Sensor note.</strong> pH measurement is conditional: it applies to liquid preparation only. It is not a universal tablet-core sensor. Granulation here reports torque, spray rate, temperature and moisture instead.</div>
  <p class="legend-small">Keyboard: ArrowRight and ArrowLeft step through the pipeline. Home and End jump to the first and last state.</p>
</main>
<script>${inlineScript}</script>
</body>
</html>`;

writeFileSync(OUT, html);
console.log("wrote", OUT);
