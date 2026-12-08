import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 1120;
const HEIGHT = 690;

const PLATE = { x: -350, y: -150, w: 700, d: 290, r: 14 };
const PLATE_H = 12;
const FOOT_H = 5;
const LANE_Y = 76;

const ROUTE_POINTS = [
  [-270, 76],
  [-225, 76],
  [-165, 76],
  [-92, 76],
  [-52, 76],
  [-20, 76],
  [18, 76],
  [72, 76],
  [120, 76],
  [170, 76],
  [222, 76],
  [272, 76],
  [318, 76],
  [330, 42],
  [320, 4],
  [296, -28],
  [270, -58],
  [238, -64],
  [286, -74],
];

const STEPS = [
  {
    state: "order.released",
    title: "Architecture One intake",
    copy: "Architecture One releases the order after batch, material, equipment and warehouse readiness checks pass.",
    route: 0,
    stations: ["architecture", "wms"],
    links: ["a1-wms"],
    doors: [0, 0],
  },
  {
    state: "wms.stock_checked",
    title: "Warehouse release, pick and stage",
    copy: "The WMS rack releases stock. The pick face scanner checks identity and the shuttle stages the tote.",
    route: 1,
    stations: ["wms", "amr"],
    links: ["a1-wms"],
    doors: [0, 0],
  },
  {
    state: "airlock.material_staged",
    title: "AMR delivery into the airlock",
    copy: "The fleet manager opens the outer door and sends the shuttle into the interlocked airlock buffer.",
    route: 3,
    stations: ["amr", "airlock"],
    links: ["wms-airlock"],
    doors: [1, 0],
  },
  {
    state: "mes.delivery_notified",
    title: "Delivery notification to MES",
    copy: "The inner door opens and the delivery event reaches MES with location, identity, quantity and custody proof.",
    route: 4,
    stations: ["airlock", "mes"],
    links: ["airlock-mes"],
    doors: [0, 1],
  },
  {
    state: "mes.mission_started",
    title: "MES starts the mission",
    copy: "MES starts the batch mission because it owns recipe, material use and equipment suitability. It sends logistics work to the real-time orchestrator.",
    route: 5,
    stations: ["mes", "orchestrator"],
    links: ["mes-rto"],
    doors: [0, 0],
  },
  {
    state: "orchestrator.tasks_ready",
    title: "Orchestrator prepares logistics tasks",
    copy: "The orchestrator prepares retrieval, dispensing and execution logistics. MES keeps the recipe sequence and equipment suitability decisions.",
    route: 6,
    stations: ["orchestrator"],
    links: ["mes-rto"],
    doors: [0, 0],
  },
  {
    state: "task1.retrieve_material",
    title: "Task 1 retrieves material",
    copy: "The retrieval move returns to the airlock, confirms the tote and pulls it into the manufacturing lane.",
    route: 4,
    stations: ["retrieve", "airlock", "orchestrator"],
    links: ["rto-line"],
    doors: [0, 1],
  },
  {
    state: "task2.verify_dispense",
    title: "Task 2 verifies and dispenses",
    copy: "Barcode and RFID identity, scale weight, operator presence and equipment status must agree before dispensing.",
    route: 7,
    stations: ["dispense", "ipc"],
    links: ["rto-line", "ipc-bus"],
    doors: [0, 0],
  },
  {
    state: "task3.compress_execute",
    title: "Task 3 executes tablet manufacturing",
    copy: "The batch moves through granulation and blending, then the press executes compression under force control.",
    route: 10,
    stations: ["granulation", "blender", "press"],
    links: ["ipc-bus"],
    doors: [0, 0],
  },
  {
    state: "ipc.status_reported",
    title: "IPC and equipment report status",
    copy: "Qualified equipment controls the process inside validated ranges. Sensors report status and exceptions for review by exception.",
    route: 12,
    stations: ["ipc", "coater", "inspection"],
    links: ["ipc-bus"],
    doors: [0, 0],
  },
  {
    state: "sample.in_transit",
    title: "Sealed batch sample travels to QC",
    copy: "The sample vial is sealed in the carrier and sent along the QC branch while the batch tote remains in manufacturing custody.",
    route: 15,
    stations: ["sample", "inspection"],
    links: ["sample-qc"],
    doors: [0, 0],
  },
  {
    state: "lims.result_returned",
    title: "QC receives, tests and reviews",
    copy: "QC receipt scans the seal, the analyzer runs the sample and the review console returns the result to LIMS.",
    route: 17,
    stations: ["qc", "lims"],
    links: ["sample-qc", "qc-a1"],
    doors: [0, 0],
  },
  {
    state: "architectureone.status_closed",
    title: "Mission completion and records closure",
    copy: "MES closes the batch-critical record. QC returns the result to LIMS. Architecture One receives operational status and evidence links.",
    route: 18,
    stations: ["architecture", "records", "qc"],
    links: ["qc-a1", "a1-wms"],
    doors: [0, 0],
  },
];

const STEP_DETAILS = [
  {
    proof: "Order context, approved material status, equipment suitability and warehouse readiness.",
    owner: "Architecture One coordinates. MES, WMS and LIMS keep their own authority.",
    exception: "A missing or unclear input blocks release before physical work starts.",
  },
  {
    proof: "Lot identity, quantity, quality status, tote seal, storage location and pick time.",
    owner: "WMS owns inventory truth. The warehouse fleet manager owns robot movement.",
    exception: "A wrong lot or broken seal stops the warehouse handover.",
  },
  {
    proof: "Outer door state, interlock cycle, airlock pressure context, tote identity and entry time.",
    owner: "The warehouse fleet manager controls movement. The airlock control system owns the interlock.",
    exception: "A failed interlock or pressure alarm keeps the material sealed and blocked.",
  },
  {
    proof: "Inner door release, location, identity, quantity, custody timestamp and delivery event.",
    owner: "MES receives the manufacturing delivery. Architecture One receives visibility.",
    exception: "A missing or mismatched delivery event blocks the manufacturing mission.",
  },
  {
    proof: "Recipe version, batch context, material use and validated equipment suitability.",
    owner: "MES is the GMP authority.",
    exception: "MES blocks the mission if the equipment or recipe state is not suitable.",
  },
  {
    proof: "Task list, route state, priority, robot or operator assignment and escalation path.",
    owner: "The real-time orchestrator owns logistics. It does not make GMP batch decisions.",
    exception: "A blocked route is replanned. A batch or equipment decision escalates to MES.",
  },
  {
    proof: "Tote scan, location scan, robot or operator identity, airlock exit time and lane arrival.",
    owner: "The orchestrator owns task execution. MES owns batch impact.",
    exception: "A wrong container or wrong zone stops the handover before use.",
  },
  {
    proof: "Barcode or RFID, scale weight, operator identity, equipment status and tolerance result.",
    owner: "Qualified dispensing equipment and MES own the batch-critical evidence.",
    exception: "An out-of-tolerance weight or identity mismatch blocks dispensing.",
  },
  {
    proof: "Torque or power, spray rate, temperature, moisture or NIR, blend time and compression force.",
    owner: "Qualified equipment controls the process. MES owns batch review.",
    exception: "A critical alarm escalates to MES. The orchestrator does not choose alternate equipment.",
  },
  {
    proof: "IPC status, tablet weight, hardness, thickness, coating state, vision result and exception evidence.",
    owner: "MES and QA use review by exception.",
    exception: "A critical IPC or inspection failure enters the deviation or quality review path.",
  },
  {
    proof: "Sample ID, seal state, custody scan, pickup time, transport time and receiver identity.",
    owner: "The orchestrator tracks movement. QC owns sample validity on receipt.",
    exception: "A broken seal or exceeded transport time triggers quality review.",
  },
  {
    proof: "Receipt scan, seal check, test validity, instrument result and reviewer decision.",
    owner: "QC and LIMS own testing and result review.",
    exception: "An invalid test or out-of-specification result follows the laboratory quality process.",
  },
  {
    proof: "MES batch closure, LIMS result status, custody chain and operational evidence links.",
    owner: "MES closes batch-critical records. LIMS closes quality results. Architecture One shows status.",
    exception: "An open deviation prevents clean operational closure.",
  },
];

const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    [-315, -124, 112],
    [222, 42, 82],
    [-55, -118, 62],
    [330, 110, 54],
  ],
  WIDTH,
  HEIGHT,
  { pad: 28, azimuth: 45, elevation: 31 },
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
const scanBeam = (a, b, name = "") =>
  `<path class="scan-beam" data-beam="${name}" d="${k.segment(a, b, P)}"/>`;
const wireWorld = (points, { link = "", tone = "lo", flow = false, size = 1.1, className = "" } = {}) => {
  const projected = points.map((point) => at(point));
  const d = k.pathOf(projected);
  const dot = ([x, y]) => `<circle class="iso-wire-end" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size}"/>`;
  return `<g class="iso-wire data-link${className ? ` ${className}` : ""}" data-link="${link}" data-tone="${tone}">${L(d, { tone, flow })}${dot(projected[0])}${dot(projected[projected.length - 1])}</g>`;
};
const beamRing = (a, b, width) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dx, dy) || 1;
  const nx = (-dy / length) * width * 0.5;
  const ny = (dx / length) * width * 0.5;
  return [
    [a[0] + nx, a[1] + ny],
    [b[0] + nx, b[1] + ny],
    [b[0] - nx, b[1] - ny],
    [a[0] - nx, a[1] - ny],
  ];
};
const beamBetween = (a, b, width, z, h, tone = "mid", options = {}) =>
  S(k.extrude(beamRing(a, b, width), z, h, P, { convex: true, bevel: options.bevel ?? 0.25 }), { tone, crease: options.crease ?? "faint" });
