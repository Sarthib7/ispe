import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./iso-kit.mjs";
import * as G from "./lathe.mjs";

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
    title: "ONE intake",
    copy: "ONE releases the order after batch, material, equipment and warehouse readiness checks pass.",
    route: 0,
    stations: ["architecture", "wms"],
    links: ["one-wms"],
    doors: [0, 0],
  },
  {
    state: "wms.stock_checked",
    title: "Warehouse release, pick and stage",
    copy: "The WMS rack releases stock. The pick face scanner checks identity and the AMR stages the tote.",
    route: 1,
    stations: ["wms", "amr"],
    links: ["one-wms"],
    doors: [0, 0],
  },
  {
    state: "airlock.material_staged",
    title: "AMR delivery into the airlock",
    copy: "The fleet manager opens the outer door and sends the AMR into the interlocked airlock buffer.",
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
    copy: "MES releases the approved mission context to the orchestrator. The orchestrator decomposes logistics into retrieve, verify and dispense, execute batch, and sample closure tasks while MES keeps recipe and batch authority.",
    route: 6,
    stations: ["orchestrator"],
    links: ["mes-rto"],
    doors: [0, 0],
  },
  {
    state: "task1.retrieve_material",
    title: "Task 1 retrieves material",
    copy: "The orchestrator sends the AMR back to the material airlock and confirms the correct sealed container by scan. The robot then carries the container along the controlled lane toward dispensing.",
    route: 5,
    stations: ["retrieve", "airlock", "orchestrator"],
    links: ["rto-line"],
    doors: [0, 1],
  },
  {
    state: "task2.verify_dispense",
    title: "Task 2 verifies and dispenses",
    copy: "At dispensing, barcode or RFID identity, quality status, equipment status and operator identity are checked before material use. The analytical balance verifies the dispensed quantity inside the approved tolerance.",
    route: 7,
    stations: ["dispense", "ipc"],
    links: ["rto-line", "ipc-bus"],
    doors: [0, 0],
  },
  {
    state: "task3.compress_execute",
    title: "Task 3 executes tablet manufacturing",
    copy: "Wet granulation, drying and blending run inside qualified equipment while recipe parameters stay within validated ranges. The rotary press then compresses the blend, and force control rejects suspect tablets.",
    route: 10,
    stations: ["granulation", "blender", "press"],
    links: ["ipc-bus"],
    doors: [0, 0],
  },
  {
    state: "ipc.status_reported",
    title: "IPC and equipment report status",
    copy: "IPC instruments measure tablet weight, hardness and thickness while equipment sensors report process state. The values enter the MES evidence record so reviewers see valid results and exceptions.",
    route: 12,
    stations: ["ipc", "coater", "inspection"],
    links: ["ipc-bus"],
    doors: [0, 0],
  },
  {
    state: "sample.in_transit",
    title: "Sealed batch sample travels to QC",
    copy: "The sample vial is sealed on the AMR and sent along the QC branch while the batch tote remains in manufacturing custody.",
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
    links: ["sample-qc", "qc-one"],
    doors: [0, 0],
  },
  {
    state: "one.status_closed",
    title: "Mission completion and records closure",
    copy: "MES closes the batch-critical record. QC returns the result to LIMS. ONE receives operational status and evidence links.",
    route: 18,
    stations: ["architecture", "records", "qc"],
    links: ["qc-one", "one-wms"],
    doors: [0, 0],
  },
];