const cornerDots = (plan, z, inset = 5, size = 0.45) =>
  D(k.corners(plan, inset).map(([x, y]) => at([x, y, z])), { size });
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
const faceSlots = (y, slots) =>
  `<g transform="${frontPlane(y)}">${slots.map(([x0, z0, x1, z1, r]) => `<path class="iso-line" data-tone="faint" d="${flatRect(x0, z0, x1, z1, r)}"/>`).join("")}</g>`;
const faceScreen = (y, x0, z0, x1, z1, text = "", size = 4) =>
  `<g transform="${frontPlane(y)}"><path class="screen-well" d="${flatRect(x0, z0, x1, z1, Math.min(2, (z1 - z0) / 4))}"/>${text ? `<text class="screen-text-face" x="${x0 + 2.5}" y="${-(z0 + (z1 - z0) * 0.62)}" font-size="${size}">${escapeHtml(text)}</text>` : ""}</g>`;
const dataPoint = (n, point, label, dx = 5, dy = -3) => {
  const [x, y] = at(point);
  return `<g class="data-point" data-point="${n}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.1"/><text class="data-point-num" x="${x.toFixed(1)}" y="${(y + 1.5).toFixed(1)}">${n}</text><text class="data-point-label" x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}">${escapeHtml(label)}</text></g>`;
};

function basePlate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 30))) {
    out.push(cyl(x, y, 7, -PLATE_H - FOOT_H, 1.7, "lo"));
    out.push(cyl(x, y, 5.4, -PLATE_H - FOOT_H + 1.7, FOOT_H - 1.7, "mid"));
  }
  out.push(slab(PLATE, -PLATE_H, PLATE_H, "mid", { steps: 9, bevel: 1.6 }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5.5), 0, P, 9), { tone: "lo" }));
  const screws = k.corners(PLATE, 12);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  const strip = { x: -326, y: 128, w: 650, d: 7, r: 1 };
  out.push(slab(strip, 0, 0.65, "lo", { steps: 3, bevel: 0, crease: "none" }));
  const ticks = k.topTicks(strip.x + 5, strip.x + strip.w - 5, 10, 5, strip.y + 0.8, 0.65, [1.7, 3.3], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  const label = { x: -344, y: 126, w: 18, d: 9, r: 1.2 };
  out.push(slab(label, 0, 0.8, "lo", { steps: 3, bevel: 0.2, crease: "none" }));
  out.push(labelOnTop(label.x + label.w / 2, label.y + 4.7, 0.8, "A1", 2.2));
  return out.join("");
}

function zoneInlays() {
  const zones = [
    { plan: { x: -325, y: -132, w: 150, d: 82, r: 8 }, text: "A1 CONTROL" },
    { plan: { x: -155, y: -132, w: 178, d: 82, r: 8 }, text: "MES RTO" },
    { plan: { x: 160, y: -132, w: 165, d: 82, r: 8 }, text: "QC LIMS" },
    { plan: { x: -325, y: 34, w: 210, d: 88, r: 8 }, text: "WMS" },
    { plan: { x: -95, y: 34, w: 425, d: 88, r: 8 }, text: "MANUFACTURING" },
  ];
  const out = [];
  for (const { plan, text } of zones) {
    out.push(slab(plan, 0, 0.45, "lo", { steps: 6, bevel: 0.25, crease: "none" }));
    out.push(L(k.planOutline(k.insetPlan(plan, 4), 0.45, P, 6), { tone: "faint" }));
    out.push(labelOnTop(plan.x + 12, plan.y + 8, 0.55, text, 2.1));
    out.push(cornerDots(plan, 0.55, 7, 0.34));
  }
  return out.join("");
}

function cableTray() {
  const out = [];
  out.push(beamBetween([-310, -38], [310, -38], 7, 0.55, 1.2, "lo", { bevel: 0.15 }));
  for (const x of [-280, -160, -40, 80, 200, 295]) {
    out.push(slab({ x: x - 2, y: -43, w: 4, d: 10, r: 1 }, 1.75, 1.4, "mid", { steps: 3, bevel: 0.2 }));
  }
  const branches = [
    [[-274, -38], [-274, 22]],
    [[-92, 22], [-12, 22]],
    [[-12, -38], [-12, 22]],
    [[-42, -38], [-42, -68]],
    [[-24, -38], [-24, -68]],
    [[18, -38], [18, 66]],
    [[142, -38], [142, 20]],
    [[244, -38], [244, -66]],
    [[296, -38], [306, -78]],
  ];
  for (const [a, b] of branches) out.push(beamBetween(a, b, 4.6, 0.45, 1, "lo", { bevel: 0.1 }));
  out.push(wireWorld([[-286, -82, 3], [-286, -38, 3], [-274, -38, 3], [-274, 22, 3], [-238, 42, 3]], { link: "a1-wms", tone: "blue", flow: true }));
  out.push(wireWorld([[-262, -82, 3], [-262, -38, 3.2], [-44, -38, 3.2], [-42, -72, 3.2]], { link: "a1-mes", tone: "lo" }));
  out.push(wireWorld([[-238, 42, 3], [-238, 22, 3], [-134, 22, 3], [-134, 50, 3], [-126, 50, 3]], { link: "wms-airlock", tone: "blue", flow: true }));
  out.push(wireWorld([[-92, 50, 3], [-92, 22, 3], [-12, 22, 3], [-12, -38, 3], [-42, -38, 3], [-42, -68, 3]], { link: "airlock-mes", tone: "blue", flow: true }));
  out.push(wireWorld([[-24, -68, 3], [-24, -38, 3], [18, -38, 3], [18, 66, 3]], { link: "mes-rto", tone: "blue", flow: true }));
  out.push(wireWorld([[18, 66, 2.5], [72, 58, 2.5]], { link: "rto-line", tone: "blue", flow: true }));
  out.push(wireWorld([[318, 66, 5], [318, 20, 5], [296, -28, 5], [270, -58, 5]], { link: "sample-qc", tone: "blue", flow: true }));
  out.push(wireWorld([[246, -96, 6], [246, -38, 6], [-236, -38, 6], [-236, -82, 6]], { link: "qc-a1", tone: "green", flow: true }));
  return out.join("");
}

function mainRails() {
  const out = [];
  for (const y of [LANE_Y - 6, LANE_Y + 6]) {
    out.push(slab({ x: -282, y: y - 1.2, w: 612, d: 2.4, r: 0.8 }, 0.55, 2, "mid", { steps: 2, bevel: 0.2 }));
  }
  for (let x = -276; x <= 324; x += 24) {
    out.push(slab({ x: x - 1, y: LANE_Y - 8.8, w: 2, d: 17.6, r: 0.5 }, 0.35, 0.9, "lo", { steps: 2, bevel: 0, crease: "none" }));
  }
  for (const x of [-282, 330]) {
    out.push(slab({ x: x - 2, y: LANE_Y - 11, w: 4, d: 22, r: 1 }, 0.6, 5, "mid", { steps: 3, bevel: 0.35 }));
    out.push(D([at([x, LANE_Y - 7, 5.6]), at([x, LANE_Y + 7, 5.6])], { size: 0.42 }));
  }
  for (let index = 12; index < ROUTE_POINTS.length - 1; index++) {
    const a = ROUTE_POINTS[index];
    const b = ROUTE_POINTS[index + 1];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy) || 1;
    const nx = (-dy / length) * 5.5;
    const ny = (dx / length) * 5.5;
    out.push(beamBetween([a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], 1.8, 0.55, 1.8, "mid"));
    out.push(beamBetween([a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], 1.8, 0.55, 1.8, "mid"));
    const unx = -dy / length;
    const uny = dx / length;
    for (let run = 8; run < length - 4; run += 16) {
      const share = run / length;
      const px = a[0] + dx * share;
      const py = a[1] + dy * share;
      out.push(beamBetween([px - unx * 8, py - uny * 8], [px + unx * 8, py + uny * 8], 1.15, 0.32, 0.75, "lo", { bevel: 0, crease: "none" }));
    }
    out.push(cyl(a[0], a[1], 2.3, 0.4, 1.2, "lo", { steps: 16 }));
  }
  out.push(cyl(286, -74, 2.3, 0.4, 1.2, "lo", { steps: 16 }));
  return out.join("");
}

function architecture() {
  const out = [];
  const cab = { x: -315, y: -124, w: 70, d: 46, r: 4 };
  out.push(`<path class="iso-halo" d="${k.haloOf(cab, 0, 4, P)}" style="filter:blur(4px)"/>`);
  for (const [x, y] of byDepth(k.corners(cab, 7))) out.push(cyl(x, y, 3.2, 0, 3.5, "lo", { steps: 18 }));
  out.push(slab(cab, 3, 74, "hi", { steps: 5, bevel: 1, crease: "lo", inner: L([18, 42, 66].map((z) => k.sideSeam(cab, z, P, 5)).join(""), { tone: "faint" }) }));
  out.push(faceScreen(-78, -306, 48, -270, 66, "A1", 5));
  out.push(faceSlots(-78, [
    [-306, 15, -250, 20, 1],
    [-306, 25, -250, 30, 1],
    [-306, 35, -250, 40, 1],
  ]));
  out.push(`<g transform="${frontPlane(-78)}">${[-302, -291, -280, -269].map((x, i) => `<circle class="pilot pilot-${i === 1 ? "blue" : "green"}" cx="${x}" cy="-17.5" r="1.2"/>`).join("")}</g>`);
  out.push(D(k.dotGrid(-307, -116, 7, 3, 6, 77, P), { size: 0.42, tone: "lo" }));
  out.push(cornerDots(cab, 77, 6, 0.42));
  out.push(cyl(-281, -103, 2.8, 77, 28, "mid", { steps: 20, crease: "none" }));
  out.push(L(k.sideArc(-281, -103, 2.8, 91, P, 14), { tone: "faint" }));
  out.push(cyl(-281, -103, 4.2, 105, 2.2, "hi", { steps: 24, bevel: 0.3 }));
  out.push(pilot([-281, -103, 108], "blue", 1.7));
  const desk = { x: -238, y: -110, w: 52, d: 40, r: 4 };
  out.push(slab(desk, 2, 27, "mid", { steps: 5, bevel: 0.8 }));
  const screen = { x: -231, y: -103, w: 36, d: 15, r: 2 };
  out.push(screenWell(screen, 29.1));
  out.push(dynamicTextOnTop(screen.x + screen.w / 2, screen.y + 7.5, 29.25, "READY", 2.6, "a1"));
  out.push(D([at([-228, -80, 29]), at([-218, -80, 29]), at([-208, -80, 29])], { size: 0.8, tone: "mid" }));
  out.push(slab({ x: -198, y: -101, w: 8, d: 18, r: 1.5 }, 29, 1.4, "lo", { steps: 3, bevel: 0.2 }));
  out.push(labelOnTop(-276, -119, 77.2, "CONTROL", 2.1));
  return station("architecture", out.join(""));
}

function mesOrchestrator() {
  const out = [];
  const cab = { x: -55, y: -118, w: 82, d: 48, r: 5 };
  out.push(slab(cab, 2, 47, "hi", { steps: 5, bevel: 0.9, crease: "lo", inner: L(k.sideSeam(cab, 23, P, 5), { tone: "faint" }) }));
  out.push(faceScreen(-70, -47, 29, -17, 44, "MES", 4.2));
  out.push(faceSlots(-70, [
    [-10, 12, 20, 18, 1],
    [-10, 22, 20, 27, 1],
  ]));
  const topScreen = { x: -48, y: -111, w: 28, d: 15, r: 2 };
  out.push(screenWell(topScreen, 49.2));
  out.push(dynamicTextOnTop(topScreen.x + topScreen.w / 2, topScreen.y + 7.5, 49.35, "MISSION", 2.2, "mes"));
  out.push(D(k.dotGrid(-11, -111, 4, 2, 5, 49.3, P), { size: 0.55, tone: "mid" }));
  for (const [x, i] of [[-43, 0], [-20, 1], [3, 2]]) {
    const task = { x, y: -69, w: 16, d: 8, r: 1.4 };
    out.push(slab(task, 8, 11, "mid", { steps: 3, bevel: 0.3 }));
    out.push(labelOnTop(x + 8, -65, 19.1, `T${i + 1}`, 2.2));
    out.push(pilot([x + 12, -64.8, 20], "green", 1.1));
  }
  out.push(L(Array.from({ length: 12 }, (_, i) => {
    const x = -45 + i * 5;
    return k.planOutline({ x: x - 0.55, y: -114, w: 1.1, d: 13, r: 0.55 }, 49.25, P, 3);
  }).join(""), { tone: "faint" }));
  out.push(cornerDots(cab, 49, 7, 0.4));
  out.push(labelOnTop(-15, -114, 49.3, "RTO", 2.2));
  return station("mes", out.join("")) + station("orchestrator", [
    cyl(18, 76, 14, 0.9, 2.8, "hi", { steps: 48, bevel: 0.4, crease: "lo" }),
    L(k.ring(18, 76, 10.5, 3.7, P, 48), { tone: "lo" }),
    L(k.radialTicks(18, 76, 12, 24, 3, 3.8, [1.1, 2.2], P).minor, { tone: "lo" }),
    D([at([18, 64, 4]), at([29, 82, 4]), at([7, 82, 4])], { size: 1, tone: "hi", pulse: true }),
    pilot([18, 76, 5.2], "blue", 1.6),
  ].join(""));
}

function rackBin(x, y, z) {
  const plan = { x, y, w: 28, d: 19, r: 1.8 };
  return [
    slab(plan, z, 10, "hi", { steps: 3, bevel: 0.35, crease: "lo" }),
    L(k.planOutline(k.insetPlan(plan, 2.2), z + 10, P, 3), { tone: "faint" }),
    L(k.lineOnTop([x + 5, y + 3], [x + 23, y + 3], z + 10.1, P), { tone: "lo", free: true }),
    D([at([x + 3, y + 3, z + 10]), at([x + 25, y + 3, z + 10])], { size: 0.32 }),
  ].join("");
}

function warehouse() {
  const out = [];
  const x0 = -300, x1 = -195, y0 = 40, y1 = 110;
  for (const x of [x0, x1]) {
    for (const y of [y0, y1]) {
      out.push(slab({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.8 }, 0, 58, "mid", { steps: 2, bevel: 0.25 }));
      out.push(D([at([x, y, 58])], { size: 0.55 }));
    }
  }
  for (const z of [12, 32, 52]) {
    for (const y of [y0 + 2, y0 + 24, y1 - 2]) {
      out.push(slab({ x: x0, y: y - 1.3, w: x1 - x0, d: 2.6, r: 0.6 }, z, 2.2, "mid", { steps: 2, bevel: 0.15 }));
    }
    for (let x = x0 + 13; x < x1 - 5; x += 18) {
      out.push(slab({ x, y: y0 + 2, w: 2, d: y1 - y0 - 2, r: 0.4 }, z + 0.2, 1, "lo", { steps: 2, bevel: 0, crease: "none" }));
    }
  }
  for (const z of [14.4, 34.4]) {
    for (const x of [-292, -257, -222]) out.push(rackBin(x, 48, z));
    for (const x of [-286, -251]) out.push(rackBin(x, 82, z));
  }
  const fm = { x: -181, y: 42, w: 28, d: 24, r: 3 };
  out.push(slab(fm, 1, 30, "hi", { steps: 4, bevel: 0.6, crease: "lo" }));
  out.push(screenWell({ x: -176, y: 47, w: 18, d: 9, r: 1.5 }, 31.1));
  out.push(labelOnTop(-167, 51.5, 31.2, "FM", 2.4));
  out.push(cyl(-160, 51, 1.7, 31, 13, "mid", { steps: 16 }));
  out.push(pilot([-160, 51, 45], "blue", 1.4));
  const pad = { x: -177, y: 90, w: 32, d: 21, r: 3 };
  out.push(slab(pad, 0.5, 1, "lo", { steps: 4, bevel: 0.2, crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(pad, 4), 1.5, P, 4), { tone: "faint" }));
  out.push(D([at([-164, 99, 1.6]), at([-158, 99, 1.6])], { size: 0.8, tone: "hi" }));
  return station("wms", out.join(""));
}

function portal(name, x, y0, y1, z0, h, beamName = "") {
  const out = [];
  for (const y of [y0, y1]) {
    out.push(slab({ x: x - 2.2, y: y - 2.2, w: 4.4, d: 4.4, r: 0.9 }, z0, h, "mid", { steps: 3, bevel: 0.3 }));
    out.push(D([at([x, y, z0 + h])], { size: 0.48 }));
  }
  out.push(slab({ x: x - 2.6, y: y0 - 2.6, w: 5.2, d: y1 - y0 + 5.2, r: 1.1 }, z0 + h, 3.4, "mid", { steps: 3, bevel: 0.3 }));
  out.push(scanBeam([x, y0 + 2, z0 + h * 0.58], [x, y1 - 2, z0 + h * 0.58], beamName));
  out.push(pilot([x, y0, z0 + h + 4.2], "green", 1.25));
  return `<g class="portal" data-portal="${name}">${out.join("")}</g>`;
}

function warehouseGates() {
  return station("amr", [
    portal("wms-scan", -225, 57, 95, 1, 38, "wms"),
    beamBetween([-225, 55], [-225, 97], 3, 41, 2.5, "mid"),
    pilot([-225, 76, 44], "blue", 1.6),
  ].join(""));
}