const STEP_DETAILS = [
  {
    proof: "Order context, approved material status, equipment suitability and warehouse readiness.",
    owner: "ONE coordinates. MES, WMS and LIMS keep their own authority.",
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
    owner: "MES receives the manufacturing delivery. ONE receives visibility.",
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
    jobName: "Mission decomposition",
    jobEquipment: "MES terminal, ONE control and the real-time orchestrator console",
    jobInput: "Approved batch mission, recipe context, equipment suitability and material custody state",
    jobOutput: "Tasks T1 retrieve, T2 verify and dispense, T3 execute batch and T4 sample and close",
    jobEvidence: "Mission ID, task list, route state, assignments, timestamps and escalation owner",
  },
  {
    proof: "Tote scan, location scan, robot or operator identity, airlock exit time and lane arrival.",
    owner: "The orchestrator owns task execution. MES owns batch impact.",
    exception: "A wrong container or wrong zone stops the handover before use.",
    jobName: "Container retrieval",
    jobEquipment: "AMR, interlocked material airlock, retrieval scan portal and sealed tote",
    jobInput: "Approved container staged in the material airlock",
    jobOutput: "Correct sealed container in controlled transit toward dispensing",
    jobEvidence: "Tote identity, location scan, robot identity, door events, route and custody timestamps",
  },
  {
    proof: "Barcode or RFID, scale weight, operator identity, equipment status and tolerance result.",
    owner: "Qualified dispensing equipment and MES own the batch-critical evidence.",
    exception: "An out-of-tolerance weight or identity mismatch blocks dispensing.",
    jobName: "Identity and dispense verification",
    jobEquipment: "Dispensing bench, analytical balance, draft shield, scan arch and operator terminal",
    jobInput: "Correct container at dispensing with approved target quantity",
    jobOutput: "Verified dispensed quantity ready for equipment charging",
    jobEvidence: "Lot identity, quality status, scale status, weight result, tolerance and operator identity",
  },
  {
    proof: "Torque or power, spray rate, temperature, moisture or NIR, blend time and compression force.",
    owner: "Qualified equipment controls the process. MES owns batch review.",
    exception: "A critical alarm escalates to MES. The orchestrator does not choose alternate equipment.",
    jobName: "Validated batch execution",
    jobEquipment: "High-shear granulator, fluid bed dryer, bin blender, rotary press and process utilities",
    jobInput: "Verified dispensed materials and approved recipe parameters",
    jobOutput: "Compressed tablet cores inside validated process control",
    jobEvidence: "Impeller torque or power, spray rate, product temperature, moisture or NIR, blend time, press force and rejects",
  },
  {
    proof: "IPC status, tablet weight, hardness, thickness, coating state, vision result and exception evidence.",
    owner: "MES and QA use review by exception.",
    exception: "A critical IPC or inspection failure enters the deviation or quality review path.",
    jobName: "IPC evidence report",
    jobEquipment: "IPC bus, weight hardness thickness testers, vision inspection, process sensors and MES terminal",
    jobInput: "Running process state and compressed tablet samples",
    jobOutput: "IPC status, sensor context and exception evidence posted to MES",
    jobEvidence: "Tablet weight, hardness, thickness, vision result, sensor values, alarm state and timestamps",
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
    owner: "MES closes batch-critical records. LIMS closes quality results. ONE shows status.",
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
const effectLine = (points, className = "") =>
  `<path class="effect-line${className ? ` ${className}` : ""}" d="${k.pathOf(points.map((point) => at(point)))}"/>`;
const effectPoint = (point, className = "evidence-packet", radius = 1.35) => {
  const [x, y] = at(point);
  return `<circle class="${className}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius}"/>`;
};
const effectTextOnTop = (x, y, z, text, size = 1.8, className = "") => {
  const transform = k.topMatrix([x, y], z, P, "x");
  return `<text class="iso-face-text effect-text${className ? ` ${className}` : ""}" transform="${transform}" font-size="${size}" text-anchor="middle">${escapeHtml(text)}</text>`;
};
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
const tint = (svg, color, className = "") => `<g class="tint tint-${color}${className ? ` ${className}` : ""}">${svg}</g>`;
const zFrame = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const turned = (profile, frame, tone = "hi", options = {}) =>
  S(G.solidOf(profile, frame, P, { steps: options.steps ?? 44, smooth: options.smooth ?? true, bevel: options.bevel ?? 0 }), {
    tone,
    crease: options.crease ?? "lo",
    inner: options.inner ?? "",
    lit: options.lit ?? false,
  });
const turnedDisc = (s0, s1, r, frame, tone = "mid", options = {}) =>
  S(G.disc(s0, s1, r, frame, P, { steps: options.steps ?? 30, bevel: options.bevel ?? 0 }), { tone, crease: options.crease ?? "faint", lit: options.lit ?? false });
const turnedBand = (profile, frame, tone = "mid", options = {}) =>
  S(G.bandOfProfile(profile, frame, P, { steps: options.steps ?? 44, smooth: options.smooth ?? false, bevel: options.bevel ?? 0 }), { tone, crease: options.crease ?? "lo", lit: options.lit ?? false });
const seamOn = (frame, s, r, options = {}) => L(G.arcOf(frame, s, r, P, options), { tone: options.tone ?? "faint" });
const circleOn = (frame, s, r, options = {}) => L(G.circleOf(frame, s, r, P, options.steps ?? 36), { tone: options.tone ?? "lo" });
const quad3 = (points) => k.pathOf(points.map((point) => at(point)), true);
const glassPanel = (points, className = "glass-panel") => `<path class="${className}" d="${quad3(points)}"/>`;
const boltCircle = (frame, s, r, count, options = {}) =>
  D(G.dotsOf(frame, s, r, count, P, { all: options.all ?? true, fade: options.fade }), { size: options.size ?? 0.34, tone: options.tone ?? "mid" });
const equipmentSkid = (plan, color = "green") => [
  slab(plan, 0.45, 1.6, "lo", { steps: 4, bevel: 0.22, crease: "none" }),
  L(k.planOutline(k.insetPlan(plan, 3), 2.05, P, 4), { tone: "faint" }),
  tint(slab({ x: plan.x + 3, y: plan.y + 2.2, w: plan.w - 6, d: 2.2, r: 0.7 }, 2.08, 0.55, "mid", { steps: 2, bevel: 0.08, crease: "none" }), color),
  cornerDots(plan, 2.1, 5, 0.32),
].join("");
const beacon = (x, y, z, name) => `<g class="beacon" data-beacon="${name}">${[
  cyl(x, y, 2.8, z, 1.1, "lo", { steps: 18, bevel: 0.15 }),
  `<g class="beacon-lens">${tint(cyl(x, y, 2.25, z + 1.1, 3.4, "hi", { steps: 22, bevel: 0.25, crease: "lo" }), "red")}</g>`,
  pilot([x, y, z + 4.8], "red", 0.9),
].join("")}</g>`;
const alarmStrip = (plan, z, h, color = "red") => `<g class="alarm-strip">${tint(slab(plan, z, h, "hi", { steps: 3, bevel: 0.16, crease: "lo" }), color)}</g>`;
const rotatedChamferedRect = (halfY, halfZ, chamfer, degrees) => {
  const base = [
    [-halfY + chamfer, -halfZ],
    [halfY - chamfer, -halfZ],
    [halfY, -halfZ + chamfer],
    [halfY, halfZ - chamfer],
    [halfY - chamfer, halfZ],
    [-halfY + chamfer, halfZ],
    [-halfY, halfZ - chamfer],
    [-halfY, -halfZ + chamfer],
  ];
  const angle = degrees * Math.PI / 180;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return base.map(([y, z]) => [y * c - z * s, y * s + z * c]);
};
const vectorAt = (center, direction, distance) => [
  center[0] + direction[0] * distance,
  center[1] + direction[1] * distance,
  center[2] + direction[2] * distance,
];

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
  out.push(labelOnTop(label.x + label.w / 2, label.y + 4.7, 0.8, "ONE", 2.2));
  return out.join("");
}

function zoneInlays() {
  const zones = [
    { plan: { x: -325, y: -132, w: 150, d: 82, r: 8 }, text: "ONE CONTROL" },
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
  out.push(wireWorld([[-286, -82, 3], [-286, -38, 3], [-274, -38, 3], [-274, 22, 3], [-238, 42, 3]], { link: "one-wms", tone: "purple", flow: true }));
  out.push(wireWorld([[-262, -82, 3], [-262, -38, 3.2], [-44, -38, 3.2], [-42, -72, 3.2]], { link: "one-mes", tone: "purple" }));
  out.push(wireWorld([[-238, 42, 3], [-238, 22, 3], [-134, 22, 3], [-134, 50, 3], [-126, 50, 3]], { link: "wms-airlock", tone: "blue", flow: true }));
  out.push(wireWorld([[-92, 50, 3], [-92, 22, 3], [-12, 22, 3], [-12, -38, 3], [-42, -38, 3], [-42, -68, 3]], { link: "airlock-mes", tone: "purple", flow: true }));
  out.push(wireWorld([[-24, -68, 3], [-24, -38, 3], [18, -38, 3], [18, 66, 3]], { link: "mes-rto", tone: "purple", flow: true }));
  out.push(wireWorld([[18, 66, 2.5], [72, 58, 2.5]], { link: "rto-line", tone: "blue", flow: true }));
  out.push(wireWorld([[318, 66, 5], [318, 20, 5], [296, -28, 5], [270, -58, 5]], { link: "sample-qc", tone: "magenta", flow: true }));
  out.push(wireWorld([[246, -96, 6], [246, -38, 6], [-236, -38, 6], [-236, -82, 6]], { link: "qc-one", tone: "purple", flow: true }));
  return out.join("");
}

function mainRails() {
  const out = [];
  for (const y of [LANE_Y - 6, LANE_Y + 6]) {
    out.push(slab({ x: -282, y: y - 0.8, w: 612, d: 1.6, r: 0.5 }, 0.12, 0.28, "mid", { steps: 2, bevel: 0.08, crease: "none" }));
  }
  for (let x = -276; x <= 324; x += 24) {
    out.push(slab({ x: x - 4.5, y: LANE_Y - 0.55, w: 9, d: 1.1, r: 0.35 }, 0.16, 0.2, "lo", { steps: 2, bevel: 0, crease: "none" }));
  }
  for (const x of [-282, 330]) {
    out.push(cyl(x, LANE_Y, 2.6, 0.12, 0.32, "mid", { steps: 18, crease: "none" }));
    out.push(D([at([x, LANE_Y, 0.5])], { size: 0.42 }));
  }
  for (let index = 12; index < ROUTE_POINTS.length - 1; index++) {
    const a = ROUTE_POINTS[index];
    const b = ROUTE_POINTS[index + 1];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy) || 1;
    const nx = (-dy / length) * 5.5;
    const ny = (dx / length) * 5.5;
    out.push(beamBetween([a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], 1.2, 0.12, 0.25, "mid", { bevel: 0.04, crease: "none" }));
    out.push(beamBetween([a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], 1.2, 0.12, 0.25, "mid", { bevel: 0.04, crease: "none" }));
    const unx = -dy / length;
    const uny = dx / length;
    for (let run = 8; run < length - 4; run += 16) {
      const share = run / length;
      const px = a[0] + dx * share;
      const py = a[1] + dy * share;
      out.push(beamBetween([px - unx * 4.5, py - uny * 4.5], [px + unx * 4.5, py + uny * 4.5], 1.05, 0.14, 0.18, "lo", { bevel: 0, crease: "none" }));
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
  out.push(faceScreen(-78, -306, 48, -270, 66, "ONE", 5));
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
  out.push(dynamicTextOnTop(screen.x + screen.w / 2, screen.y + 7.5, 29.25, "READY", 2.6, "one"));
  out.push(D([at([-228, -80, 29]), at([-218, -80, 29]), at([-208, -80, 29])], { size: 0.8, tone: "mid" }));
  out.push(slab({ x: -198, y: -101, w: 8, d: 18, r: 1.5 }, 29, 1.4, "lo", { steps: 3, bevel: 0.2 }));
  out.push(labelOnTop(-276, -119, 77.2, "ONE CONTROL", 1.7));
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
    tint(slab({ x: x + 2, y: y + 1, w: 24, d: 1.4, r: 0.4 }, z + 8.8, 1.1, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "blue"),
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
      out.push(tint(slab({ x: x0, y: y - 1.3, w: x1 - x0, d: 2.6, r: 0.6 }, z, 2.2, "mid", { steps: 2, bevel: 0.15 }), "blue"));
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
  out.push(tint(slab({ x: -180, y: 64.5, w: 24, d: 1.2, r: 0.4 }, 8, 15, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "blue"));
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
  out.push(tint(slab({ x: -130, y: 52.4, w: 76, d: 2.2, r: 0.7 }, 2.9, 0.7, "hi", { steps: 2, bevel: 0.08, crease: "none" }), "amber"));
  out.push(tint(slab({ x: -130, y: 97.4, w: 76, d: 2.2, r: 0.7 }, 2.9, 0.7, "hi", { steps: 2, bevel: 0.08, crease: "none" }), "amber"));

  // Low stainless side curbs keep the chamber readable while showing the pass-through interior.
  for (const y of [54, 98]) {
    out.push(slab({ x: -134, y: y - 1.8, w: 87, d: 3.6, r: 0.8 }, 2.8, 8, "mid", { steps: 3, bevel: 0.25 }));
    out.push(tint(slab({ x: -132, y: y - 1.1, w: 83, d: 1.1, r: 0.4 }, 10.8, 1.1, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "amber"));
  }

  // Structural posts and roof frame make the unit read as an enclosed pass-through chamber.
  for (const x of [-132, -48]) {
    for (const y of [54, 98]) {
      out.push(slab({ x: x - 2.4, y: y - 2.4, w: 4.8, d: 4.8, r: 0.9 }, 2.8, 43, "mid", { steps: 3, bevel: 0.28 }));
      out.push(D([at([x, y, 45.8])], { size: 0.42 }));
    }
  }
  for (const y of [54, 98]) {
    out.push(slab({ x: -134, y: y - 2, w: 88, d: 4, r: 1 }, 45.8, 3.2, "mid", { steps: 2, bevel: 0.22 }));
    out.push(tint(slab({ x: -126, y: y - 0.9, w: 72, d: 1.2, r: 0.4 }, 49, 0.9, "hi", { steps: 2, bevel: 0.05, crease: "none" }), "amber"));
  }
  for (const x of [-132, -48]) out.push(slab({ x: x - 2, y: 54, w: 4, d: 44, r: 1 }, 45.8, 3.2, "mid", { steps: 2, bevel: 0.2 }));
  out.push(slab({ x: -124, y: 57, w: 68, d: 38, r: 2.5 }, 46.2, 1.2, "lo", { steps: 4, bevel: 0.12, crease: "none" }));

  // Pressure and purge gauge on the chamber roof.
  out.push(cyl(-91, 76, 7.2, 48.8, 3.2, "hi", { steps: 48, bevel: 0.4, crease: "lo" }));
  out.push(L(k.ring(-91, 76, 5.2, 52, P, 40), { tone: "lo" }));
  const ticks = k.radialTicks(-91, 76, 5.8, 20, 5, 52.1, [0.8, 1.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(L(k.lineOnTop([-91, 76], [-88, 73], 52.2, P), { tone: "hi", free: "start" }));

  // Interlock panel, paired state lamps, scan curtain and alarm beacon.
  out.push(scanBeam([-92, 58, 24], [-92, 94, 24], "airlock"));
  out.push(pilot([-128.5, 53, 42], "red", 1.05));
  out.push(pilot([-124.5, 53, 42], "green", 1.05));
  out.push(pilot([-56.5, 99, 42], "red", 1.05));
  out.push(pilot([-52.5, 99, 42], "green", 1.05));
  const interlock = { x: -47, y: 88, w: 10, d: 11, r: 1.4 };
  out.push(slab(interlock, 18, 17, "hi", { steps: 3, bevel: 0.28, crease: "lo" }));
  out.push(tint(slab({ x: -46, y: 98.2, w: 8, d: 1, r: 0.35 }, 25, 5, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "amber"));
  out.push(D([at([-44.5, 97.5, 24]), at([-41.5, 97.5, 24]), at([-44.5, 97.5, 29])], { size: 0.55, tone: "mid" }));
  out.push(labelOnTop(-42, 85, 35.2, "ILK", 1.5));
  out.push(beacon(-126, 54, 49, "airlock"));
  return station("airlock", out.join(""));
}

function doorPanel(part, x) {
  const plan = { x: x - 1.6, y: 59, w: 3.2, d: 35, r: 0.8 };
  const seam = L(k.sideSeam(plan, 29, P, 2), { tone: "faint" });
  const faceX = x + 1.75;
  const windowPanel = glassPanel([
    [faceX, 65, 17],
    [faceX, 88, 17],
    [faceX, 88, 31],
    [faceX, 65, 31],
  ], "glass-panel door-window");
  const pieces = [
    slab(plan, 6, 34, "hi", { steps: 2, bevel: 0.25, crease: "lo", inner: seam }),
    tint(slab({ x: x - 1.8, y: 59.5, w: 3.6, d: 2, r: 0.5 }, 7, 32, "mid", { steps: 2, bevel: 0.12, crease: "none" }), "amber"),
    tint(slab({ x: x - 1.8, y: 91.5, w: 3.6, d: 2, r: 0.5 }, 7, 32, "mid", { steps: 2, bevel: 0.12, crease: "none" }), "amber"),
    windowPanel,
    slab({ x: x + 1.9, y: 86, w: 1.1, d: 2.2, r: 0.4 }, 15, 15, "mid", { steps: 2, bevel: 0.1, crease: "none" }),
    D([at([x, 63, 40]), at([x, 90, 40])], { size: 0.42 }),
    pilot([x + 1.5, 62, 37], part === "outer-door" ? "red" : "green", 0.95),
    ...(part === "outer-door" ? [alarmStrip({ x: x - 1.9, y: 61, w: 3.8, d: 1.5, r: 0.4 }, 8, 29)] : []),
  ];
  return `<g data-part="${part}">${pieces.join("")}</g>`;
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

  // Dispensing bench with a lower shelf and adjustable feet.
  const bench = { x: 52, y: 43, w: 49, d: 25, r: 2.5 };
  for (const [x, y] of [[56, 47], [97, 47], [56, 64], [97, 64]]) {
    out.push(cyl(x, y, 1.7, 2, 9, "mid", { steps: 14, crease: "none" }));
    out.push(cyl(x, y, 2.2, 1.2, 1, "lo", { steps: 14 }));
  }
  out.push(slab(bench, 10.8, 3.2, "hi", { steps: 4, bevel: 0.45, crease: "lo", inner: L(k.sideSeam(bench, 12.3, P, 4), { tone: "faint" }) }));
  out.push(slab({ x: 56, y: 47, w: 39, d: 15, r: 1.5 }, 4.5, 1.4, "lo", { steps: 3, bevel: 0.15, crease: "none" }));
  out.push(tint(slab({ x: 54, y: 66.2, w: 43, d: 1.2, r: 0.4 }, 11.6, 1.3, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "green"));

  // Analytical balance: base, pan, draft shield glass, frame posts and weight display.
  const balance = { x: 82, y: 47, w: 22, d: 18, r: 1.8 };
  out.push(slab(balance, 14, 3.2, "mid", { steps: 3, bevel: 0.3, crease: "lo" }));
  out.push(cyl(93, 56, 4.2, 17.2, 1.1, "hi", { steps: 28, bevel: 0.2, crease: "lo" }));
  out.push(cyl(93, 56, 1.4, 18.3, 3.2, "mid", { steps: 14, crease: "none" }));
  out.push(cyl(93, 56, 4.8, 21.5, 0.9, "hi", { steps: 28, crease: "lo" }));
  for (const [x, y] of [[84, 49], [102, 49], [84, 63], [102, 63]]) {
    out.push(slab({ x: x - 0.55, y: y - 0.55, w: 1.1, d: 1.1, r: 0.3 }, 17.2, 15, "mid", { steps: 2, bevel: 0.06, crease: "none" }));
  }
  out.push(glassPanel([[85, 63.4, 18], [101.5, 63.4, 18], [101.5, 63.4, 31], [85, 63.4, 31]]));
  out.push(glassPanel([[84.6, 50, 18], [84.6, 63, 18], [84.6, 63, 31], [84.6, 50, 31]]));
  out.push(glassPanel([[101.8, 50, 18], [101.8, 63, 18], [101.8, 63, 31], [101.8, 50, 31]]));
  out.push(slab({ x: 84, y: 48.4, w: 18.8, d: 15, r: 1.2 }, 31.5, 1.2, "mid", { steps: 3, bevel: 0.14 }));
  out.push(screenWell({ x: 86, y: 50, w: 14, d: 7, r: 1.2 }, 17.35));
  out.push(dynamicTextOnTop(93, 53.5, 17.5, "0.0 g", 1.8, "scale"));
  out.push(pilot([101, 61, 17.8], "green", 1.1));

  // Identity scan arch over the lane, plus a compact operator terminal near the pick face.
  out.push(cyl(72, 76, 14, 1.8, 3, "mid", { steps: 48, bevel: 0.3 }));
  out.push(cyl(72, 76, 10.5, 4.8, 1.8, "hi", { steps: 48, bevel: 0.3, crease: "lo" }));
  out.push(L(k.ring(72, 76, 8.2, 6.6, P, 44), { tone: "faint" }));
  out.push(`<path class="scan-beam" data-beam="rfid" d="${k.planOutline({ x: 56, y: 60, w: 32, d: 32, r: 5 }, 2.35, P, 5)}"/>`);
  out.push(portal("dispense-scan", 72, 57, 95, 2, 42, "dispense"));
  const ped = { x: 93, y: 90, w: 15, d: 14, r: 2 };
  out.push(slab(ped, 1, 25, "hi", { steps: 4, bevel: 0.45, crease: "lo" }));
  out.push(tint(slab({ x: 95, y: 102.8, w: 10, d: 1, r: 0.4 }, 8, 11, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "green"));
  out.push(faceScreen(104, 95, 15, 105, 23, "ID", 2.5));
  out.push(pilot([100, 92, 26], "green", 1.3));
  out.push(slab({ x: 53, y: 72, w: 26, d: 18, r: 2 }, 0.8, 0.9, "lo", { steps: 3, bevel: 0.12, crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan({ x: 53, y: 72, w: 26, d: 18, r: 2 }, 3), 1.75, P, 3), { tone: "faint" }));
  out.push(labelOnTop(77, 45, 14.4, "DISPENSE", 2));
  return station("dispense", out.join(""));
}

function granulation() {
  const out = [];
  const cx = 112, cy = 34;
  const skid = { x: 94, y: 18, w: 39, d: 35, r: 3.5 };
  out.push(equipmentSkid(skid, "green"));
  for (const [x, y] of [[99, 23], [128, 23], [99, 48], [128, 48]]) {
    out.push(cyl(x, y, 2.2, 2, 3.5, "lo", { steps: 16 }));
    out.push(cyl(x, y, 1.2, 5.5, 1.2, "mid", { steps: 12 }));
  }

  // High-shear granulator: a conical stainless bowl with a domed clamped lid.
  const GF = zFrame(cx, cy, 8);
  const bowlProfile = [
    [0, 7.5],
    [3, 7.5],
    [5, 10, 1],
    [8, 13, 1],
    [22, 13],
    [24, 14.2],
    [26, 14.2],
    [28, 13.2, 1],
    [31, 9.5, 1],
    [34, 4.8, 1],
    [36, 1.2],
  ];
  const bowlSeams = [
    G.arcOf(GF, 6, 10.8, P, { slope: 1.2 }),
    G.arcOf(GF, 24, 14.2, P),
    G.arcOf(GF, 26, 14.2, P),
  ].join("");
  out.push(turned(bowlProfile, GF, "hi", { steps: 52, inner: L(bowlSeams, { tone: "faint" }) }));
  out.push(cyl(cx, cy, 14.7, 32.7, 2.2, "mid", { steps: 52, bevel: 0.28 }));
  const faultRingProfile = [[0, 13.65], [0, 14.85], [0.9, 14.85], [0.9, 13.65], [0, 13.65]];
  out.push(`<g class="fault-ring">${tint(turnedBand(faultRingProfile, zFrame(cx, cy, 34.75), "hi", { steps: 52 }), "red")}</g>`);
  out.push(D(Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI * 2 / 10;
    return at([cx + Math.cos(a) * 13.4, cy + Math.sin(a) * 13.4, 35]);
  }), { size: 0.34 }));
  out.push(cyl(cx, cy, 3.2, 43.7, 6.5, "mid", { steps: 24, crease: "none" }));
  out.push(cyl(cx, cy, 4.6, 50.2, 2, "hi", { steps: 28, bevel: 0.25, crease: "lo" }));
  out.push(cyl(cx - 7, cy - 3, 3.4, 39.5, 5.8, "mid", { steps: 24, crease: "none" }));
  out.push(cyl(cx - 7, cy - 3, 4.6, 45.3, 1.6, "hi", { steps: 28, bevel: 0.2, crease: "lo" }));
  out.push(tint(cyl(cx - 7, cy - 3, 3.1, 46.9, 1.1, "hi", { steps: 22, crease: "lo" }), "green"));

  // Impeller and chopper ports project from the bowl wall.
  const impeller = G.frameAlong([cx, cy + 13, 25], [0, 1, 0]);
  out.push(turnedDisc(0, 2.8, 5.1, impeller, "mid", { steps: 32, bevel: 0.18 }));
  out.push(turnedDisc(2.8, 8.4, 3.4, impeller, "hi", { steps: 28, crease: "lo" }));
  out.push(boltCircle(impeller, 2.9, 4.15, 8, { size: 0.3 }));
  out.push(circleOn(impeller, 8.5, 2.1, { tone: "lo", steps: 24 }));
  const chopper = G.frameAlong([cx + 12.8, cy + 2, 30], [1, 0, 0]);
  out.push(turnedDisc(0, 2.2, 3.5, chopper, "mid", { steps: 26 }));
  out.push(turnedDisc(2.2, 6.2, 2.2, chopper, "hi", { steps: 22, crease: "lo" }));
  out.push(boltCircle(chopper, 2.3, 2.8, 6, { size: 0.25 }));

  // Discharge valve and actuator at the bowl bottom.
  const discharge = G.frameAlong([cx + 6.8, cy + 4, 12], [1, 0, 0]);
  out.push(turnedDisc(0, 9, 2.4, discharge, "mid", { steps: 22 }));
  out.push(turnedDisc(9, 11.5, 3.4, discharge, "hi", { steps: 24, crease: "lo" }));
  out.push(slab({ x: 126, y: 36, w: 8, d: 8, r: 1.4 }, 14, 8, "mid", { steps: 3, bevel: 0.25 }));
  out.push(cyl(130, 40, 2.2, 22, 4, "hi", { steps: 18, bevel: 0.2, crease: "lo" }));

  // Spray lance and NIR probe.
  out.push(cyl(101, 47, 2.2, 31, 9, "mid", { steps: 18, crease: "none" }));
  out.push(scanBeam([102, 46, 38], [111, 38, 38], "nir"));
  out.push(cyl(122, 45, 1.7, 39, 8, "mid", { steps: 16, crease: "none" }));
  out.push(scanBeam([121, 44, 43], [114, 38, 43], "spray"));

  // Control pedestal with green operator panel and the line A fault beacon.
  const panel = { x: 129, y: 53, w: 16, d: 14, r: 2 };
  out.push(slab(panel, 2, 27, "hi", { steps: 4, bevel: 0.45, crease: "lo", inner: L(k.sideSeam(panel, 16, P, 4), { tone: "faint" }) }));
  out.push(tint(slab({ x: 131, y: 65.8, w: 12, d: 1.2, r: 0.4 }, 9, 15, "mid", { steps: 2, bevel: 0.1, crease: "none" }), "green"));
  out.push(faceScreen(67, 131.5, 17, 142.5, 25, "HSG", 2.8));
  out.push(pilot([136, 61, 28.4], "green", 1.1));
  out.push(beacon(139, 60, 29, "process"));
  out.push(alarmStrip({ x: 129.5, y: 52.4, w: 15, d: 2.2, r: 0.6 }, 25, 3.1));
  out.push(labelOnTop(cx, 16, 2.2, "GRAN LINE A", 1.9));

  // Fluid bed dryer behind the granulator, with inlet air handling and filter housing.
  const fx = 148, fy = 18;
  const fskid = { x: 132, y: 2, w: 34, d: 31, r: 3 };
  out.push(equipmentSkid(fskid, "green"));
  const airbox = { x: 134, y: 5, w: 19, d: 20, r: 2.2 };
  out.push(slab(airbox, 2, 17, "mid", { steps: 4, bevel: 0.45, inner: L(k.sideSeam(airbox, 10, P, 4), { tone: "faint" }) }));
  out.push(faceSlots(25, [
    [136, 5.5, 150, 8, 0.7],
    [136, 10, 150, 12.5, 0.7],
  ]));
  out.push(tint(slab({ x: 151, y: 7, w: 1.4, d: 15, r: 0.5 }, 4, 12, "hi", { steps: 2, bevel: 0.08, crease: "none" }), "green"));
  out.push(cyl(fx - 6, fy + 3, 3, 18, 10, "mid", { steps: 22, crease: "none" }));
  const inlet = G.frameAlong([fx - 6, fy + 3, 28], [1, 0, 0]);
  out.push(turnedDisc(0, 8, 3, inlet, "mid", { steps: 24 }));
  out.push(cyl(fx, fy, 7.2, 18, 11, "hi", { steps: 40, bevel: 0.35, crease: "lo" }));
  out.push(cyl(fx, fy, 8.8, 29, 16, "hi", { steps: 44, bevel: 0.35, crease: "lo" }));
  out.push(L(k.sideArc(fx, fy, 8.8, 37, P, 28), { tone: "faint" }));
  const sight = G.frameAlong([fx, fy + 8.8, 37], [0, 1, 0]);
  out.push(turnedDisc(0, 1.2, 3.2, sight, "mid", { steps: 22 }));
  out.push(circleOn(sight, 1.3, 2.1, { tone: "lo", steps: 22 }));
  const expansionFrame = zFrame(fx, fy, 45);
  const expansionProfile = [[0, 8], [2, 8], [10, 12, 1], [18, 14], [20, 14]];
  const expansionSeam = G.arcOf(expansionFrame, 2, 8, P) + G.arcOf(expansionFrame, 18, 14, P);
  out.push(turned(expansionProfile, expansionFrame, "hi", { steps: 48, inner: L(expansionSeam, { tone: "faint" }) }));
  out.push(cyl(fx, fy, 13.3, 65, 15, "hi", { steps: 48, bevel: 0.4, crease: "lo" }));
  out.push(L([69, 74, 78].map((z) => k.sideArc(fx, fy, 13.3, z, P, 32)).join(""), { tone: "faint" }));
  out.push(cyl(fx, fy, 11.4, 80, 3.2, "mid", { steps: 44, bevel: 0.3 }));
  for (const dx of [-5, 0, 5]) {
    out.push(cyl(fx + dx, fy - 2, 1.5, 83.2, 3.4, "mid", { steps: 14, crease: "none" }));
    out.push(cyl(fx + dx, fy - 2, 1.9, 86.6, 0.9, "hi", { steps: 14, crease: "lo" }));
  }
  out.push(tint(cyl(fx + 10.5, fy + 7, 1.8, 65, 14, "hi", { steps: 18, crease: "lo" }), "green"));
  out.push(pilot([fx, fy, 84.5], "green", 1.25));
  out.push(labelOnTop(fx, -1, 2.2, "FLUID BED", 1.8));
  return station("granulation", out.join(""));
}

function blender() {
  const out = [];
  const cx = 176, cy = 42, cz = 25;
  const skid = { x: 155, y: 24, w: 43, d: 38, r: 3.5 };
  out.push(equipmentSkid(skid, "green"));
  for (const x of [160, 192]) {
    out.push(slab({ x: x - 3, y: cy - 6, w: 6, d: 12, r: 1.2 }, 2, 5, "lo", { steps: 3, bevel: 0.25 }));
    out.push(slab({ x: x - 2.3, y: cy - 3.5, w: 4.6, d: 7, r: 1 }, 6, 22, "mid", { steps: 3, bevel: 0.28 }));
    out.push(D([at([x, cy - 3, 28]), at([x, cy + 3, 28])], { size: 0.36 }));
  }

  // Rotating shaft, bearings and a tilted square IBC bin clamped between the end frames.
  const axis = G.frameAlong([cx, cy, cz], [1, 0, 0]);
  out.push(turnedDisc(-20, 20, 1.5, axis, "mid", { steps: 18 }));
  const binPoly = rotatedChamferedRect(11, 11, 2.4, -22);
  const clampPoly = rotatedChamferedRect(11.8, 11.8, 2.7, -22);
  out.push(S(G.prismOf(axis, binPoly, -14, 14, P), { tone: "hi", crease: "lo" }));
  for (const [s0, s1] of [[-14.5, -11.4], [11.4, 14.5]]) {
    out.push(tint(S(G.prismOf(axis, clampPoly, s0, s1, P), { tone: "mid", crease: "lo" }), "green"));
  }
  for (const x of [cx - 17.5, cx + 17.5]) {
    const bearing = G.frameAlong([x, cy, cz], [1, 0, 0]);
    out.push(turnedDisc(-1.8, 1.8, 5.2, bearing, "mid", { steps: 28, bevel: 0.2 }));
    out.push(circleOn(bearing, x < cx ? -1.9 : 1.9, 3.2, { tone: "lo", steps: 24 }));
    out.push(boltCircle(bearing, x < cx ? -1.9 : 1.9, 4.2, 6, { size: 0.28 }));
  }

  // Lid neck follows the tilted top face of the bin.
  const tilt = -22 * Math.PI / 180;
  const topNormal = [0, -Math.sin(tilt), Math.cos(tilt)];
  const lidCentre = vectorAt([cx, cy, cz], topNormal, 11);
  const lidFrame = G.frameAlong(lidCentre, topNormal);
  out.push(turnedDisc(0, 3.8, 4.3, lidFrame, "mid", { steps: 28, bevel: 0.18 }));
  out.push(turnedDisc(3.8, 5.2, 5, lidFrame, "hi", { steps: 30, bevel: 0.18, crease: "lo" }));
  out.push(boltCircle(lidFrame, 5.3, 4.1, 8, { size: 0.28 }));

  const motor = { x: 190, y: 49, w: 14, d: 13, r: 2 };
  out.push(slab(motor, 7, 16, "mid", { steps: 3, bevel: 0.35, crease: "lo" }));
  out.push(faceScreen(62, 191.5, 13, 201.5, 21, "IBC", 2.6));
  out.push(tint(slab({ x: 191, y: 61, w: 11, d: 1, r: 0.4 }, 9, 3, "hi", { steps: 2, bevel: 0.08, crease: "none" }), "green"));
  out.push(pilot([cx, cy, 40], "green", 1.35));
  out.push(labelOnTop(cx, 18, 2.2, "BIN BLEND", 2));
  return station("blender", out.join(""));
}

function press() {
  const out = [];
  const skid = { x: 198, y: 24, w: 50, d: 40, r: 3.5 };
  out.push(equipmentSkid(skid, "green"));
  const cab = { x: 201, y: 28, w: 44, d: 34, r: 4 };
  out.push(slab(cab, 2, 27, "hi", {
    steps: 5,
    bevel: 0.75,
    crease: "lo",
    inner: L([10, 22].map((z) => k.sideSeam(cab, z, P, 5)).join(""), { tone: "faint" }),
  }));
  out.push(faceSlots(62, [
    [205, 7, 218, 13, 1],
    [205, 16, 218, 21, 1],
  ]));
  out.push(faceScreen(62, 221, 12, 240, 25, "PRESS", 3.4));
  out.push(tint(slab({ x: 203, y: 61, w: 13, d: 1.1, r: 0.4 }, 5, 3, "hi", { steps: 2, bevel: 0.08, crease: "none" }), "green"));

  // Open compression compartment: rear frame first, turret and punches, then the front guard.
  for (const [x, y] of [[205, 31], [241, 31]]) {
    out.push(slab({ x: x - 1.8, y: y - 1.8, w: 3.6, d: 3.6, r: 0.8 }, 29, 20, "mid", { steps: 3, bevel: 0.22 }));
  }
  out.push(slab({ x: 203, y: 29, w: 42, d: 5, r: 1 }, 47, 4.5, "mid", { steps: 3, bevel: 0.25 }));
  out.push(cyl(222, 43, 14, 34, 4.2, "mid", { steps: 56, bevel: 0.4 }));
  out.push(cyl(222, 43, 12.4, 38.2, 2.4, "hi", { steps: 56, bevel: 0.3, crease: "lo" }));
  out.push(L(k.ring(222, 43, 10.2, 40.7, P, 48), { tone: "lo" }));
  out.push(L(k.radialTicks(222, 43, 11.2, 24, 4, 40.8, [0.7, 1.5], P).minor, { tone: "faint" }));
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI * 2 / 12;
    const x = 222 + Math.cos(a) * 8.4;
    const y = 43 + Math.sin(a) * 8.4;
    out.push(cyl(x, y, 0.82, 40.6, 4.5, "hi", { steps: 10, crease: "none" }));
    out.push(D([at([x, y, 40.5])], { size: 0.36, tone: "lo" }));
  }
  out.push(cyl(222, 43, 3.8, 40.5, 6, "mid", { steps: 24, crease: "none" }));
  out.push(cyl(222, 43, 5.4, 46.5, 2.2, "hi", { steps: 28, bevel: 0.22, crease: "lo" }));

  // Feed hopper, feed throat and powder level window.
  out.push(cyl(216, 36, 2.1, 43, 10, "mid", { steps: 18, crease: "none" }));
  const HF = zFrame(216, 36, 53);
  const hopperProfile = [[0, 2.1], [1.5, 2.1], [5, 4.8, 1], [10, 7.2], [12, 7.2]];
  out.push(turned(hopperProfile, HF, "hi", { steps: 36, inner: seamOn(HF, 10, 7.2) }));
  out.push(cyl(216, 36, 7.6, 65, 2, "mid", { steps: 32, bevel: 0.2 }));
  out.push(tint(cyl(219.5, 39, 1.2, 58, 3.8, "hi", { steps: 12, crease: "none" }), "green"));

  // Front safety glass, frame posts and interlock switches.
  out.push(glassPanel([[206, 57, 33], [238, 57, 33], [238, 57, 48], [206, 57, 48]]));
  for (const [x, y] of [[205, 57], [241, 57]]) {
    out.push(slab({ x: x - 1.8, y: y - 1.8, w: 3.6, d: 3.6, r: 0.8 }, 29, 22, "mid", { steps: 3, bevel: 0.22 }));
    out.push(pilot([x, y + 1.8, 43], "green", 0.9));
  }
  out.push(slab({ x: 203, y: 55, w: 42, d: 5, r: 1 }, 49, 4.5, "mid", { steps: 3, bevel: 0.25 }));
  out.push(D([at([207, 58, 53.5]), at([239, 58, 53.5])], { size: 0.38 }));

  // Force dial and moving needle keep their live positions.
  out.push(cyl(238, 35, 6.5, 55, 3.2, "hi", { steps: 40, bevel: 0.3, crease: "lo" }));
  out.push(L(k.ring(238, 35, 4.5, 58.2, P, 32), { tone: "lo" }));
  const ticks = k.radialTicks(238, 35, 5, 16, 4, 58.3, [0.7, 1.5], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(`<path data-part="force-needle" class="iso-line" data-tone="lit" data-free="start" d="${k.lineOnTop([238, 35], [241, 35], 58.5, P)}" style="stroke-width:1.05"/>`);

  // Tablet discharge chute and a small rejection gate.
  out.push(beamBetween([232, 57], [247, 83], 7, 6, 3, "mid"));
  out.push(tint(beamBetween([233, 58], [247, 81], 2, 9.2, 0.8, "hi", { bevel: 0.08 }), "green"));
  for (const [x, y] of [[238, 66], [242, 72], [246, 78]]) out.push(cyl(x, y, 1.6, 9, 1, "hi", { steps: 14, lit: true }));
  out.push(slab({ x: 246, y: 45, w: 9, d: 12, r: 1.5 }, 20, 16, "mid", { steps: 3, bevel: 0.3 }));
  out.push(faceScreen(57, 247, 25, 254, 33, "OPC", 2.1));
  out.push(pilot([222, 43, 55], "green", 1.5));
  out.push(labelOnTop(222, 18, 2.2, "ROTARY PRESS", 1.9));
  return station("press", out.join(""));
}

function coaterAndInspection() {
  const coat = [];
  const skid = { x: 255, y: 24, w: 45, d: 39, r: 3.5 };
  coat.push(equipmentSkid(skid, "green"));
  const pedestal = { x: 259, y: 29, w: 33, d: 28, r: 3 };
  coat.push(slab(pedestal, 2, 12, "mid", { steps: 4, bevel: 0.45, inner: L(k.sideSeam(pedestal, 8, P, 4), { tone: "faint" }) }));
  coat.push(faceScreen(57, 263, 5, 285, 11, "EXH", 2.3));

  // Horizontal perforated coating drum with a round front hatch.
  const DF = G.frameAlong([259, 42, 28], [1, 0, 0]);
  const drumProfile = [[0, 10.8], [1.5, 11.8], [22, 11.8], [24, 10.8]];
  coat.push(turned(drumProfile, DF, "hi", { steps: 48, inner: seamOn(DF, 2, 11.8) + seamOn(DF, 21, 11.8) }));
  coat.push(tint(turnedDisc(22.5, 27, 13, DF, "mid", { steps: 44, bevel: 0.22 }), "green"));
  coat.push(turnedDisc(27, 29.5, 11.6, DF, "hi", { steps: 44, bevel: 0.22, crease: "lo" }));
  coat.push(circleOn(DF, 29.7, 10.1, { tone: "lo", steps: 44 }));
  coat.push(circleOn(DF, 29.8, 6.4, { tone: "faint", steps: 36 }));
  for (const [r, count] of [[3.2, 8], [5.8, 12], [8.5, 16]]) {
    coat.push(D(G.dotsOf(DF, 29.9, r, count, P, { all: true }), { size: 0.34, tone: "lo" }));
  }
  coat.push(turnedDisc(29.5, 31.8, 2.7, DF, "mid", { steps: 24, bevel: 0.15 }));
  const handleAt = G.pointOf(DF, 31.9, 4.8, -0.6);
  coat.push(S(G.sphereOf(handleAt, 1.5, P, { steps: 20 }), { tone: "mid" }));

  // Spray lance and nozzle entering through the hatch centre.
  coat.push(turnedDisc(29.8, 39, 0.85, DF, "mid", { steps: 14 }));
  coat.push(S(G.sphereOf(G.pointOf(DF, 39.5, 0, 0), 1.8, P, { steps: 20 }), { tone: "hi" }));
  coat.push(scanBeam([298, 42, 28], [286, 42, 28], "spray-arm"));

  // Exhaust duct, fan grille and small control cabinet.
  coat.push(slab({ x: 263, y: 33, w: 9, d: 9, r: 1.2 }, 39, 18, "mid", { steps: 3, bevel: 0.25 }));
  coat.push(slab({ x: 261.5, y: 31.5, w: 12, d: 12, r: 1.5 }, 57, 3, "mid", { steps: 3, bevel: 0.2 }));
  coat.push(D(k.dotGrid(264, 34, 3, 3, 2.5, 60.1, P), { size: 0.32, tone: "lo" }));
  coat.push(scanBeam([268, 38, 41], [268, 38, 57], "coat-air"));
  coat.push(slab({ x: 288, y: 34, w: 13, d: 15, r: 2 }, 14, 20, "hi", { steps: 3, bevel: 0.35, crease: "lo" }));
  coat.push(faceScreen(49, 289.5, 21, 298.5, 31, "CT", 2.4));
  coat.push(tint(slab({ x: 289, y: 48, w: 10, d: 1, r: 0.4 }, 16, 3, "hi", { steps: 2, bevel: 0.08, crease: "none" }), "green"));
  coat.push(pilot([285, 42, 41], "green", 1.35));
  coat.push(labelOnTop(277, 18, 2.2, "COATER", 2));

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
  out.push(tint(slab({ x: 194, y: -75.5, w: 28, d: 1.2, r: 0.4 }, 6, 14, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "magenta"));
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
    out.push(tint(cyl(x, y, 1.6, 41, 1.2, "mid", { steps: 12 }), "magenta"));
  }
  const review = { x: 252, y: -118, w: 42, d: 32, r: 4 };
  out.push(slab(review, 1, 36, "hi", { steps: 4, bevel: 0.65, crease: "lo" }));
  out.push(faceScreen(-86, 258, 19, 286, 33, "QC", 3.8));
  out.push(tint(slab({ x: 256, y: -87.5, w: 27, d: 1.2, r: 0.4 }, 8, 15, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "magenta"));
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
    tint(cyl(296, -28, 5.8, 3.7, 1.1, "hi", { steps: 28, crease: "lo" }), "magenta"),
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

function stepEffects() {
  const out = [];

  // Step 6: the mission becomes four visible logistics tasks on the orchestrator console.
  const step6 = [];
  step6.push(`<g transform="${frontPlane(53)}"><path class="effect-face-panel" d="${flatRect(5, 12.5, 41, 27.5, 1.5)}"/>`);
  const tasks = [
    ["T1 RETRIEVE", "task-blue"],
    ["T2 VERIFY + DISPENSE", "task-green"],
    ["T3 EXECUTE BATCH", "task-green"],
    ["T4 SAMPLE + CLOSE", "task-magenta"],
  ];
  tasks.forEach(([label, tone], index) => {
    const z0 = 24.7 - index * 3.25;
    step6.push(`<path class="task-row ${tone}" d="${flatRect(7, z0 - 1.8, 39, z0 + 0.7, 0.55, 2)}"/>`);
    step6.push(`<text class="task-row-text" x="23" y="${-(z0 - 0.45)}" font-size="1.85" text-anchor="middle">${label}</text>`);
  });
  step6.push(`</g>`);
  step6.push(effectLine([[23, 53, 15], [23, 66, 8], [18, 76, 5]], "control-drop"));
  step6.push(effectPoint([18, 76, 5.6], "task-packet packet-blue", 1.5));
  out.push(`<g class="step-effect effect-step-6">${step6.join("")}</g>`);

  // Step 7: scan curtains, route cues and a target ring show controlled container retrieval.
  const step7 = [];
  for (const x of [-52, -20, 28]) {
    for (const z of [13, 23, 33]) step7.push(scanBeam([x, 58, z], [x, 94, z], `retrieve-${x}-${z}`));
  }
  step7.push(effectLine([[-52, 76, 1.7], [72, 76, 1.7]], "route-flow"));
  for (const x of [-40, -16, 8, 32, 56]) {
    step7.push(effectLine([[x - 2.4, 72.4, 2.1], [x + 2.4, 76, 2.1], [x - 2.4, 79.6, 2.1]], "motion-cue"));
  }
  step7.push(`<path class="effect-line target-ring" d="${k.ring(-20, 76, 15, 2.1, P, 44)}"/>`);
  step7.push(effectTextOnTop(-20, 96, 2.2, "TO DISPENSE", 1.8, "blue-text"));
  step7.push(effectPoint([-52, 76, 34], "scan-packet", 1.2));
  step7.push(effectPoint([-20, 76, 24], "scan-packet", 1.2));
  out.push(`<g class="step-effect effect-step-7">${step7.join("")}</g>`);

  // Step 8: the balance, quality status, identity scan and tolerance result become visible.
  const step8 = [];
  step8.push(scanBeam([72, 57, 44], [72, 76, 13], "identity-left"));
  step8.push(scanBeam([72, 95, 44], [72, 76, 13], "identity-right"));
  step8.push(scanBeam([72, 76, 42], [72, 76, 12], "identity-centre"));
  step8.push(glassPanel([[85, 63.4, 18], [101.5, 63.4, 18], [101.5, 63.4, 31], [85, 63.4, 31]], "glass-panel effect-glass-green"));
  step8.push(glassPanel([[84.6, 50, 18], [84.6, 63, 18], [84.6, 63, 31], [84.6, 50, 31]], "glass-panel effect-glass-green"));
  step8.push(`<path class="effect-line target-ring" d="${k.ring(93, 56, 6.2, 22.9, P, 34)}"/>`);
  step8.push(tint(slab({ x: 84.5, y: 47.8, w: 18.5, d: 5.2, r: 1 }, 32.9, 0.55, "hi", { steps: 2, bevel: 0.08, crease: "none" }), "green"));
  step8.push(effectTextOnTop(93.8, 50.4, 33.6, "1250.4 g PASS", 1.35, "green-text"));
  for (const [x, label] of [[59, "ID OK"], [72, "QS OK"]]) {
    step8.push(tint(slab({ x: x - 5, y: 67.5, w: 10, d: 4, r: 0.8 }, 14.2, 0.5, "hi", { steps: 2, bevel: 0.08, crease: "none" }), "green"));
    step8.push(effectTextOnTop(x, 69.5, 14.85, label, 1.3, "green-text"));
  }
  step8.push(`<g transform="${frontPlane(104)}"><path class="scale-readout-panel" d="${flatRect(94, 13.5, 107, 24.5, 1)}"/><text class="scale-readout-text" x="100.5" y="-18.4" font-size="1.9" text-anchor="middle">1250.4 g</text><text class="scale-readout-pass" x="100.5" y="-22.3" font-size="1.7" text-anchor="middle">PASS</text></g>`);
  step8.push(effectPoint([72, 76, 22], "scan-packet", 1.3));
  step8.push(effectPoint([93, 56, 24], "scan-packet", 1.2));
  out.push(`<g class="step-effect effect-step-8">${step8.join("")}</g>`);

  // Step 9: rotation cues, green run state and material flow connect the validated equipment train.
  const step9 = [];
  step9.push(`<path class="effect-line spin-cue" d="${G.arcOf(zFrame(112, 34, 39), 0, 16, P, { from: 0.1, to: 5.1 })}"/>`);
  step9.push(`<path class="effect-line spin-cue" d="${G.circleOf(G.frameAlong([176, 42, 25], [1, 0, 0]), 0, 12.8, P, 40)}"/>`);
  step9.push(`<path class="effect-line spin-cue" d="${k.ring(222, 43, 13.2, 42, P, 52)}"/>`);
  step9.push(effectLine([[130, 40, 20], [146, 42, 24], [162, 42, 28]], "process-flow"));
  step9.push(effectLine([[188, 42, 28], [204, 39, 40], [216, 36, 54]], "process-flow"));
  step9.push(effectLine([[216, 36, 54], [222, 43, 42], [232, 57, 11], [246, 78, 9]], "process-flow"));
  for (const point of [[139, 41, 23], [155, 42, 26], [197, 40, 34], [209, 38, 46], [226, 49, 30], [240, 69, 10]]) {
    step9.push(effectPoint(point, "material-packet", 1.15));
  }
  step9.push(effectTextOnTop(137, 59, 29.5, "RUN", 1.5, "green-text"));
  step9.push(effectTextOnTop(222, 31, 55.2, "RUN", 1.5, "green-text"));
  step9.push(effectTextOnTop(176, 28, 41.2, "BLEND", 1.45, "green-text"));
  out.push(`<g class="step-effect effect-step-9">${step9.join("")}</g>`);

  // Step 10: sensor values converge on the IPC bus, then travel as evidence toward MES and ONE.
  const step10 = [];
  const sensorRisers = [
    [[122, 42, 38], [122, 42, 76]],
    [[172, 42, 29], [172, 42, 63]],
    [[238, 35, 22], [238, 35, 66]],
    [[303, 60, 12], [303, 60, 50]],
  ];
  sensorRisers.forEach((points) => step10.push(effectLine(points, "evidence-riser")));
  step10.push(effectLine([[122, 42, 76], [172, 42, 63], [238, 35, 66], [303, 60, 50], [292, 10, 58], [190, 4, 58], [80, 4, 54], [10, 8, 50], [-24, -68, 52]], "evidence-flow mes-flow"));
  step10.push(effectLine([[-24, -68, 52], [-90, -82, 62], [-190, -82, 74], [-281, -103, 108]], "evidence-flow one-flow"));
  for (const point of [[122, 42, 55], [122, 42, 72], [172, 42, 45], [172, 42, 60], [238, 35, 42], [238, 35, 62], [303, 60, 28], [303, 60, 46], [250, 8, 58], [145, 4, 57], [44, 5, 53], [-12, -28, 50], [-110, -82, 64], [-218, -90, 82]]) {
    step10.push(effectPoint(point, "evidence-packet", 1.65));
  }
  step10.push(effectTextOnTop(147, 15, 19.2, "IPC REPORT", 1.5, "green-text"));
  step10.push(effectTextOnTop(-35, -104, 49.4, "MES EVIDENCE", 1.55, "purple-text"));
  step10.push(effectTextOnTop(-286, -112, 108.5, "ONE STATUS", 1.5, "blue-text"));
  out.push(`<g class="step-effect effect-step-10">${step10.join("")}</g>`);

  return `<g class="step-effects" aria-hidden="true">${out.join("")}</g>`;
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
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: -18, y: -12, w: 36, d: 24, r: 4 }, 1.7, 0.1, P)}" style="filter:blur(3px)"/>`];

  // Low autonomous mobile robot base: rubber skirt, rounded chassis and corner drive pods.
  out.push(slab({ x: -16.5, y: -10, w: 33, d: 20, r: 4.5 }, 1.6, 2.1, "lo", { steps: 6, bevel: 0.3, crease: "none" }));
  for (const [x, y] of [[-12, -9.8], [12, -9.8], [-12, 9.8], [12, 9.8]]) {
    out.push(cyl(x, y, 2.4, 1.7, 2.2, "lo", { steps: 18 }));
    out.push(cyl(x, y, 1, 3.9, 0.8, "mid", { steps: 12 }));
  }
  const deck = { x: -17.5, y: -11, w: 35, d: 22, r: 4 };
  out.push(slab(deck, 3.7, 5.4, "mid", { steps: 6, bevel: 0.55, inner: L(k.sideSeam(deck, 6.4, P, 6), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(deck, 2.8), 9.1, P, 5), { tone: "faint" }));
  out.push(cornerDots(deck, 9.15, 4.5, 0.34));

  // Status light strips and the safety scanner face.
  out.push(tint(slab({ x: -13.5, y: 10.6, w: 27, d: 0.9, r: 0.4 }, 5.4, 1.3, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "blue", "amr-light-strip"));
  out.push(tint(slab({ x: 17.1, y: -7, w: 0.9, d: 14, r: 0.4 }, 5.4, 1.3, "hi", { steps: 2, bevel: 0.06, crease: "none" }), "blue", "amr-light-strip"));
  out.push(D([-9, -4.5, 0, 4.5, 9].map((x) => at([x, 11.15, 4.7])), { size: 0.42, tone: "lo" }));

  // Lidar puck and its rotating scan window.
  out.push(cyl(-10.5, -1, 3.6, 9.1, 2.4, "mid", { steps: 28, bevel: 0.25 }));
  out.push(tint(cyl(-10.5, -1, 2.7, 11.5, 1.6, "hi", { steps: 26, bevel: 0.2, crease: "lo" }), "blue"));
  out.push(L(k.sideArc(-10.5, -1, 2.7, 12.3, P, 18), { tone: "hi" }));
  out.push(pilot([-10.5, -1, 13.8], "blue", 1.1));

  // Sealed tote carried on the robot deck.
  const tote = { x: -10.5, y: -8, w: 21, d: 16, r: 2 };
  const toteBody = [];
  toteBody.push(slab(tote, 10.6, 18.2, "hi", { steps: 3, bevel: 0.45, crease: "lo", lit: true }));
  toteBody.push(L(k.planOutline(k.insetPlan(tote, 2.1), 28.8, P, 3), { tone: "lo" }));
  for (const y of [-8, 8]) toteBody.push(slab({ x: -12, y: y - 1, w: 24, d: 2, r: 0.6 }, 28.7, 2.2, "mid", { steps: 2, bevel: 0.2 }));
  for (const x of [-10.5, 10.5]) toteBody.push(slab({ x: x - 1, y: -8, w: 2, d: 16, r: 0.6 }, 28.7, 2.2, "mid", { steps: 2, bevel: 0.2 }));
  for (const x of [-10.5, 10.5]) {
    for (const y of [-8, 8]) toteBody.push(slab({ x: x - 0.8, y: y - 0.8, w: 1.6, d: 1.6, r: 0.4 }, 11, 19, "mid", { steps: 2, bevel: 0.12, crease: "none" }));
  }
  toteBody.push(tint(slab({ x: -8, y: 7.9, w: 16, d: 0.8, r: 0.3 }, 15, 2, "hi", { steps: 2, bevel: 0.05, crease: "none" }), "green"));
  const barcodeBars = [[-7, 0.7], [-5.6, 1.1], [-3.8, 0.6], [-1.7, 1.2], [0.9, 0.8], [3, 1.1]];
  toteBody.push(`<g transform="${frontPlane(8)}">${barcodeBars.map(([x, w]) => `<path class="barcode-bar" d="${flatRect(x, 18, x + w, 27, 0.15, 2)}"/>`).join("")}</g>`);
  out.push(`<g data-part="material-tote">${toteBody.join("")}</g>`);

  // Sealed QC sample vial in its own socket.
  const sample = [];
  sample.push(cyl(8.5, -1.5, 3.3, 10, 1.2, "mid", { steps: 20 }));
  sample.push(cyl(8.5, -1.5, 2.7, 11.2, 17, "hi", { steps: 20, bevel: 0.25, lit: true }));
  sample.push(cyl(8.5, -1.5, 3.1, 28.2, 2, "mid", { steps: 20, bevel: 0.2 }));
  sample.push(L(k.sideArc(8.5, -1.5, 2.7, 19, P, 14), { tone: "lo" }));
  sample.push(tint(cyl(8.5, -1.5, 2.2, 30.2, 1.2, "hi", { steps: 16, crease: "lo" }), "magenta"));
  sample.push(pilot([8.5, -1.5, 32], "green", 1));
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
    "A detailed isometric bench model of a tablet manufacturing pipeline. A low autonomous mobile robot carries a material tote and sealed sample vial from warehouse release through an interlocked airlock, dispensing, high-shear granulation, fluid bed drying, bin blending, rotary compression, coating inspection and quality testing while ONE, WMS, MES, the real-time orchestrator and LIMS exchange proof.",
  body: `<g data-zoom-layer>${[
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
    stepEffects(),
    dataExtractionPoints(),
  ].join("")}</g>`,
});

const live = `
const P = ${JSON.stringify(P)};
const WIDTH = ${WIDTH};
const HEIGHT = ${HEIGHT};
const ROUTE_POINTS = ${JSON.stringify(ROUTE_POINTS)};
const STEPS = ${JSON.stringify(STEPS.map((step, index) => ({ ...step, ...STEP_DETAILS[index] })))};
const FOCUS_POINTS = ${JSON.stringify({
    airlock: [-91, 76, 30],
    granulator: [112, 34, 34],
    fluidbed: [148, 18, 55],
    blender: [176, 42, 28],
    press: [222, 43, 40],
    coater: [278, 42, 30],
    warehouse: [-250, 75, 28],
    orchestrator: [23, 45, 18],
    lane: [20, 76, 8],
    dispense: [82, 66, 24],
    ipc: [190, 28, 28],
    qc: [240, -92, 28],
  })};
const AUTO_SECONDS = [3.0, 2.9, 3.5, 3.1, 2.8, 2.7, 3.2, 3.5, 3.9, 3.3, 3.6, 3.2, 3.0];
const SCENARIOS = {
  airlock: {
    step: 2,
    state: "fault.airlock_interlock",
    title: "Airlock interlock fault",
    ribbon: "AIRLOCK FAULT · handover stopped",
    summary: "Material delivery is stopped at the interlocked airlock.",
    points: [
      "The handover stops.",
      "Scan/seal mismatch detected.",
      "WMS corrects the material.",
      "MES decides batch impact.",
      "QA owns deviation.",
      "A trained person inspects the door before automation resumes.",
    ],
  },
  process: {
    step: 8,
    state: "fault.granulation_line_a",
    title: "Process fault: granulation line A",
    ribbon: "PROCESS FAULT · granulation line A halted",
    summary: "Batch execution is halted at granulation line A.",
    points: [
      "The orchestrator stops logistics and escalates.",
      "It does NOT select line B itself.",
      "MES decides whether validated line B can be used for this product.",
      "A human handles the physical fault.",
      "Review by exception captures the evidence.",
    ],
  },
};
const PRESS_DIAL = [238, 35];
const PRESS_DIAL_Z = 58.5;
const stage = document.querySelector(".iso-stage");
const clip = document.querySelector("[data-figure-clip]");
const svgEl = document.querySelector(".iso-svg");
const zoomLayer = document.querySelector("[data-zoom-layer]");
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
const jobCard = document.querySelector("[data-job-card]");
const jobName = document.querySelector("[data-job-name]");
const jobEquipment = document.querySelector("[data-job-equipment]");
const jobInput = document.querySelector("[data-job-input]");
const jobOutput = document.querySelector("[data-job-output]");
const jobEvidence = document.querySelector("[data-job-evidence]");
const stepCount = document.querySelector("[data-step-count]");
const progressBar = document.querySelector("[data-progress-bar]");
const autoButton = document.querySelector('[data-action="autoplay"]');
const prevButtons = [...document.querySelectorAll('[data-action="prev"]')];
const nextButtons = [...document.querySelectorAll('[data-action="next"]')];
const stepButtons = [...document.querySelectorAll("[data-step-button]")];
const scenarioButtons = [...document.querySelectorAll("[data-scenario]")];
const resolveButton = document.querySelector('[data-action="resolve"]');
const alarmPanel = document.querySelector("[data-alarm-panel]");
const alarmRibbon = document.querySelector("[data-alarm-ribbon]");
const alarmTitle = document.querySelector("[data-alarm-title]");
const alarmSummary = document.querySelector("[data-alarm-summary]");
const alarmList = document.querySelector("[data-alarm-list]");
const zoomReadout = document.querySelector("[data-zoom-readout]");
const zoomButtons = [...document.querySelectorAll("[data-zoom]")];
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
const easeInOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const needleAt = (turn) => {
  const angle = turn * Math.PI * 2;
  const [x, y] = PRESS_DIAL;
  return lineOnTop([x - Math.sin(angle) * 1.8, y + Math.cos(angle) * 1.8], [x + Math.sin(angle) * 4.5, y - Math.cos(angle) * 4.5], PRESS_DIAL_Z, P);
};
let stepIndex = 0;
let distance = targetDistances[0];
let targetDistance = targetDistances[0];
let transitSpan = 1;
let motion = { from: distance, to: distance, share: 1, duration: 1 };
let outer = 0, inner = 0, force = 0.08, forceTarget = 0.08;
let frame = 0, last = 0, visible = false;
let autoMode = "idle";
let stepClock = 0;
let scenario = null;
let view = { z: 1, tx: 0, ty: 0 };
let targetView = { z: 1, tx: 0, ty: 0 };
let drag = null;
let panMoved = false;
let panEndedAt = 0;
function transitDuration(from, to) {
  return clamp(Math.abs(to - from) / 120, 1.05, 2.35);
}
function updateAutoButton() {
  if (!autoButton) return;
  autoButton.disabled = Boolean(scenario);
  autoButton.dataset.state = autoMode;
  autoButton.textContent = autoMode === "running" ? "Pause process" : autoMode === "paused" ? "Resume process" : "Start process";
}
function syncScenarioClasses() {
  stage.classList.toggle("fault-airlock", scenario === "airlock");
  stage.classList.toggle("fault-process", scenario === "process");
  stationEls.forEach((el) => {
    const faulted = (scenario === "airlock" && el.dataset.station === "airlock") || (scenario === "process" && el.dataset.station === "granulation");
    el.classList.toggle("is-fault", faulted);
  });
  if (alarmPanel && alarmRibbon) {
    alarmPanel.hidden = !scenario;
    alarmRibbon.hidden = !scenario;
    if (scenario) {
      const item = SCENARIOS[scenario];
      alarmTitle.textContent = item.title;
      alarmSummary.textContent = item.summary;
      alarmRibbon.textContent = item.ribbon;
      alarmList.replaceChildren(...item.points.map((point) => {
        const li = document.createElement("li");
        li.textContent = point;
        return li;
      }));
    }
  }
  if (resolveButton) resolveButton.disabled = !scenario;
  scenarioButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.scenario === scenario));
}
function activate(index) {
  const step = STEPS[index];
  stationEls.forEach((el) => el.classList.toggle("is-active", step.stations.includes(el.dataset.station)));
  linkEls.forEach((el) => el.classList.toggle("is-live", step.links.includes(el.dataset.link)));
  stepButtons.forEach((button) => {
    const active = Number(button.dataset.stepButton) === index;
    button.classList.toggle("is-active", active);
    button.disabled = Boolean(scenario);
    if (active) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  prevButtons.forEach((button) => { button.disabled = Boolean(scenario) || index === 0; });
  nextButtons.forEach((button) => { button.disabled = Boolean(scenario) || index === STEPS.length - 1; });
  stepTitle.textContent = (index + 1) + ". " + step.title;
  stepCopy.textContent = step.copy;
  if (stepProof) stepProof.textContent = step.proof;
  if (stepOwner) stepOwner.textContent = step.owner;
  if (stepException) stepException.textContent = step.exception;
  for (let stepNumber = 1; stepNumber <= STEPS.length; stepNumber++) {
    stage.classList.toggle("step-" + stepNumber, stepNumber === index + 1);
  }
  if (jobCard) {
    const hasJob = Boolean(step.jobName);
    jobCard.hidden = !hasJob;
    if (hasJob) {
      jobName.textContent = step.jobName;
      jobEquipment.textContent = step.jobEquipment;
      jobInput.textContent = step.jobInput;
      jobOutput.textContent = step.jobOutput;
      jobEvidence.textContent = step.jobEvidence;
    }
  }
  stepCount.textContent = "Step " + (index + 1) + " of " + STEPS.length;
  progressBar.style.width = ((index + 1) / STEPS.length * 100).toFixed(1) + "%";
  stage.setAttribute("aria-valuenow", String(index + 1));
  stage.setAttribute("aria-valuetext", (scenario ? SCENARIOS[scenario].state + ", " : step.state + ", ") + step.title);
  materialEl.style.opacity = index >= 10 ? "0.2" : "1";
  sampleEl.classList.toggle("is-primary", index >= 10);
  forceTarget = index === 8 && !scenario ? 0.72 : index === 9 && !scenario ? 0.38 : 0.08;
  if (screenEls.scale) screenEls.scale.textContent = index === 7 ? "1250.4 g" : "0.0 g";
  if (screenEls.mes) screenEls.mes.textContent = index >= 4 && index <= 6 ? "MISSION" : "READY";
  if (screenEls.lims) screenEls.lims.textContent = index >= 11 ? "PASS" : "REVIEW";
  syncScenarioClasses();
  updateAutoButton();
}
function clampView(v) {
  const marginX = Math.min(180, WIDTH * 0.18);
  const marginY = Math.min(130, HEIGHT * 0.18);
  v.tx = clamp(v.tx, marginX - v.z * WIDTH, WIDTH - marginX);
  v.ty = clamp(v.ty, marginY - v.z * HEIGHT, HEIGHT - marginY);
  return v;
}
function writeView() {
  zoomLayer.setAttribute("transform", "translate(" + view.tx.toFixed(2) + " " + view.ty.toFixed(2) + ") scale(" + view.z.toFixed(4) + ")");
  if (zoomReadout) zoomReadout.textContent = Math.round(view.z * 100) + "%";
}
function setZoom(scale, centre = [WIDTH / 2, HEIGHT / 2], immediate = false) {
  const nextZ = clamp(scale, 1, 4);
  const wx = (centre[0] - targetView.tx) / targetView.z;
  const wy = (centre[1] - targetView.ty) / targetView.z;
  targetView = clampView({ z: nextZ, tx: centre[0] - nextZ * wx, ty: centre[1] - nextZ * wy });
  if (immediate || still.matches) view = { ...targetView };
  writeView();
  run();
}
function resetView(immediate = false) {
  targetView = { z: 1, tx: 0, ty: 0 };
  if (immediate || still.matches) view = { ...targetView };
  writeView();
  run();
}
function focusWorld(point, scale = 2, immediate = false) {
  const q = iso(point, P);
  const z = clamp(scale, 1, 4);
  targetView = clampView({ z, tx: WIDTH / 2 - z * q[0], ty: HEIGHT / 2 - z * q[1] });
  if (immediate || still.matches) view = { ...targetView };
  writeView();
  run();
}
function svgPoint(event) {
  const rect = svgEl.getBoundingClientRect();
  return [(event.clientX - rect.left) * WIDTH / rect.width, (event.clientY - rect.top) * HEIGHT / rect.height];
}
function draw() {
  const [x, y] = pointAt(distance);
  carrierEl.setAttribute("transform", translateAlong(P, [x, y, 0]));
  outerDoor.setAttribute("transform", translateAlong(P, [0, -28 * outer, 0]));
  innerDoor.setAttribute("transform", translateAlong(P, [0, 28 * inner, 0]));
  needleEl.setAttribute("d", needleAt(force));
  writeView();
  const step = STEPS[stepIndex];
  const error = Math.abs(targetDistance - distance);
  const moving = motion.share < 1 || error > 1.2;
  const percent = Math.round(clamp(motion.share, 0, 1) * 100);
  const compact = innerWidth < 560;
  const text = scenario
    ? SCENARIOS[scenario].state + (compact ? "" : " · halted")
    : moving
      ? "amr.in_transit -> " + step.state + (compact ? "" : " · " + percent + "%")
      : step.state + (compact ? "" : " · " + step.title.toLowerCase());
  if (readout.textContent !== text) readout.textContent = text;
  if (screenEls.one && screenEls.one.textContent !== step.state) screenEls.one.textContent = step.state.split(".")[0].toUpperCase();
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const calm = still.matches;
  if (autoMode === "running" && !scenario) {
    stepClock += dt;
    if (stepClock >= AUTO_SECONDS[stepIndex]) advanceAutoStep();
  }
  const processDt = scenario || autoMode === "paused" ? 0 : dt;
  if (processDt && motion.share < 1) motion.share = Math.min(1, motion.share + processDt / motion.duration);
  if (calm) motion.share = 1;
  const share = easeInOut(motion.share);
  distance = motion.from + (motion.to - motion.from) * share;
  if (motion.share >= 1) distance = motion.to;
  const doors = scenario === "airlock" ? [0.46, 0] : STEPS[stepIndex].doors;
  outer = calm || !processDt ? (scenario === "airlock" ? outer : doors[0]) : follow(outer, doors[0], processDt, 0.32);
  inner = calm || !processDt ? (scenario === "airlock" ? inner : doors[1]) : follow(inner, doors[1], processDt, 0.32);
  if (processDt && Math.abs(outer - doors[0]) < 0.01) outer = doors[0];
  if (processDt && Math.abs(inner - doors[1]) < 0.01) inner = doors[1];
  force = calm || !processDt ? forceTarget : follow(force, forceTarget, processDt, 0.28);
  for (const key of ["z", "tx", "ty"]) {
    view[key] = calm ? targetView[key] : follow(view[key], targetView[key], dt, 0.22);
    if (Math.abs(view[key] - targetView[key]) < (key === "z" ? 0.01 : 0.5)) view[key] = targetView[key];
  }
  draw();
  const viewSettled = view.z === targetView.z && view.tx === targetView.tx && view.ty === targetView.ty;
  const settled = motion.share === 1 && outer === doors[0] && inner === doors[1] && Math.abs(force - forceTarget) < 0.01 && viewSettled && autoMode !== "running";
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } draw(); };
function go(index, options = {}) {
  const next = clamp(index, 0, STEPS.length - 1);
  if (!options.force && next === stepIndex) return;
  stepIndex = next;
  targetDistance = targetDistances[stepIndex];
  transitSpan = Math.max(1, Math.abs(targetDistance - distance));
  motion = {
    from: distance,
    to: targetDistance,
    share: options.instant ? 1 : 0,
    duration: options.instant ? 1 : transitDuration(distance, targetDistance),
  };
  if (options.instant) distance = targetDistance;
  stepClock = 0;
  activate(stepIndex);
  run();
}
function jumpToStep(index) {
  const next = clamp(index, 0, STEPS.length - 1);
  stepIndex = next;
  targetDistance = targetDistances[stepIndex];
  distance = targetDistance;
  motion = { from: distance, to: distance, share: 1, duration: 1 };
  transitSpan = 1;
  stepClock = 0;
  activate(stepIndex);
}
function advanceAutoStep() {
  if (stepIndex === STEPS.length - 1) {
    autoMode = "idle";
    go(0, { force: true });
  } else {
    go(stepIndex + 1);
  }
  updateAutoButton();
}
function userGo(index) {
  if (scenario) return;
  if (autoMode === "running") autoMode = "paused";
  go(index);
  updateAutoButton();
}
function toggleAuto() {
  if (scenario) return;
  if (autoMode === "running") {
    autoMode = "paused";
  } else {
    if (autoMode !== "paused" && stepIndex === STEPS.length - 1) go(0, { force: true });
    autoMode = "running";
    stepClock = 0;
  }
  updateAutoButton();
  run();
}
function setScenario(kind) {
  if (!SCENARIOS[kind]) return;
  scenario = kind;
  if (autoMode === "running") autoMode = "paused";
  jumpToStep(SCENARIOS[kind].step);
  if (kind === "airlock") {
    outer = 0.46;
    inner = 0;
  }
  if (kind === "process") {
    distance = distanceAtIndex(8);
    targetDistance = targetDistances[stepIndex];
    motion = {
      from: distance,
      to: targetDistance,
      share: 0,
      duration: transitDuration(distance, targetDistance),
    };
  }
  syncScenarioClasses();
  activate(stepIndex);
  updateAutoButton();
  draw();
  run();
}
function resolveScenario() {
  if (!scenario) return;
  scenario = null;
  syncScenarioClasses();
  activate(stepIndex);
  updateAutoButton();
  run();
}
new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) run();
}, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("keydown", (event) => {
  if (event.key === "+" || event.key === "=") {
    event.preventDefault();
    setZoom(targetView.z * 1.25);
    return;
  }
  if (event.key === "-" || event.key === "_") {
    event.preventDefault();
    setZoom(targetView.z / 1.25);
    return;
  }
  if (event.key === "0") {
    event.preventDefault();
    resetView();
    return;
  }
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Home") userGo(0);
  else if (event.key === "End") userGo(STEPS.length - 1);
  else userGo(stepIndex + (event.key === "ArrowRight" ? 1 : -1));
});
stage.addEventListener("click", (event) => {
  if (event.target.closest(".zoom-controls")) return;
  if (panMoved || performance.now() - panEndedAt < 180) return;
  const box = clip.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) return;
  userGo(stepIndex + ((event.clientX - box.left) / box.width < 0.5 ? -1 : 1));
  stage.focus({ preventScroll: true });
});
clip.addEventListener("wheel", (event) => {
  event.preventDefault();
  setZoom(targetView.z * Math.exp(-event.deltaY * 0.0012), svgPoint(event));
}, { passive: false });
clip.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  drag = { x: event.clientX, y: event.clientY, tx: targetView.tx, ty: targetView.ty, id: event.pointerId };
  panMoved = false;
  clip.setPointerCapture(event.pointerId);
});
clip.addEventListener("pointermove", (event) => {
  if (!drag || event.pointerId !== drag.id) return;
  const rect = svgEl.getBoundingClientRect();
  const dx = (event.clientX - drag.x) * WIDTH / rect.width;
  const dy = (event.clientY - drag.y) * HEIGHT / rect.height;
  if (Math.hypot(dx, dy) > 2.5) panMoved = true;
  targetView = clampView({ ...targetView, tx: drag.tx + dx, ty: drag.ty + dy });
  run();
});
const endPan = (event) => {
  if (!drag || event.pointerId !== drag.id) return;
  const wasPan = panMoved;
  drag = null;
  if (wasPan) panEndedAt = performance.now();
};
clip.addEventListener("pointerup", endPan);
clip.addEventListener("pointercancel", endPan);
zoomButtons.forEach((button) => button.addEventListener("click", (event) => {
  event.stopPropagation();
  const action = button.dataset.zoom;
  if (action === "in") setZoom(targetView.z * 1.35);
  else if (action === "out") setZoom(targetView.z / 1.35);
  else resetView();
  stage.focus({ preventScroll: true });
}));
if (autoButton) autoButton.addEventListener("click", toggleAuto);
prevButtons.forEach((button) => button.addEventListener("click", () => userGo(stepIndex - 1)));
nextButtons.forEach((button) => button.addEventListener("click", () => userGo(stepIndex + 1)));
stepButtons.forEach((button) => button.addEventListener("click", () => userGo(Number(button.dataset.stepButton))));
scenarioButtons.forEach((button) => button.addEventListener("click", () => setScenario(button.dataset.scenario)));
if (resolveButton) resolveButton.addEventListener("click", resolveScenario);
activate(0);
writeView();
draw();
const params = new URLSearchParams(location.search);
const askedStep = Number(params.get("step"));
if (Number.isFinite(askedStep) && askedStep >= 1) jumpToStep(Math.round(askedStep) - 1);
const askedScenario = params.get("scenario");
if (askedScenario === "granulation") setScenario("process");
else if (askedScenario) setScenario(askedScenario);
const askedZoom = Number(params.get("zoom"));
const askedFocus = params.get("focus");
if (askedFocus && FOCUS_POINTS[askedFocus]) focusWorld(FOCUS_POINTS[askedFocus], Number.isFinite(askedZoom) && askedZoom > 0 ? askedZoom : 2, true);
else if (Number.isFinite(askedZoom) && askedZoom > 0) setZoom(askedZoom, [WIDTH / 2, HEIGHT / 2], true);
if (params.get("bare") === "1") {
  document.body.classList.add("bare");
}
if (params.get("autoplay") === "1" && !scenario) {
  autoMode = "running";
  stepClock = 0;
  updateAutoButton();
}
draw();
`;

const keys = [
  { mark: "lit", label: "AMR carrier, tote and sealed sample vial" },
  { mark: "blue", label: "Warehouse logistics, scans and AMR status" },
  { mark: "green", label: "Process equipment and verified states" },
  { mark: "red", label: "Fault beacon or alarm state" },
  { mark: "point", label: "Numbered data extraction points" },
];

const figureBody = `<div class="iso-stage-shell"><div class="iso-stage" tabindex="0" role="slider" aria-label="Tablet pipeline step and zoom control. ArrowRight and ArrowLeft move through thirteen pipeline states. Home jumps to the start and End jumps to the end. Plus and minus zoom. Zero resets the view. Drag the figure to pan." aria-valuemin="1" aria-valuemax="13" aria-valuenow="1" aria-valuetext="order.released, ONE intake"><div class="figure-clip" data-figure-clip>${svg}</div><div class="alarm-ribbon" data-alarm-ribbon hidden></div></div><div class="zoom-controls" aria-label="Figure zoom controls"><button type="button" data-zoom="out" aria-label="Zoom out">-</button><button type="button" data-zoom="reset" aria-label="Reset zoom">Reset</button><button type="button" data-zoom="in" aria-label="Zoom in">+</button><span data-zoom-readout>100%</span></div></div>`;

const card = k.plateHtml({
  fig: "Fig 1",
  title: "ONE tablet production rig",
  hint: "Drag to pan · wheel or +/- zoom · arrows step",
  readout: "order.released · one intake",
  keys,
  caption:
    "A physical model of the proposed flow. The AMR is the batch object. Numbered points show where operational evidence is extracted. The proof panel shows evidence, decision owner, and exception path for each step. The pH probe is conditional for liquid preparation only.",
  body: figureBody,
});

const stepButtons = STEPS.map((step, index) =>
  `<li><button type="button" data-step-button="${index}"><span>${String(index + 1).padStart(2, "0")}</span>${escapeHtml(step.title)}</button></li>`,
).join("");

const custom = `<style>
body{font-size:14px}.pipeline-page{max-width:1180px;margin-top:36px;margin-bottom:64px}.bare .pipeline-intro,.bare .pipeline-console,.bare .fault-hint,.bare .stepper,.bare .step-detail,.bare .pipeline-note,.bare .zoom-controls,.bare .plate-keys,.bare .plate-head,.bare .plate-readout,.bare .alarm-panel,.bare .iso-legend,.bare .iso-plate-corners{display:none!important}.bare{background:#fff}.bare body{background:#fff}.bare .plate{border:none!important;box-shadow:none!important;padding:0!important;margin:0!important;background:transparent}.bare .iso-stage-shell{margin:0!important}.bare main,.bare .wrap{padding:0!important;margin:0!important;max-width:none!important}.pipeline-intro{display:flex;align-items:end;justify-content:space-between;gap:24px;margin:0 0 16px}.pipeline-intro>div{flex:0 0 auto}.pipeline-intro h1{margin:0;color:var(--anatomy-strong);font-size:clamp(24px,3.2vw,38px);line-height:1.05;letter-spacing:-.03em}.pipeline-intro p{max-width:620px;margin:6px 0 0}.pipeline-intro strong{color:var(--anatomy-strong);font-weight:650}.eyebrow{margin:0 0 6px!important;color:var(--anatomy-muted);font-family:var(--anatomy-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase}.iso-figure{margin:0 0 14px}.iso-plate{padding:42px 20px 54px;box-shadow:var(--anatomy-lift)}
.iso-stage-shell{position:relative}.iso-stage{position:relative;touch-action:pan-y}.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}.figure-clip{position:relative;overflow:hidden;touch-action:none;cursor:grab;border-radius:2px}.figure-clip:active{cursor:grabbing}.figure-clip .iso-svg{user-select:none}.zoom-controls{position:absolute;right:10px;top:10px;z-index:4;display:flex;align-items:center;gap:4px;padding:4px;border:1px solid var(--anatomy-faint);border-radius:999px;background:color-mix(in srgb,var(--anatomy-card) 88%,transparent);box-shadow:0 1px 4px #00000012}.zoom-controls button{min-width:28px;height:26px;border:0;border-radius:999px;background:transparent;color:var(--anatomy-strong);font:650 12px/1 var(--anatomy-mono);cursor:pointer}.zoom-controls button:hover{background:var(--anatomy-shade-3)}.zoom-controls [data-zoom="reset"]{padding:0 8px;font-size:10px;text-transform:uppercase;letter-spacing:.05em}.zoom-controls span{min-width:38px;color:var(--anatomy-muted);font:10px/1 var(--anatomy-mono);text-align:center;font-variant-numeric:tabular-nums}.alarm-ribbon{position:absolute;left:50%;top:12px;z-index:5;transform:translateX(-50%);padding:6px 11px;border:1px solid #e5484d;border-radius:999px;background:#fff2f2;color:#b4232a;font:700 10px/1 var(--anatomy-mono);letter-spacing:.06em;box-shadow:0 2px 8px #e5484d22}.alarm-ribbon[hidden]{display:none}
.pipeline-console{display:flex;gap:10px;align-items:center;margin:12px 0 14px}.pipeline-button{border:1px solid var(--anatomy-faint);border-radius:999px;background:var(--anatomy-card);color:var(--anatomy-strong);padding:9px 14px;font:600 12px/1 var(--anatomy-mono);letter-spacing:.04em;cursor:pointer}.pipeline-button:hover:not(:disabled){border-color:var(--anatomy-mid)}.pipeline-button:disabled{opacity:.35;cursor:default}.pipeline-button.primary{border-color:#315f91;background:#315f91;color:#fff;padding-inline:17px}.pipeline-button.primary[data-state="running"]{border-color:#8a4b1f;background:#8a4b1f}.pipeline-button.primary[data-state="paused"]{border-color:#3f6d59;background:#3f6d59}.pipeline-status{min-width:0;flex:1;text-align:center}.pipeline-status strong{display:block;color:var(--anatomy-strong);font-size:15px}.pipeline-status span{display:block;color:var(--anatomy-muted);font-family:var(--anatomy-mono);font-size:11px}.progress-track{height:3px;margin-top:7px;background:var(--anatomy-faint);border-radius:99px;overflow:hidden}.progress-bar{height:100%;width:7.7%;background:var(--anatomy-hi);border-radius:inherit;transition:width .45s var(--anatomy-ease)}
.stepper{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:4px;margin:0 0 12px;padding:0;list-style:none}.stepper button{width:100%;min-height:46px;border:1px solid var(--anatomy-faint);border-radius:7px;background:transparent;color:var(--anatomy-muted);padding:6px;font:10px/1.25 ui-sans-serif,system-ui,sans-serif;cursor:pointer;text-align:left}.stepper button span{display:block;margin-bottom:3px;color:var(--anatomy-hi);font-family:var(--anatomy-mono);font-size:9px}.stepper button.is-active{background:var(--anatomy-shade-3);border-color:var(--anatomy-mid);color:var(--anatomy-strong)}.stepper button:disabled{opacity:.45;cursor:default}.scenario-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;padding:9px;border:1px solid var(--anatomy-faint);border-radius:8px;background:var(--anatomy-card)}.scenario-bar>span{margin-right:auto;color:var(--anatomy-muted);font:650 10px/1 var(--anatomy-mono);letter-spacing:.09em;text-transform:uppercase}.scenario-bar button{border:1px solid var(--anatomy-faint);border-radius:999px;background:transparent;color:var(--anatomy-strong);padding:7px 10px;font:600 11px/1 var(--anatomy-mono);cursor:pointer}.scenario-bar button:hover:not(:disabled){border-color:#c98232}.scenario-bar button.is-active{border-color:#e5484d;color:#b4232a;background:#fff2f2}.scenario-bar button[data-action="resolve"]{border-color:#3f6d59;color:#315f91}.scenario-bar button:disabled{opacity:.38;cursor:default}.alarm-panel{margin:0 0 10px;padding:9px 12px;border:1px solid #e5484d;border-left-width:5px;border-radius:8px;background:#fff7f7;color:#521f21}.alarm-panel[hidden]{display:none}.alarm-panel h2{margin:0 0 2px;color:#a61e24;font-size:15px}.alarm-panel p{margin:0 0 5px}.alarm-panel ol{columns:2;column-gap:34px;margin:0;padding-left:20px;font-size:13px;line-height:1.35}.alarm-panel li{break-inside:avoid;margin:1px 0}.alarm-panel .alarm-note{margin-top:5px;color:#815458;font-size:11px}
.step-detail{border-top:1px solid var(--anatomy-faint);padding-top:12px}.step-detail h2{margin:0 0 4px;color:var(--anatomy-strong);font-size:19px}.step-detail p{max-width:920px;margin:0}.ph-note{margin-top:10px!important;color:var(--anatomy-muted);font-size:12px}.proof-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}.proof-grid div{border-top:1px solid var(--anatomy-faint);padding-top:7px}.proof-grid span{display:block;color:var(--anatomy-muted);font-family:var(--anatomy-mono);font-size:9px;letter-spacing:.08em;text-transform:uppercase}.proof-grid b{display:block;margin-top:3px;color:var(--anatomy-strong);font-size:12px;font-weight:500;line-height:1.35}.pipeline-note{color:var(--anatomy-muted);font-size:12px;margin-top:12px}
.screen-well{fill:var(--anatomy-shade-1);stroke:var(--anatomy-lo);stroke-width:.65;vector-effect:non-scaling-stroke}.screen-text,.screen-text-face{font-family:var(--anatomy-mono);letter-spacing:.03em;fill:var(--anatomy-hi)}.barcode-bar{fill:var(--anatomy-hi);opacity:.58;stroke:none}.pilot{fill:var(--anatomy-faint);opacity:.45;stroke:none;transition:opacity .25s var(--anatomy-ease),fill .25s var(--anatomy-ease)}.scan-beam{fill:none;stroke:var(--anatomy-blue);stroke-width:.7;stroke-linecap:round;opacity:.08;vector-effect:non-scaling-stroke;transition:opacity .3s var(--anatomy-ease),stroke-width .3s var(--anatomy-ease)}.station.is-active .scan-beam{opacity:.95;stroke-width:1.35}.station.is-active .pilot-green,.pilot-green{fill:var(--anatomy-green)}.station.is-active .pilot-blue,.pilot-blue{fill:var(--anatomy-blue)}.station.is-active .pilot-red,.pilot-red{fill:var(--anatomy-red)}.station.is-active .pilot-amber,.pilot-amber{fill:#c9822e}.station.is-active .pilot-magenta,.pilot-magenta{fill:#b4479b}.station.is-active .pilot-purple,.pilot-purple{fill:#6956c5}.station.is-active .pilot{opacity:1}.data-link{opacity:.12;transition:opacity .35s var(--anatomy-ease)}.data-link.is-live{opacity:1}.data-link .iso-wire-end{fill:var(--anatomy-paper)}[data-part="material-tote"],[data-part="sample-vial"]{transition:opacity .45s var(--anatomy-ease)}
.iso-line[data-tone="purple"]{stroke:#6956c5}.iso-line[data-tone="magenta"]{stroke:#b4479b}.iso-wire[data-tone="purple"] .iso-line{stroke:#6956c5}.iso-wire[data-tone="magenta"] .iso-line{stroke:#b4479b}.iso-wire[data-tone="purple"] .iso-wire-end{stroke:#6956c5}.iso-wire[data-tone="magenta"] .iso-wire-end{stroke:#b4479b}.tint-blue{--anatomy-top:#e9f1fb;--anatomy-face:#f2f7fd;--anatomy-shade-0:#6f9bcf;--anatomy-shade-1:#93b8dc;--anatomy-shade-2:#bad2e9;--anatomy-shade-3:#dceaf6;--anatomy-hi:#315f91;--anatomy-mid:#5d83aa;--anatomy-lo:#8eabc7;--anatomy-faint:#cfdfec;--anatomy-dot:#315f91}.tint-amber{--anatomy-top:#fbf1df;--anatomy-face:#fff8ea;--anatomy-shade-0:#bd7a2d;--anatomy-shade-1:#d29a54;--anatomy-shade-2:#e4bf86;--anatomy-shade-3:#f1ddba;--anatomy-hi:#80521e;--anatomy-mid:#a97735;--anatomy-lo:#c79c60;--anatomy-faint:#ead6b6;--anatomy-dot:#80521e}.tint-green{--anatomy-top:#e4f4ec;--anatomy-face:#effaf4;--anatomy-shade-0:#4c9b75;--anatomy-shade-1:#72b795;--anatomy-shade-2:#a1d0b8;--anatomy-shade-3:#cbe6d7;--anatomy-hi:#2d6f51;--anatomy-mid:#538d70;--anatomy-lo:#86af9a;--anatomy-faint:#cde2d6;--anatomy-dot:#2d6f51}.tint-magenta{--anatomy-top:#f7e8f3;--anatomy-face:#fbf0f8;--anatomy-shade-0:#a5488f;--anatomy-shade-1:#bb6ea9;--anatomy-shade-2:#d29bc4;--anatomy-shade-3:#e7c7dd;--anatomy-hi:#753664;--anatomy-mid:#985883;--anatomy-lo:#b98bab;--anatomy-faint:#e4cbdc;--anatomy-dot:#753664}.tint-purple{--anatomy-top:#ebe8f8;--anatomy-face:#f2effb;--anatomy-shade-0:#6b5bb9;--anatomy-shade-1:#8c80ca;--anatomy-shade-2:#b2a9dd;--anatomy-shade-3:#d5cfee;--anatomy-hi:#4b3f91;--anatomy-mid:#6e63a8;--anatomy-lo:#9a90c2;--anatomy-faint:#d7d1e9;--anatomy-dot:#4b3f91}.tint-red{--anatomy-top:#fbe7e7;--anatomy-face:#fff0f0;--anatomy-shade-0:#c62f35;--anatomy-shade-1:#dc5b60;--anatomy-shade-2:#ea9093;--anatomy-shade-3:#f5c4c5;--anatomy-hi:#8e1f24;--anatomy-mid:#ad4549;--anatomy-lo:#cc8284;--anatomy-faint:#ebcbcb;--anatomy-dot:#8e1f24}.glass-panel{fill:#b9dbe4;fill-opacity:.16;stroke:#7897a5;stroke-width:.65;vector-effect:non-scaling-stroke}.door-window{fill-opacity:.2}.beacon .beacon-lens{opacity:.32;transition:opacity .2s var(--anatomy-ease)}.fault-airlock [data-beacon="airlock"] .beacon-lens,.fault-process [data-beacon="process"] .beacon-lens{animation:beacon-flash .72s steps(2,end) infinite}.fault-airlock [data-beacon="airlock"] .pilot-red,.fault-process [data-beacon="process"] .pilot-red{animation:lamp-flash .72s steps(2,end) infinite}.station.is-fault .alarm-strip{animation:strip-flash .72s steps(2,end) infinite}.fault-ring{opacity:0}.station.is-fault .fault-ring{animation:strip-flash .72s steps(2,end) infinite}.fault-airlock [data-part="outer-door"] .pilot-red{animation:lamp-flash .72s steps(2,end) infinite} .fault-airlock [data-part="outer-door"] .alarm-strip{animation:strip-flash .72s steps(2,end) infinite}[data-part="outer-door"] .alarm-strip{opacity:.42}@keyframes beacon-flash{0%,45%{opacity:1}46%,100%{opacity:.38}}@keyframes lamp-flash{0%,45%{opacity:1}46%,100%{opacity:.32}}@keyframes strip-flash{0%,45%{opacity:1}46%,100%{opacity:.45}}
.data-point circle{fill:#fbfbfa;stroke:#6956c5;stroke-width:.9;opacity:.95}.data-point-num{font:700 5.1px var(--anatomy-mono);fill:#4b3f91;text-anchor:middle}.data-point-label{font:600 5.1px var(--anatomy-mono);fill:#495057;letter-spacing:.02em;paint-order:stroke;stroke:#f8f9fa;stroke-width:1.6px;stroke-linejoin:round}

.pipeline-console{gap:7px;align-items:center;margin:10px 0 4px}.fault-demo-controls{display:flex;align-items:center;gap:5px;padding:5px 6px;border:1px solid #e5484d88;border-radius:10px;background:#fff7f7;box-shadow:0 1px 5px #e5484d14}.fault-demo-label{max-width:42px;color:#9f2930;font:700 8px/1.15 var(--anatomy-mono);letter-spacing:.07em;text-transform:uppercase}.fault-demo-button,.resolve-demo-button{border-radius:999px;padding:7px 9px;font:700 10px/1 var(--anatomy-mono);letter-spacing:.01em;white-space:nowrap;cursor:pointer}.fault-demo-button{border:1px solid #d53339;background:#fff;color:#a61e24;box-shadow:inset 0 -1px 0 #e5484d22}.fault-demo-button:hover:not(:disabled){background:#fff0f0;border-color:#a61e24}.fault-demo-button.is-active{background:#c8272e;border-color:#9f1d23;color:#fff}.resolve-demo-button{border:1px solid #3f6d59;background:#f4fbf7;color:#315f47}.resolve-demo-button:disabled{opacity:.36;cursor:default}.fault-hint{margin:0 0 9px 3px;color:#9d3f45;font-size:11px;line-height:1.25}.pipeline-status{min-width:190px}
.job-card{margin-top:10px;padding:10px 12px;border:1px solid #c8d5e4;border-left:4px solid #6956c5;border-radius:8px;background:linear-gradient(180deg,#fbfcff,#f4f7fb)}.job-card[hidden]{display:none}.job-card-head{display:flex;align-items:baseline;gap:10px;margin-bottom:8px}.job-card-head span{color:#6956c5;font:700 9px/1 var(--anatomy-mono);letter-spacing:.09em;text-transform:uppercase}.job-card-head b{color:var(--anatomy-strong);font-size:14px}.job-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px;margin:0}.job-grid div{padding-top:5px;border-top:1px solid #dce3ec}.job-grid dt{color:var(--anatomy-muted);font:700 8px/1 var(--anatomy-mono);letter-spacing:.08em;text-transform:uppercase}.job-grid dd{margin:3px 0 0;color:#303b46;font-size:11.5px;line-height:1.32}
.step-effect{opacity:0;pointer-events:none;transition:opacity .35s var(--anatomy-ease)}.iso-stage.step-6 .effect-step-6,.iso-stage.step-7 .effect-step-7,.iso-stage.step-8 .effect-step-8,.iso-stage.step-9 .effect-step-9,.iso-stage.step-10 .effect-step-10{opacity:1}.step-effect .scan-beam{opacity:.95;stroke-width:1.25}.effect-face-panel{fill:#142238;fill-opacity:.9;stroke:#6956c5;stroke-width:.8;vector-effect:non-scaling-stroke}.task-row{fill:#ffffff;fill-opacity:.1;stroke-width:.45;vector-effect:non-scaling-stroke}.task-blue{stroke:#70a9e8}.task-green{stroke:#69bd91}.task-magenta{stroke:#c875b5}.task-row-text{font-family:var(--anatomy-mono);font-weight:700;fill:#f4f7ff;letter-spacing:.03em}.effect-line{fill:none;stroke:#4c6070;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.control-drop{stroke:#6956c5;stroke-width:1.2;stroke-dasharray:3 4;animation:iso-flow 1400ms linear infinite}.route-flow{stroke:#315f91;stroke-width:1.25;stroke-dasharray:5 5;animation:iso-flow 1200ms linear infinite}.motion-cue{stroke:#315f91;stroke-width:1.45;opacity:.88}.target-ring{stroke:#315f91;stroke-width:1.15;stroke-dasharray:3 3}.effect-step-8 .target-ring{stroke:#2d6f51}.effect-text{font-weight:700;paint-order:stroke;stroke:#f8f9fa;stroke-width:1.2px;stroke-linejoin:round}.blue-text{fill:#315f91}.green-text{fill:#2d6f51}.purple-text{fill:#4b3f91}.effect-glass-green{stroke:#2d6f51;stroke-width:1.1;fill-opacity:.25}.scan-packet{fill:#66a5df;stroke:#fff;stroke-width:.45;animation:evidence-pulse 1200ms ease-in-out infinite}.scale-readout-panel{fill:#123c2e;fill-opacity:.92;stroke:#69bd91;stroke-width:.7;vector-effect:non-scaling-stroke}.scale-readout-text,.scale-readout-pass{font-family:var(--anatomy-mono);font-weight:700;fill:#f2fff8;letter-spacing:.02em}.scale-readout-pass{fill:#8ee1b3}.task-packet{fill:#6956c5;stroke:#fff;stroke-width:.45}.packet-blue{fill:#315f91}.spin-cue{stroke:#2d6f51;stroke-width:1.8;stroke-dasharray:6 4;animation:iso-flow 1100ms linear infinite}.process-flow{stroke:#2d6f51;stroke-width:1.45;stroke-dasharray:4 4;animation:iso-flow 1200ms linear infinite}.material-packet{fill:#69bd91;stroke:#fff;stroke-width:.45;animation:evidence-pulse 1100ms ease-in-out infinite}.evidence-riser{stroke:#2d6f51;stroke-width:2;stroke-dasharray:2 3;animation:iso-flow 900ms linear infinite}.evidence-flow{stroke:#6956c5;stroke-width:1.75;stroke-dasharray:5 4;animation:iso-flow 1300ms linear infinite}.mes-flow{stroke:#2d6f51}.one-flow{stroke:#315f91}.evidence-packet{fill:#6956c5;stroke:#fff;stroke-width:.5;animation:evidence-pulse 1300ms ease-in-out infinite}@keyframes evidence-pulse{0%,100%{opacity:.45}50%{opacity:1}}
.iso-stage.step-10 .data-point[data-point="6"] circle,.iso-stage.step-10 .data-point[data-point="7"] circle,.iso-stage.step-10 .data-point[data-point="8"] circle,.iso-stage.step-10 .data-point[data-point="9"] circle,.iso-stage.step-10 .data-point[data-point="10"] circle{fill:#2d6f51;stroke:#e8f6ee;stroke-width:1.5}.iso-stage.step-10 .data-point[data-point="6"] .data-point-num,.iso-stage.step-10 .data-point[data-point="7"] .data-point-num,.iso-stage.step-10 .data-point[data-point="8"] .data-point-num,.iso-stage.step-10 .data-point[data-point="9"] .data-point-num,.iso-stage.step-10 .data-point[data-point="10"] .data-point-num{fill:#ffffff}
@media (prefers-reduced-motion:reduce){.step-effect,.control-drop,.route-flow,.spin-cue,.process-flow,.evidence-riser,.evidence-flow,.scan-packet,.material-packet,.evidence-packet{transition:none;animation:none}}
@media (max-width:760px){.iso-page{width:min(1180px,100% - 20px);margin:24px auto 48px}.pipeline-intro{display:block}.pipeline-console{flex-wrap:wrap}.pipeline-button.primary{width:100%}.pipeline-status{order:-1;flex-basis:100%}.stepper{grid-template-columns:repeat(2,minmax(0,1fr))}.proof-grid{grid-template-columns:1fr}.job-grid{grid-template-columns:1fr}.fault-demo-controls{flex-wrap:wrap;flex:1 1 100%;order:5}.fault-demo-label{max-width:none;flex-basis:100%}.fault-hint{flex-basis:100%}.iso-plate{padding:38px 8px 58px}.iso-plate-corner[data-corner="title"]{display:none}.iso-plate-corner{font-size:9px}.pipeline-intro h1{font-size:27px}.zoom-controls{top:6px;right:6px;transform:scale(.9);transform-origin:top right}.scenario-bar>span{flex-basis:100%}.alarm-panel ol{columns:1}}@media (prefers-reduced-motion:reduce){.progress-bar,.pilot,.scan-beam,.data-link,[data-part="material-tote"],[data-part="sample-vial"],.beacon .beacon-lens{transition:none;animation:none}}
</style>`;

const body = `${custom}<header class="pipeline-intro"><div><p class="eyebrow">ISPE hackathon visual explainer</p><h1>ONE interactive tablet factory</h1></div><p><strong>ONE · Operational Network for Execution</strong> coordinates visibility. MES stays the GMP authority. The real-time orchestrator handles logistics tasks. Step the AMR through the physical proof chain.</p></header><div class="pipeline-console" aria-label="Pipeline controls"><button class="pipeline-button primary" type="button" data-action="autoplay">Start process</button><div class="fault-demo-controls" aria-label="Fault demonstration controls"><span class="fault-demo-label">Fault demos</span><button class="fault-demo-button" type="button" data-scenario="airlock">Demo fault: airlock</button><button class="fault-demo-button" type="button" data-scenario="process">Demo fault: granulation line A</button><button class="resolve-demo-button" type="button" data-action="resolve" disabled>Resolve / reset</button></div><div class="pipeline-status"><strong data-step-title>1. ONE intake</strong><span data-step-count>Step 1 of 13</span><div class="progress-track" aria-hidden="true"><div class="progress-bar" data-progress-bar></div></div></div><button class="pipeline-button" type="button" data-action="prev">Previous</button><button class="pipeline-button" type="button" data-action="next">Next</button></div><p class="fault-hint">Fault demos pause the process and show the exception path.</p><aside class="alarm-panel" data-alarm-panel hidden><h2 data-alarm-title></h2><p data-alarm-summary></p><ol data-alarm-list></ol><p class="alarm-note">Automation stays paused while the fault is active. Resolve the fault, then use Resume process or the manual controls.</p></aside>${card}<ol class="stepper" aria-label="Pipeline steps">${stepButtons}</ol><section class="step-detail" aria-live="polite"><p data-step-copy>ONE releases the order after batch, material, equipment and warehouse readiness checks pass.</p><div class="job-card" data-job-card hidden><div class="job-card-head"><span>Step job card</span><b data-job-name></b></div><dl class="job-grid"><div><dt>Equipment involved</dt><dd data-job-equipment></dd></div><div><dt>Input state</dt><dd data-job-input></dd></div><div><dt>Output state</dt><dd data-job-output></dd></div><div><dt>Evidence recorded</dt><dd data-job-evidence></dd></div></dl></div><div class="proof-grid"><div><span>Physical proof</span><b data-step-proof>Order context, approved material status, equipment suitability and warehouse readiness.</b></div><div><span>Decision owner</span><b data-step-owner>ONE coordinates. MES, WMS and LIMS keep their own authority.</b></div><div><span>Exception path</span><b data-step-exception>A missing or unclear input blocks release before physical work starts.</b></div></div><p class="ph-note">Sensor note: pH is conditional for liquid preparation only. It is not a universal tablet core sensor.</p></section><p class="pipeline-note">Keyboard: focus the figure, then use ArrowRight, ArrowLeft, Home, End, plus, minus and 0. Pointer: drag to pan, use the wheel to zoom, click the left or right half to step, or use the buttons.</p>`;

const kitSource = readFileSync(join(HERE, "iso-kit.mjs"), "utf8").replace(/^export /gm, "");
const html = k.pageHtml({
  title: "ONE · interactive tablet factory",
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