function airlockFrame() {
  const out = [];
  const pan = { x: -136, y: 50, w: 91, d: 52, r: 4 };
  out.push(slab(pan, 0.6, 2.2, "lo", { steps: 5, bevel: 0.3 }));
  out.push(L(k.planOutline(k.insetPlan(pan, 4), 2.8, P, 5), { tone: "faint" }));
  for (const y of [54, 98]) {
    out.push(slab({ x: -134, y: y - 1.8, w: 87, d: 3.6, r: 0.8 }, 2.8, 7, "mid", { steps: 3, bevel: 0.25 }));
  }
  for (const x of [-132, -48]) {
    for (const y of [54, 98]) {
      out.push(slab({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.8 }, 2.8, 43, "mid", { steps: 2, bevel: 0.25 }));
    }
  }
  for (const y of [54, 98]) out.push(slab({ x: -134, y: y - 2, w: 88, d: 4, r: 1 }, 45.8, 3, "mid", { steps: 2, bevel: 0.2 }));
  for (const x of [-132, -48]) out.push(slab({ x: x - 2, y: 54, w: 4, d: 44, r: 1 }, 45.8, 3, "mid", { steps: 2, bevel: 0.2 }));
  out.push(cyl(-91, 76, 7.2, 48.8, 3.2, "hi", { steps: 48, bevel: 0.4, crease: "lo" }));
  out.push(L(k.ring(-91, 76, 5.2, 52, P, 40), { tone: "lo" }));
  const ticks = k.radialTicks(-91, 76, 5.8, 20, 5, 52.1, [0.8, 1.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(L(k.lineOnTop([-91, 76], [-88, 73], 52.2, P), { tone: "hi", free: "start" }));
  out.push(scanBeam([-92, 58, 24], [-92, 94, 24], "airlock"));
  out.push(pilot([-126, 53, 43], "red", 1.4));
  out.push(pilot([-54, 99, 43], "green", 1.4));
  return station("airlock", out.join(""));
}

function doorPanel(part, x) {
  const plan = { x: x - 1.6, y: 59, w: 3.2, d: 35, r: 0.8 };
  const seam = L(k.sideSeam(plan, 29, P, 2), { tone: "faint" });
  return `<g data-part="${part}">${slab(plan, 6, 34, "hi", { steps: 2, bevel: 0.25, crease: "lo", inner: seam })}${D([at([x, 63, 40]), at([x, 90, 40])], { size: 0.42 })}</g>`;
}

function airlockDoors() {
  const out = [];
  for (const x of [-126, -54]) {
    out.push(slab({ x: x - 2.4, y: 53, w: 4.8, d: 46, r: 1 }, 42, 3, "mid", { steps: 2, bevel: 0.2 }));
    out.push(slab({ x: x - 2.4, y: 53, w: 4.8, d: 5, r: 1 }, 5, 38, "mid", { steps: 2, bevel: 0.2 }));
    out.push(slab({ x: x - 2.4, y: 94, w: 4.8, d: 5, r: 1 }, 5, 38, "mid", { steps: 2, bevel: 0.2 }));
  }
  out.push(doorPanel("outer-door", -126));
  out.push(doorPanel("inner-door", -54));
  return out.join("");
}

function dispense() {
  const out = [];
  const booth = { x: 48, y: 43, w: 58, d: 66, r: 5 };
  out.push(slab(booth, 0.5, 1.4, "lo", { steps: 5, bevel: 0.2, crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(booth, 4), 1.9, P, 5), { tone: "faint" }));
  out.push(cyl(72, 76, 14, 1.8, 3, "mid", { steps: 48, bevel: 0.3 }));
  out.push(cyl(72, 76, 10.5, 4.8, 1.8, "hi", { steps: 48, bevel: 0.3, crease: "lo" }));
  out.push(L(k.ring(72, 76, 8.2, 6.6, P, 44), { tone: "faint" }));
  out.push(`<path class="scan-beam" data-beam="rfid" d="${k.planOutline({ x: 56, y: 60, w: 32, d: 32, r: 5 }, 2.35, P, 5)}"/>`);
  out.push(portal("dispense-scan", 72, 57, 95, 2, 42, "dispense"));
  const ped = { x: 91, y: 92, w: 17, d: 15, r: 2 };
  out.push(slab(ped, 1, 27, "hi", { steps: 4, bevel: 0.5, crease: "lo" }));
  out.push(screenWell({ x: 93, y: 95, w: 13, d: 7, r: 1.2 }, 28.1));
  out.push(dynamicTextOnTop(99.5, 98.5, 28.25, "0.0 g", 1.8, "scale"));
  out.push(pilot([99, 92, 25], "green", 1.3));
  out.push(slab({ x: 53, y: 47, w: 12, d: 10, r: 1.6 }, 2, 19, "mid", { steps: 3, bevel: 0.35 }));
  out.push(cyl(59, 52, 4.5, 21, 8, "mid", { steps: 24, bevel: 0.3 }));
  out.push(L(k.knurl(59, 52, 4.5, 21, 29, 20, P), { tone: "lo" }));
  out.push(labelOnTop(77, 48, 2.2, "DISPENSE", 2.1));
  return station("dispense", out.join(""));
}

function granulation() {
  const out = [];
  for (const [x, y] of [[110, 30], [134, 30], [110, 54], [134, 54]]) {
    out.push(cyl(x, y, 2.2, 0, 13, "mid", { steps: 16 }));
  }
  out.push(cyl(122, 42, 10, 5, 8, "mid", { steps: 40 }));
  out.push(cyl(122, 42, 18, 12, 42, "hi", { steps: 56, bevel: 0.7, crease: "lo" }));
  out.push(L([24, 39].map((z) => k.sideArc(122, 42, 18, z, P, 36)).join(""), { tone: "faint" }));
  out.push(cyl(122, 42, 19, 54, 3, "mid", { steps: 56, bevel: 0.4 }));
  out.push(D(Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI * 2 / 10;
    return at([122 + Math.cos(a) * 15.4, 42 + Math.sin(a) * 15.4, 57]);
  }), { size: 0.42 }));
  out.push(cyl(122, 42, 6.5, 57, 12, "mid", { steps: 32, bevel: 0.4 }));
  out.push(cyl(122, 42, 4, 69, 5, "hi", { steps: 28, bevel: 0.3, crease: "lo" }));
  out.push(L(k.ring(122, 42, 5.4, 74, P, 28), { tone: "lo" }));
  out.push(L(k.lineOnTop([122, 42], [126, 39], 74.2, P), { tone: "hi", free: "start" }));
  out.push(cyl(105, 58, 3.2, 18, 19, "mid", { steps: 20 }));
  out.push(cyl(105, 58, 4.1, 37, 4, "hi", { steps: 24, bevel: 0.3, crease: "lo" }));
  out.push(scanBeam([107, 56, 38], [116, 48, 38], "nir"));
  out.push(cyl(136, 52, 2.4, 55, 6.5, "mid", { steps: 18, bevel: 0.2 }));
  out.push(cyl(136, 52, 1.4, 61.5, 2.4, "hi", { steps: 14, crease: "lo" }));
  out.push(scanBeam([135, 51, 58], [126, 45, 58], "spray"));
  out.push(pilot([122, 42, 75], "green", 1.4));
  out.push(labelOnTop(122, 19, 2, "GRAN", 2.2));
  return station("granulation", out.join(""));
}

function blender() {
  const out = [];
  for (const [x, y] of [[155, 27], [189, 27], [155, 58], [189, 58]]) {
    out.push(slab({ x: x - 1.8, y: y - 1.8, w: 3.6, d: 3.6, r: 0.7 }, 0, 36, "mid", { steps: 2, bevel: 0.2 }));
  }
  const lower = { x: 159, y: 31, w: 26, d: 22, r: 2 };
  const upper = { x: 154, y: 27, w: 36, d: 30, r: 3 };
  out.push(slab(lower, 13, 18, "hi", { steps: 4, bevel: 0.55, crease: "lo" }));
  out.push(slab(upper, 28, 19, "hi", { steps: 4, bevel: 0.65, crease: "lo", inner: L(k.sideSeam(upper, 39, P, 4), { tone: "faint" }) }));
  out.push(cyl(172, 42, 5.4, 8, 5, "mid", { steps: 24 }));
  out.push(cyl(172, 42, 7.2, 47, 3, "mid", { steps: 32, bevel: 0.3 }));
  out.push(D(k.corners(upper, 5).map(([x, y]) => at([x, y, 47])), { size: 0.42 }));
  out.push(cyl(151, 42, 3.8, 25, 8, "mid", { steps: 24 }));
  out.push(cyl(193, 42, 3.8, 25, 8, "mid", { steps: 24 }));
  out.push(slab({ x: 190, y: 34, w: 12, d: 16, r: 2 }, 20, 15, "mid", { steps: 3, bevel: 0.35 }));
  out.push(pilot([172, 42, 51], "green", 1.35));
  out.push(labelOnTop(172, 19, 2, "BLEND", 2.2));
  return station("blender", out.join(""));
}

function press() {
  const out = [];
  const cab = { x: 198, y: 25, w: 48, d: 36, r: 4 };
  out.push(slab(cab, 1, 46, "hi", { steps: 5, bevel: 0.8, crease: "lo", inner: L(k.sideSeam(cab, 18, P, 5), { tone: "faint" }) }));
  out.push(faceScreen(61, 204, 20, 230, 37, "PRESS", 3.8));
  out.push(faceSlots(61, [[205, 9, 239, 14, 1]]));
  out.push(cyl(222, 43, 15, 47, 5.5, "mid", { steps: 56, bevel: 0.5 }));
  out.push(cyl(222, 43, 12.2, 52.5, 2.2, "hi", { steps: 56, bevel: 0.35, crease: "lo" }));
  out.push(D(Array.from({ length: 12 }, (_, i) => {
    const a = i * Math.PI * 2 / 12;
    return at([222 + Math.cos(a) * 9, 43 + Math.sin(a) * 9, 54.8]);
  }), { size: 0.5, tone: "hi" }));
  out.push(cyl(222, 43, 4.5, 55, 16, "mid", { steps: 28, crease: "none" }));
  out.push(cyl(222, 43, 6.5, 71, 3.5, "hi", { steps: 32, bevel: 0.3, crease: "lo" }));
  out.push(cyl(238, 35, 6.5, 55, 3.2, "hi", { steps: 40, bevel: 0.3, crease: "lo" }));
  out.push(L(k.ring(238, 35, 4.5, 58.2, P, 32), { tone: "lo" }));
  const ticks = k.radialTicks(238, 35, 5, 16, 4, 58.3, [0.7, 1.5], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(`<path data-part="force-needle" class="iso-line" data-tone="lit" data-free="start" d="${k.lineOnTop([238, 35], [241, 35], 58.5, P)}" style="stroke-width:1.05"/>`);
  out.push(beamBetween([232, 58], [247, 83], 7, 6, 3, "mid"));
  for (const [x, y] of [[238, 66], [242, 72], [246, 78]]) out.push(cyl(x, y, 2, 9, 1.2, "hi", { steps: 16, lit: true }));
  out.push(pilot([222, 43, 75], "green", 1.5));
  out.push(labelOnTop(222, 19, 2, "PRESS", 2.2));
  return station("press", out.join(""));
}

function coaterAndInspection() {
  const coat = [];
  const drumX = 272, drumY = 42;
  for (const [x, y] of [[258, 28], [286, 28], [258, 56], [286, 56]]) {
    coat.push(slab({ x: x - 1.7, y: y - 1.7, w: 3.4, d: 3.4, r: 0.7 }, 0, 34, "mid", { steps: 2, bevel: 0.2 }));
  }
  coat.push(cyl(drumX, drumY, 16, 13, 32, "hi", { steps: 56, bevel: 0.6, crease: "lo" }));
  coat.push(L([18, 22, 32, 40, 42].map((z) => k.sideArc(drumX, drumY, 16, z, P, 36)).join(""), { tone: "faint" }));
  coat.push(L(k.knurl(drumX, drumY, 16, 18, 40, 28, P, 0), { tone: "lo" }));
  coat.push(cyl(drumX, drumY, 17, 45, 3, "mid", { steps: 56, bevel: 0.3 }));
  coat.push(slab({ x: 286, y: 34, w: 16, d: 16, r: 2 }, 24, 14, "mid", { steps: 3, bevel: 0.35 }));
  coat.push(scanBeam([286, 42, 32], [281, 42, 32], "coat-air"));
  coat.push(pilot([drumX, drumY, 49], "green", 1.35));
  coat.push(labelOnTop(drumX, 19, 2, "COAT", 2.2));
  const inspection = [
    slab({ x: 292, y: 51, w: 22, d: 18, r: 2 }, 1, 8, "hi", { steps: 3, bevel: 0.35, crease: "lo" }),
    cyl(303, 60, 4.2, 9, 2.4, "hi", { steps: 28, bevel: 0.25, crease: "lo" }),
    L(k.ring(303, 60, 3, 11.4, P, 24), { tone: "lo" }),
    cyl(297, 68, 1.2, 8, 13, "mid", { steps: 14, crease: "none" }),
    cyl(303, 68, 1.2, 8, 16, "mid", { steps: 14, crease: "none" }),
    cyl(309, 68, 1.2, 8, 10, "mid", { steps: 14, crease: "none" }),
    scanBeam([297, 68, 15], [297, 76, 15], "hardness"),
    scanBeam([303, 68, 18], [303, 76, 18], "thickness"),
    scanBeam([309, 68, 12], [309, 76, 12], "weight"),
    labelOnTop(303, 48, 1.8, "WHT", 1.8),
    portal("inspection-arch", 318, 57, 95, 1, 45, "vision"),
    cyl(318, 76, 5.3, 42, 5, "hi", { steps: 28, bevel: 0.35, crease: "lo" }),
    scanBeam([318, 76, 42], [318, 76, 12], "camera"),
    cyl(318, 76, 11, 1.8, 2.4, "mid", { steps: 44, bevel: 0.3 }),
    slab({ x: 326, y: 83, w: 12, d: 5, r: 1 }, 7, 13, "mid", { steps: 3, bevel: 0.3 }),
    pilot([318, 76, 48], "blue", 1.5),
  ];
  return station("coater", coat.join("")) + station("inspection", inspection.join(""));
}

function ipcNetwork() {
  const out = [];
  out.push(beamBetween([55, 18], [325, 18], 6, 0.7, 1.4, "lo", { bevel: 0.12 }));
  for (let x = 62; x <= 318; x += 16) {
    out.push(slab({ x: x - 5.5, y: 15.4, w: 11, d: 5.2, r: 0.8 }, 2.1, 0.7, "mid", { steps: 2, bevel: 0.12, crease: "none" }));
    out.push(D([at([x - 3.8, 18, 2.85]), at([x + 3.8, 18, 2.85])], { size: 0.28, tone: "lo" }));
  }
  for (const x of [72, 122, 172, 222, 272, 318]) {
    out.push(beamBetween([x, 18], [x, 30], 3.2, 0.55, 1, "lo", { bevel: 0.08 }));
    out.push(slab({ x: x - 4, y: 14.7, w: 8, d: 6.6, r: 1 }, 2.8, 2.4, "mid", { steps: 3, bevel: 0.2 }));
    out.push(D([at([x - 2.4, 18, 5.2]), at([x + 2.4, 18, 5.2])], { size: 0.32 }));
  }
  const box = { x: 132, y: 12, w: 32, d: 20, r: 3 };
  out.push(slab(box, 1, 17, "hi", { steps: 4, bevel: 0.45, crease: "lo" }));
  out.push(screenWell({ x: 137, y: 16, w: 20, d: 8, r: 1.3 }, 18.1));
  out.push(labelOnTop(147, 20, 18.2, "IPC", 2.1));
  out.push(D([at([136, 29, 18]), at([141, 29, 18]), at([146, 29, 18])], { size: 0.7, tone: "mid", pulse: true }));
  out.push(wireWorld([[55, 18, 4.2], [325, 18, 4.2]], { link: "ipc-bus", tone: "green", flow: true, size: 0.8 }));
  const cupX = 96, cupY = 25;
  out.push(cyl(cupX, cupY, 5.5, 2, 7, "mid", { steps: 28, bevel: 0.3 }));
  out.push(cyl(cupX, cupY, 4, 9, 1.2, "hi", { steps: 28, crease: "lo" }));
  out.push(cyl(cupX + 2, cupY - 1, 0.9, 9, 17, "hi", { steps: 12, crease: "none" }));
  out.push(cyl(cupX + 2, cupY - 1, 1.8, 26, 2, "mid", { steps: 14 }));
  out.push(labelOnTop(96, 15, 1.8, "pH LIQ", 1.9));
  out.push(pilot([147, 22, 19.4], "green", 1.2));
  return station("ipc", out.join(""));
}

function qcStation() {
  const out = [];
  out.push(portal("qc-receipt", 270, -70, -38, 1, 38, "qc-scan"));
  const bench = { x: 190, y: -116, w: 64, d: 42, r: 4 };
  out.push(slab(bench, 1, 29, "hi", { steps: 5, bevel: 0.7, crease: "lo", inner: L(k.sideSeam(bench, 18, P, 5), { tone: "faint" }) }));
  out.push(faceScreen(-74, 197, 14, 229, 28, "LIMS", 3.8));
  out.push(cyl(214, -96, 14, 30, 4, "mid", { steps: 52, bevel: 0.4 }));
  out.push(cyl(214, -96, 11, 34, 2.2, "hi", { steps: 52, bevel: 0.3, crease: "lo" }));
  out.push(D(Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI * 2 / 8;
    return at([214 + Math.cos(a) * 7.8, -96 + Math.sin(a) * 7.8, 36.3]);
  }), { size: 0.7, tone: "hi" }));
  for (const a of [0.2, 1.8, 3.4]) {
    const x = 214 + Math.cos(a) * 7.8;
    const y = -96 + Math.sin(a) * 7.8;
    out.push(cyl(x, y, 1.4, 36, 5, "hi", { steps: 12, lit: true }));
    out.push(cyl(x, y, 1.6, 41, 1.2, "mid", { steps: 12 }));
  }
  const review = { x: 252, y: -118, w: 42, d: 32, r: 4 };
  out.push(slab(review, 1, 36, "hi", { steps: 4, bevel: 0.65, crease: "lo" }));
  out.push(faceScreen(-86, 258, 19, 286, 33, "QC", 3.8));
  out.push(screenWell({ x: 259, y: -112, w: 24, d: 11, r: 1.8 }, 37.1));
  out.push(dynamicTextOnTop(271, -106.5, 37.25, "REVIEW", 2, "lims"));
  out.push(pilot([286, -113, 38], "green", 1.5));
  const archive = { x: 296, y: -124, w: 34, d: 34, r: 3 };
  out.push(slab(archive, 1, 42, "mid", { steps: 4, bevel: 0.6, inner: L([14, 27].map((z) => k.sideSeam(archive, z, P, 4)).join(""), { tone: "faint" }) }));
  for (const z of [8, 21, 34]) {
    out.push(slab({ x: 300, y: -120, w: 26, d: 4, r: 0.8 }, z, 2, "lo", { steps: 2, bevel: 0.1 }));
    out.push(D([at([304, -118, z + 2]), at([322, -118, z + 2])], { size: 0.38 }));
  }
  out.push(labelOnTop(224, -120, 30, "QC", 2.3));
  return station("qc", out.join(""));
}

function sampleGate() {
  return station("sample", [
    cyl(296, -28, 7, 1.2, 2.2, "hi", { steps: 36, bevel: 0.3, crease: "lo" }),
    L(k.ring(296, -28, 5, 3.5, P, 30), { tone: "lo" }),
    scanBeam([289, -31, 11], [303, -25, 11], "sample-seal"),
    pilot([296, -28, 5.5], "blue", 1.4),
  ].join("")) + station("lims", [
    pilot([238, -73, 8], "green", 1.5),
    scanBeam([231, -69, 12], [245, -59, 12], "lims-receipt"),
  ].join("")) + station("records", [
    pilot([306, -108, 43], "blue", 1.7),
    scanBeam([298, -112, 36], [322, -98, 36], "records"),
  ].join(""));
}

function orchestratorConsole() {
  const out = [];
  const cab = { x: 2, y: 28, w: 42, d: 25, r: 3 };
  out.push(slab(cab, 1, 28, "hi", { steps: 4, bevel: 0.55, crease: "lo", inner: L(k.sideSeam(cab, 16, P, 4), { tone: "faint" }) }));
  out.push(faceScreen(53, 8, 14, 38, 25, "RTO", 3.8));
  out.push(faceSlots(53, [
    [8, 6, 18, 10, 0.8],
    [22, 6, 38, 10, 0.8],
  ]));
  const topScreen = { x: 9, y: 34, w: 28, d: 10, r: 1.5 };
  out.push(screenWell(topScreen, 29.1));
  out.push(labelOnTop(23, 39, 29.2, "T1 T2 T3", 2));
  for (const [x, label, color] of [[8, "T1", "green"], [20, "T2", "blue"], [32, "G", "red"]]) {
    out.push(slab({ x, y: 47, w: 8, d: 4, r: 0.8 }, 29, 2.2, "mid", { steps: 2, bevel: 0.15 }));
    out.push(labelOnTop(x + 4, 49, 31.3, label, 1.6));
    out.push(pilot([x + 6.5, 49, 32.2], color, 0.9));
  }
  out.push(cornerDots(cab, 29, 5, 0.34));
  out.push(wireWorld([[23, 28, 4], [23, 18, 4], [55, 18, 4]], { link: "rto-line", tone: "blue", flow: true, size: 0.7 }));
  out.push(labelOnTop(23, 24, 2, "TASK CONTROL", 1.8));
  return station("orchestrator", out.join(""));
}

function utilitySkid() {
  const out = [];
  const base = { x: 110, y: 0, w: 82, d: 15, r: 2.5 };
  out.push(slab(base, 0.6, 2, "lo", { steps: 3, bevel: 0.25, crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(base, 3), 2.6, P, 3), { tone: "faint" }));
  for (const [x, label] of [[122, "AIR"], [143, "NIR"], [164, "TEMP"]]) {
    out.push(cyl(x, 8, 4.2, 2.5, 13, "hi", { steps: 24, bevel: 0.3, crease: "lo" }));
    out.push(L(k.sideArc(x, 8, 4.2, 9, P, 16), { tone: "faint" }));
    out.push(labelOnTop(x, 1.5, 15.7, label, 1.55));
    out.push(pilot([x, 8, 16.4], "green", 0.9));
  }
  const pump = { x: 174, y: 2, w: 14, d: 11, r: 1.6 };
  out.push(slab(pump, 2.4, 13, "mid", { steps: 3, bevel: 0.3, crease: "lo" }));
  out.push(cyl(181, 7.5, 3.2, 15.4, 3, "hi", { steps: 20, bevel: 0.25 }));
  out.push(D([at([177, 4, 15]), at([185, 4, 15])], { size: 0.35 }));
  out.push(beamBetween([116, 8], [190, 8], 2.2, 14.8, 1.6, "mid", { bevel: 0.1 }));
  out.push(beamBetween([122, 8], [122, 30], 1.6, 12.5, 1.3, "lo", { bevel: 0.08 }));
  out.push(beamBetween([164, 8], [164, 30], 1.6, 12.5, 1.3, "lo", { bevel: 0.08 }));
  out.push(labelOnTop(151, -3, 2.8, "PROCESS UTILITIES", 1.8));
  return station("ipc", out.join(""));
}

function dataExtractionPoints() {
  return `<g class="data-points" aria-hidden="true">${[
    dataPoint(1, [-278, -78, 50], "ready", 6, -4),
    dataPoint(2, [-225, 76, 44], "lot scan", 6, -5),
    dataPoint(3, [-91, 76, 53], "pressure", 6, -5),
    dataPoint(4, [-52, 76, 45], "tote id", 6, -5),
    dataPoint(5, [99, 98, 29], "scale", 6, -4),
    dataPoint(6, [122, 42, 75], "nir torque", 6, -5),
    dataPoint(7, [172, 42, 51], "blend time", 6, -5),
    dataPoint(8, [238, 35, 59], "force", 6, -5),
    dataPoint(9, [303, 60, 12], "w h t", 6, 8),
    dataPoint(10, [272, 42, 50], "spray air", 6, -5),
    dataPoint(11, [296, -28, 7], "seal", 6, -5),
    dataPoint(12, [271, -106, 38], "result", 6, -5),
  ].join("")}</g>`;
}

function processAccessories() {
  const out = [];
  // Temperature and humidity probe inside the material airlock.
  out.push(slab({ x: -67, y: 55, w: 8, d: 6, r: 1 }, 24, 10, "hi", { steps: 3, bevel: 0.25, crease: "lo" }));
  out.push(D([at([-65, 58, 35]), at([-62, 58, 35])], { size: 0.45, tone: "mid" }));
  out.push(scanBeam([-65, 58, 32], [-78, 68, 32], "airlock-env"));
  out.push(labelOnTop(-63, 51, 35, "T RH", 1.7));
  // Reject bin beside compression and inspection.
  const reject = { x: 248, y: 88, w: 24, d: 18, r: 2 };
  out.push(slab(reject, 1, 12, "mid", { steps: 3, bevel: 0.35, crease: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(reject, 2.2), 13, P, 3), { tone: "faint" }));
  out.push(pilot([260, 97, 14], "red", 1.25));
  out.push(labelOnTop(260, 84, 13, "REJECT", 1.8));
  // Small sealed sample carrier rack at the inspection end.
  for (const x of [286, 291, 296]) {
    out.push(cyl(x, 91, 1.5, 4, 7, "hi", { steps: 14, lit: true }));
    out.push(cyl(x, 91, 1.7, 11, 1.2, "mid", { steps: 14 }));
  }
  out.push(labelOnTop(291, 84, 5, "SAMPLES", 1.7));
  return out.join("");
}

function carrier() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: -18, y: -12, w: 36, d: 24, r: 4 }, 2, 0.1, P)}" style="filter:blur(3px)"/>`];
  for (const [x, y] of [[-12, -8], [12, -8], [-12, 8], [12, 8]]) {
    out.push(cyl(x, y, 3.1, 2, 3.2, "lo", { steps: 18 }));
    out.push(cyl(x, y, 1.2, 5.2, 1.2, "mid", { steps: 14 }));
  }
  const deck = { x: -17, y: -11, w: 34, d: 22, r: 3 };
  out.push(slab(deck, 5.5, 4.8, "mid", { steps: 4, bevel: 0.5 }));
  out.push(L(k.planOutline(k.insetPlan(deck, 2.6), 10.3, P, 4), { tone: "faint" }));
  out.push(cornerDots(deck, 10.35, 4, 0.38));
  out.push(cyl(-11, 0, 3.5, 10.3, 2.2, "hi", { steps: 24, bevel: 0.3, crease: "lo" }));
  out.push(pilot([-11, 0, 13.2], "blue", 1.1));
  const tote = { x: -11, y: -8, w: 22, d: 16, r: 2 };
  const toteBody = [];
  toteBody.push(slab(tote, 10.6, 19, "hi", { steps: 3, bevel: 0.45, crease: "lo", lit: true }));
  toteBody.push(L(k.planOutline(k.insetPlan(tote, 2.1), 29.6, P, 3), { tone: "lo" }));
  for (const y of [-8, 8]) toteBody.push(slab({ x: -12.5, y: y - 1, w: 25, d: 2, r: 0.6 }, 29.5, 2.2, "mid", { steps: 2, bevel: 0.2 }));
  for (const x of [-11, 11]) toteBody.push(slab({ x: x - 1, y: -8, w: 2, d: 16, r: 0.6 }, 29.5, 2.2, "mid", { steps: 2, bevel: 0.2 }));
  const barcodeBars = [[-7, 0.7], [-5.6, 1.1], [-3.8, 0.6], [-1.7, 1.2], [0.9, 0.8], [3, 1.1]];
  toteBody.push(`<g transform="${frontPlane(8)}">${barcodeBars.map(([x, w]) => `<path class="barcode-bar" d="${flatRect(x, 13, x + w, 27, 0.15, 2)}"/>`).join("")}</g>`);
  out.push(`<g data-part="material-tote">${toteBody.join("")}</g>`);
  const sample = [];
  sample.push(cyl(9, 0, 2.7, 30.5, 9, "hi", { steps: 20, bevel: 0.25, lit: true }));
  sample.push(cyl(9, 0, 3.1, 39.5, 2, "mid", { steps: 20, bevel: 0.2 }));
  sample.push(L(k.sideArc(9, 0, 2.7, 34, P, 14), { tone: "lo" }));
  sample.push(pilot([9, 0, 42.2], "green", 1));
  out.push(`<g data-part="sample-vial">${sample.join("")}</g>`);
  return out.join("");
}

function retrievalScanner() {
  return station("retrieve", [
    portal("retrieve-scan", -52, 58, 94, 1, 39, "retrieve"),
    beamBetween([-52, 54], [-52, 98], 3, 42, 2.5, "mid"),
    pilot([-52, 76, 45], "blue", 1.5),
  ].join("")) + station("mes", portal("mes-handoff", -20, 58, 94, 1, 36, "mes-scan"));
}


const initial = ROUTE_POINTS[STEPS[0].route];
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "A detailed isometric bench model of a tablet manufacturing pipeline. A shuttle carries a material tote and sealed sample vial from warehouse release through an airlock, dispensing, granulation, blending, compression, coating inspection and quality testing while Architecture One, WMS, MES, the real-time orchestrator and LIMS exchange proof.",
  body: [
    basePlate(),
    zoneInlays(),
    cableTray(),
    mainRails(),
    architecture(),
    mesOrchestrator(),
    warehouse(),
    airlockFrame(),
    granulation(),
    blender(),
    press(),
    coaterAndInspection(),
    ipcNetwork(),
    qcStation(),
    dispense(),
    retrievalScanner(),
    warehouseGates(),
    `<g data-part="carrier" transform="${k.translateAlong(P, [initial[0], initial[1], 0])}">${carrier()}</g>`,
    airlockDoors(),
    sampleGate(),
    orchestratorConsole(),
    utilitySkid(),
    processAccessories(),
    dataExtractionPoints(),
  ],
});

const live = `
const P = ${JSON.stringify(P)};
const ROUTE_POINTS = ${JSON.stringify(ROUTE_POINTS)};
const STEPS = ${JSON.stringify(STEPS.map((step, index) => ({ ...step, ...STEP_DETAILS[index] })))};
const PRESS_DIAL = [238, 35];
const PRESS_DIAL_Z = 58.5;
const stage = document.querySelector(".iso-stage");
const carrierEl = document.querySelector('[data-part="carrier"]');
const materialEl = document.querySelector('[data-part="material-tote"]');
const sampleEl = document.querySelector('[data-part="sample-vial"]');
const outerDoor = document.querySelector('[data-part="outer-door"]');
const innerDoor = document.querySelector('[data-part="inner-door"]');
const needleEl = document.querySelector('[data-part="force-needle"]');
const readout = document.querySelector("[data-readout]");
const stepTitle = document.querySelector("[data-step-title]");
const stepCopy = document.querySelector("[data-step-copy]");
const stepProof = document.querySelector("[data-step-proof]");
const stepOwner = document.querySelector("[data-step-owner]");
const stepException = document.querySelector("[data-step-exception]");
const stepCount = document.querySelector("[data-step-count]");
const progressBar = document.querySelector("[data-progress-bar]");
const prevButtons = [...document.querySelectorAll('[data-action="prev"]')];
const nextButtons = [...document.querySelectorAll('[data-action="next"]')];
const stepButtons = [...document.querySelectorAll("[data-step-button]")];
const stationEls = [...document.querySelectorAll("[data-station]")];
const linkEls = [...document.querySelectorAll(".data-link")];
const screenEls = Object.fromEntries([...document.querySelectorAll("[data-screen]")].map((el) => [el.dataset.screen, el]));
const still = matchMedia("(prefers-reduced-motion: reduce)");
const lengths = [];
let totalLength = 0;
for (let i = 0; i < ROUTE_POINTS.length - 1; i++) {
  const a = ROUTE_POINTS[i], b = ROUTE_POINTS[i + 1];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  lengths.push(length);
  totalLength += length;
}
const distanceAtIndex = (index) => lengths.slice(0, index).reduce((sum, length) => sum + length, 0);
const targetDistances = STEPS.map((step) => distanceAtIndex(step.route));
const pointAt = (distance) => {
  let rest = Math.max(0, Math.min(totalLength, distance));
  for (let i = 0; i < lengths.length; i++) {
    if (rest <= lengths[i] || i === lengths.length - 1) {
      const a = ROUTE_POINTS[i], b = ROUTE_POINTS[i + 1];
      const share = lengths[i] ? rest / lengths[i] : 0;
      return [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
    }
    rest -= lengths[i];
  }
  return ROUTE_POINTS[ROUTE_POINTS.length - 1];
};
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const follow = (current, goal, dt, seconds) => current + (goal - current) * (1 - Math.exp(-dt / seconds));
const needleAt = (turn) => {
  const angle = turn * Math.PI * 2;
  const [x, y] = PRESS_DIAL;
  return lineOnTop([x - Math.sin(angle) * 1.8, y + Math.cos(angle) * 1.8], [x + Math.sin(angle) * 4.5, y - Math.cos(angle) * 4.5], PRESS_DIAL_Z, P);
};
let stepIndex = 0;
let distance = targetDistances[0];
let targetDistance = targetDistances[0];
let transitSpan = 1;
let outer = 0, inner = 0, force = 0.08, forceTarget = 0.08;
let frame = 0, last = 0, visible = false;
function activate(index) {
  const step = STEPS[index];
  stationEls.forEach((el) => el.classList.toggle("is-active", step.stations.includes(el.dataset.station)));
  linkEls.forEach((el) => el.classList.toggle("is-live", step.links.includes(el.dataset.link)));
  stepButtons.forEach((button) => {
    const active = Number(button.dataset.stepButton) === index;
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  prevButtons.forEach((button) => { button.disabled = index === 0; });
  nextButtons.forEach((button) => { button.disabled = index === STEPS.length - 1; });
  stepTitle.textContent = (index + 1) + ". " + step.title;
  stepCopy.textContent = step.copy;
  if (stepProof) stepProof.textContent = step.proof;
  if (stepOwner) stepOwner.textContent = step.owner;
  if (stepException) stepException.textContent = step.exception;
  stepCount.textContent = "Step " + (index + 1) + " of " + STEPS.length;
  progressBar.style.width = ((index + 1) / STEPS.length * 100).toFixed(1) + "%";
  stage.setAttribute("aria-valuenow", String(index + 1));
  stage.setAttribute("aria-valuetext", step.state + ", " + step.title);
  materialEl.style.opacity = index >= 10 ? "0.2" : "1";
  sampleEl.classList.toggle("is-primary", index >= 10);
  forceTarget = index === 8 ? 0.72 : index === 9 ? 0.38 : 0.08;
  if (screenEls.scale) screenEls.scale.textContent = index === 7 ? "1250.4 g" : "0.0 g";
  if (screenEls.mes) screenEls.mes.textContent = index >= 4 && index <= 6 ? "MISSION" : "READY";
  if (screenEls.lims) screenEls.lims.textContent = index >= 11 ? "PASS" : "REVIEW";
}
function draw() {
  const [x, y] = pointAt(distance);
  carrierEl.setAttribute("transform", translateAlong(P, [x, y, 0]));
  outerDoor.setAttribute("transform", translateAlong(P, [0, -28 * outer, 0]));
  innerDoor.setAttribute("transform", translateAlong(P, [0, 28 * inner, 0]));
  force = follow(force, forceTarget, 1 / 60, 0.28);
  needleEl.setAttribute("d", needleAt(force));
  const step = STEPS[stepIndex];
  const error = Math.abs(targetDistance - distance);
  const moving = error > 1.2;
  const percent = Math.round(clamp(1 - error / transitSpan, 0, 1) * 100);
  const compact = innerWidth < 560;
  const text = moving
    ? "carrier.in_transit -> " + step.state + (compact ? "" : " · " + percent + "%")
    : step.state + (compact ? "" : " · " + step.title.toLowerCase());
  if (readout.textContent !== text) readout.textContent = text;
  if (screenEls.a1 && screenEls.a1.textContent !== step.state) screenEls.a1.textContent = step.state.split(".")[0].toUpperCase();
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const calm = still.matches;
  distance = calm ? targetDistance : follow(distance, targetDistance, dt, 0.48);
  if (Math.abs(distance - targetDistance) < 0.05) distance = targetDistance;
  const doors = STEPS[stepIndex].doors;
  outer = calm ? doors[0] : follow(outer, doors[0], dt, 0.32);
  inner = calm ? doors[1] : follow(inner, doors[1], dt, 0.32);
  if (Math.abs(outer - doors[0]) < 0.01) outer = doors[0];
  if (Math.abs(inner - doors[1]) < 0.01) inner = doors[1];
  draw();
  const settled = distance === targetDistance && outer === doors[0] && inner === doors[1] && Math.abs(force - forceTarget) < 0.01;
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } draw(); };
function go(index) {
  const next = clamp(index, 0, STEPS.length - 1);
  if (next === stepIndex) return;
  stepIndex = next;
  targetDistance = targetDistances[stepIndex];
  transitSpan = Math.max(1, Math.abs(targetDistance - distance));
  activate(stepIndex);
  run();
}
new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) run();
}, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("keydown", (event) => {
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Home") go(0);
  else if (event.key === "End") go(STEPS.length - 1);
  else go(stepIndex + (event.key === "ArrowRight" ? 1 : -1));
});
stage.addEventListener("click", (event) => {
  const box = stage.getBoundingClientRect();
  go(stepIndex + ((event.clientX - box.left) / box.width < 0.5 ? -1 : 1));
  stage.focus({ preventScroll: true });
});
prevButtons.forEach((button) => button.addEventListener("click", () => go(stepIndex - 1)));
nextButtons.forEach((button) => button.addEventListener("click", () => go(stepIndex + 1)));
stepButtons.forEach((button) => button.addEventListener("click", () => go(Number(button.dataset.stepButton))));
activate(0);
draw();
`;

const keys = [
  { mark: "lit", label: "Carrier, tote and sealed sample vial" },
  { mark: "blue", label: "Active scan, delivery or mission signal" },
  { mark: "green", label: "Verified sensor, interlock or result" },
  { mark: "raised", label: "Physical equipment and rails" },
  { mark: "point", label: "Numbered data extraction points" },
];

const figureBody = `<div class="iso-stage" tabindex="0" role="slider" aria-label="Tablet pipeline step control. ArrowRight and ArrowLeft move through thirteen pipeline states. Home jumps to the start and End jumps to the end. Click the left or right half of the figure to step backward or forward." aria-valuemin="1" aria-valuemax="13" aria-valuenow="1" aria-valuetext="order.released, Architecture One intake">${svg}</div>`;

const card = k.plateHtml({
  fig: "Fig 1",
  title: "Tablet pipeline control rig",
  hint: "Click a side or use arrow keys",
  readout: "order.released · architecture one intake",
  keys,
  caption:
    "A physical model of the proposed flow. The carrier is the batch object. Numbered points show where operational evidence is extracted. The proof panel shows evidence, decision owner, and exception path for each step. The pH probe is conditional for liquid preparation only.",
  body: figureBody,
});

const stepButtons = STEPS.map((step, index) =>
  `<li><button type="button" data-step-button="${index}"><span>${String(index + 1).padStart(2, "0")}</span>${escapeHtml(step.title)}</button></li>`,
).join("");

const custom = `<style>
body{font-size:14px}.pipeline-page{max-width:1180px}.pipeline-intro{display:flex;align-items:end;justify-content:space-between;gap:24px;margin:0 0 16px}.pipeline-intro h1{margin:0;color:var(--anatomy-strong);font-size:clamp(24px,4vw,44px);line-height:1.05;letter-spacing:-.03em}.pipeline-intro p{max-width:620px;margin:6px 0 0}.eyebrow{margin:0 0 6px!important;color:var(--anatomy-muted);font-family:var(--anatomy-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase}.iso-figure{margin:0 0 14px}.iso-plate{padding:42px 20px 54px;box-shadow:var(--anatomy-lift)}.iso-stage{touch-action:pan-y;cursor:pointer}.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}.pipeline-console{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;margin:12px 0 14px}.pipeline-button{border:1px solid var(--anatomy-faint);border-radius:999px;background:var(--anatomy-card);color:var(--anatomy-strong);padding:9px 14px;font:600 12px/1 var(--anatomy-mono);letter-spacing:.04em;cursor:pointer}.pipeline-button:hover:not(:disabled){border-color:var(--anatomy-mid)}.pipeline-button:disabled{opacity:.35;cursor:default}.pipeline-status{min-width:0;text-align:center}.pipeline-status strong{display:block;color:var(--anatomy-strong);font-size:15px}.pipeline-status span{display:block;color:var(--anatomy-muted);font-family:var(--anatomy-mono);font-size:11px}.progress-track{height:3px;margin-top:7px;background:var(--anatomy-faint);border-radius:99px;overflow:hidden}.progress-bar{height:100%;width:7.7%;background:var(--anatomy-hi);border-radius:inherit;transition:width .45s var(--anatomy-ease)}.stepper{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:4px;margin:0 0 14px;padding:0;list-style:none}.stepper button{width:100%;min-height:46px;border:1px solid var(--anatomy-faint);border-radius:7px;background:transparent;color:var(--anatomy-muted);padding:6px;font:10px/1.25 ui-sans-serif,system-ui,sans-serif;cursor:pointer;text-align:left}.stepper button span{display:block;margin-bottom:3px;color:var(--anatomy-hi);font-family:var(--anatomy-mono);font-size:9px}.stepper button.is-active{background:var(--anatomy-shade-3);border-color:var(--anatomy-mid);color:var(--anatomy-strong)}.step-detail{border-top:1px solid var(--anatomy-faint);padding-top:12px}.step-detail h2{margin:0 0 4px;color:var(--anatomy-strong);font-size:19px}.step-detail p{max-width:920px;margin:0}.ph-note{margin-top:10px!important;color:var(--anatomy-muted);font-size:12px}.screen-well{fill:var(--anatomy-shade-1);stroke:var(--anatomy-lo);stroke-width:.65;vector-effect:non-scaling-stroke}.screen-text,.screen-text-face{font-family:var(--anatomy-mono);letter-spacing:.03em;fill:var(--anatomy-hi)}.barcode-bar{fill:var(--anatomy-hi);opacity:.58;stroke:none}.pilot{fill:var(--anatomy-faint);opacity:.45;stroke:none;transition:opacity .25s var(--anatomy-ease),fill .25s var(--anatomy-ease)}.scan-beam{fill:none;stroke:var(--anatomy-blue);stroke-width:.7;stroke-linecap:round;opacity:.08;vector-effect:non-scaling-stroke;transition:opacity .3s var(--anatomy-ease),stroke-width .3s var(--anatomy-ease)}.station.is-active .scan-beam{opacity:.95;stroke-width:1.35}.station.is-active .pilot-green{fill:var(--anatomy-green);opacity:1}.station.is-active .pilot-blue{fill:var(--anatomy-blue);opacity:1}.station.is-active .pilot-red{fill:var(--anatomy-red);opacity:1}.data-link{opacity:.12;transition:opacity .35s var(--anatomy-ease)}.data-link.is-live{opacity:1}.data-link .iso-wire-end{fill:var(--anatomy-paper)}[data-part="material-tote"],[data-part="sample-vial"]{transition:opacity .45s var(--anatomy-ease)}[data-part="sample-vial"].is-primary{filter:none}.pipeline-note{color:var(--anatomy-muted);font-size:12px;margin-top:12px}.data-point circle{fill:#ffd43b;stroke:#e67700;stroke-width:.7;opacity:.92}.data-point-num{font:700 5.1px var(--anatomy-mono);fill:#1e1e1e;text-anchor:middle}.data-point-label{font:600 5.1px var(--anatomy-mono);fill:#495057;letter-spacing:.02em;paint-order:stroke;stroke:#f8f9fa;stroke-width:1.6px;stroke-linejoin:round}.proof-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}.proof-grid div{border-top:1px solid var(--anatomy-faint);padding-top:7px}.proof-grid span{display:block;color:var(--anatomy-muted);font-family:var(--anatomy-mono);font-size:9px;letter-spacing:.08em;text-transform:uppercase}.proof-grid b{display:block;margin-top:3px;color:var(--anatomy-strong);font-size:12px;font-weight:500;line-height:1.35}@media (max-width:760px){.iso-page{width:min(1180px,100% - 20px);margin:24px auto 48px}.pipeline-intro{display:block}.pipeline-console{grid-template-columns:1fr 1fr;grid-template-areas:"status status" "prev next"}.pipeline-console [data-action="prev"]{grid-area:prev}.pipeline-console [data-action="next"]{grid-area:next}.pipeline-status{grid-area:status}.stepper{grid-template-columns:repeat(2,minmax(0,1fr))}.proof-grid{grid-template-columns:1fr}.iso-plate{padding:38px 8px 58px}.iso-plate-corner[data-corner="title"]{display:none}.iso-plate-corner{font-size:9px}.pipeline-intro h1{font-size:27px}}@media (prefers-reduced-motion:reduce){.progress-bar,.pilot,.scan-beam,.data-link,[data-part="material-tote"],[data-part="sample-vial"]{transition:none}}
</style>`;

const body = `${custom}<header class="pipeline-intro"><div><p class="eyebrow">ISPE hackathon visual explainer</p><h1>Architecture One tablet pipeline</h1></div><p>Architecture One coordinates visibility. MES stays the GMP authority. The real-time orchestrator handles logistics tasks. Step the carrier through the physical proof chain.</p></header>${card}<div class="pipeline-console" aria-label="Pipeline controls"><button class="pipeline-button" type="button" data-action="prev">Previous</button><div class="pipeline-status"><strong data-step-title>1. Architecture One intake</strong><span data-step-count>Step 1 of 13</span><div class="progress-track" aria-hidden="true"><div class="progress-bar" data-progress-bar></div></div></div><button class="pipeline-button" type="button" data-action="next">Next</button></div><ol class="stepper" aria-label="Pipeline steps">${stepButtons}</ol><section class="step-detail" aria-live="polite"><p data-step-copy>Architecture One releases the order after batch, material, equipment and warehouse readiness checks pass.</p><div class="proof-grid"><div><span>Physical proof</span><b data-step-proof>Order context, approved material status, equipment suitability and warehouse readiness.</b></div><div><span>Decision owner</span><b data-step-owner>Architecture One coordinates. MES, WMS and LIMS keep their own authority.</b></div><div><span>Exception path</span><b data-step-exception>A missing or unclear input blocks release before physical work starts.</b></div></div><p class="ph-note">Sensor note: pH is conditional for liquid preparation only. It is not a universal tablet core sensor.</p></section><p class="pipeline-note">Keyboard: focus the figure, then use ArrowRight, ArrowLeft, Home and End. Pointer: click the left or right half of the figure, or use the buttons.</p>`;

const kitSource = readFileSync(join(HERE, "iso-kit.mjs"), "utf8").replace(/^export /gm, "");
const html = k.pageHtml({
  title: "Architecture One tablet pipeline",
  theme: "light",
  body: `<div class="pipeline-page">${body}</div>`,
  script: kitSource + live,
  width: 1180,
});

writeFileSync(join(HERE, "index.html"), html);
console.log("wrote index.html", {
  bytes: Buffer.byteLength(html),
  solids: (html.match(/class="iso-solid/g) || []).length,
  paths: (html.match(/<path/g) || []).length,
  steps: STEPS.length,
});
