// Control-room screen content, painted to 2D canvases and used as live textures.
// Layouts follow real ADMS / EMS / OMS conventions (red = closed, green = open).
// Every value is simulated — no operating data.

export type Mode = "distribution" | "transmission";
export type ScreenId = "alarms" | "smart" | "oms" | "schematic" | "geo" | "incidents" | "overview" | "comms" | "wall";
export type Maps = { dx?: HTMLImageElement; tx?: HTMLImageElement };

const K = {
  bg: "#05080c", panel: "#0b1118", line: "#1e2835", grid: "#131b26",
  text: "#dde5ef", dim: "#8492a6", faint: "#4d596b",
  cyan: "#22d3ee", bright: "#9af0fb", green: "#2fd08a", amber: "#f5a524", red: "#f2504c",
  violet: "#a78bfa", blue: "#4c8dff", yellow: "#f2df4a", orange: "#ff8a3d", white: "#ffffff",
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const wob = (t: number, k: number, a = 1) => Math.sin(t * 0.7 + k * 1.7) * 0.6 * a + Math.sin(t * 1.9 + k * 0.6) * 0.4 * a;
const pad = (n: number) => String(n).padStart(2, "0");
function clock(offsetSec = 0) {
  const d = new Date(Date.now() - offsetSec * 1000);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

type P = { c: CanvasRenderingContext2D; W: number; H: number; mono: string; sans: string; mode: Mode; t: number; maps: Maps };

function txt(p: P, s: string, x: number, y: number, size: number, color = K.text, o: { w?: number; a?: CanvasTextAlign; f?: "mono" | "sans" } = {}) {
  p.c.font = `${o.w ?? 500} ${size}px ${o.f === "sans" ? p.sans : p.mono}`;
  p.c.fillStyle = color; p.c.textAlign = o.a ?? "left"; p.c.textBaseline = "middle";
  p.c.fillText(s, x, y);
}
function box(p: P, x: number, y: number, w: number, h: number, fill: string | null = K.panel, stroke: string | null = K.line, r = 6) {
  p.c.beginPath(); p.c.roundRect(x, y, w, h, r);
  if (fill) { p.c.fillStyle = fill; p.c.fill(); }
  if (stroke) { p.c.strokeStyle = stroke; p.c.lineWidth = 2; p.c.stroke(); }
}
function ln(p: P, pts: number[][], color: string, w = 3, dash: number[] = [], off = 0) {
  p.c.beginPath(); p.c.setLineDash(dash); p.c.lineDashOffset = off;
  pts.forEach(([x, y], i) => (i ? p.c.lineTo(x, y) : p.c.moveTo(x, y)));
  p.c.strokeStyle = color; p.c.lineWidth = w; p.c.lineJoin = "round"; p.c.lineCap = "butt"; p.c.stroke(); p.c.setLineDash([]);
}
/** energized conductor with moving power-flow marks */
function live(p: P, pts: number[][], color: string, w = 4, dir = 1) {
  ln(p, pts, color, w);
  ln(p, pts, "rgba(255,255,255,0.55)", Math.max(1.5, w - 2), [5, 26], -dir * p.t * 46);
}
function dot(p: P, x: number, y: number, r: number, color: string) {
  p.c.beginPath(); p.c.arc(x, y, r, 0, Math.PI * 2); p.c.fillStyle = color; p.c.fill();
}
/** breaker: red = closed, green = open (SCADA convention) */
function brk(p: P, x: number, y: number, closed: boolean, s = 9, flash = false) {
  const col = closed ? K.red : K.green;
  p.c.fillStyle = closed ? col : K.bg; p.c.strokeStyle = col; p.c.lineWidth = 3;
  if (flash && Math.sin(p.t * 7) > 0) { p.c.fillStyle = K.white; p.c.strokeStyle = K.white; }
  p.c.fillRect(x - s, y - s, s * 2, s * 2); p.c.strokeRect(x - s, y - s, s * 2, s * 2);
}
function xfmr(p: P, x: number, y: number, r: number, color: string, vertical = true) {
  p.c.strokeStyle = color; p.c.lineWidth = 3;
  p.c.beginPath(); p.c.arc(x, y - (vertical ? r * 0.62 : 0), r, 0, 7); p.c.stroke();
  p.c.beginPath(); p.c.arc(x + (vertical ? 0 : r * 1.24), y + (vertical ? r * 0.62 : 0), r, 0, 7); p.c.stroke();
}
function frame(p: P, app: string, sub: string) {
  const { c, W, H } = p;
  c.fillStyle = K.bg; c.fillRect(0, 0, W, H);
  c.fillStyle = "#0a1017"; c.fillRect(0, 0, W, 60);
  c.fillStyle = "#16202c"; c.fillRect(0, 58, W, 2);
  txt(p, app, 22, 31, 24, K.text, { w: 600 });
  txt(p, sub, 22 + c.measureText(app).width + 22, 32, 18, K.dim);
  txt(p, clock(), W - 22, 31, 23, K.text, { a: "right", w: 600 });
  dot(p, W - 150, 31, 6, Math.sin(p.t * 4) > 0 ? K.green : "#0f3a29");
  txt(p, "SIM", W - 168, 32, 16, K.amber, { a: "right" });
  txt(p, "DESK 2 · J. OPERATOR", W - 230, 32, 16, K.faint, { a: "right" });
}
function tile(p: P, x: number, y: number, w: number, label: string, value: string, color = K.text, sub = "", h = 112) {
  box(p, x, y, w, h);
  txt(p, label, x + 16, y + 26, 16, K.dim);
  txt(p, value, x + 16, y + (sub ? 64 : 72), 40, color, { w: 600, f: "sans" });
  if (sub) txt(p, sub, x + 16, y + h - 16, 14, K.faint);
}
function spark(p: P, x: number, y: number, w: number, h: number, fn: (u: number) => number, color: string) {
  const pts: number[][] = [];
  for (let i = 0; i <= 60; i++) pts.push([x + (i / 60) * w, y + h / 2 - fn(i / 60) * (h / 2)]);
  ln(p, pts, color, 2.5);
  dot(p, pts[60][0], pts[60][1], 4, K.white);
}
function table(p: P, x: number, y: number, cols: [string, number][], rows: (string | string[])[][], rowH = 46, hi = -1) {
  let cx = x;
  cols.forEach(([h, w]) => { txt(p, h, cx, y, 15, K.faint); cx += w; });
  ln(p, [[x - 8, y + 18], [cx, y + 18]], K.line, 2);
  rows.forEach((r, i) => {
    const ry = y + 44 + i * rowH;
    p.c.fillStyle = i === hi ? "rgba(242,80,76,0.16)" : i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent";
    p.c.fillRect(x - 8, ry - rowH / 2, cx - x + 8, rowH);
    let xx = x;
    r.forEach((cell, j) => {
      const [s, col] = Array.isArray(cell) ? [cell[0], cell[1]] : [cell, K.text];
      txt(p, s, xx, ry, 18, col); xx += cols[j][1];
    });
  });
}

/* ─────────────────────────────────── alarms ─────────────────────────────────── */

const AL_D = [
  ["P1", "SUB NORTH · FDR-2214", "BREAKER CB-2214 TRIPPED · LOCKOUT 86"], ["P1", "FDR-2214 · R-118", "FAULT CURRENT 4.21 kA PHASE A-G"],
  ["P2", "FDR-2214 · S1", "LOSS OF VOLTAGE"], ["P2", "FDR-2214 · S2", "LOSS OF VOLTAGE"], ["P2", "FDR-2231 · TIE-31", "TIE AVAILABLE FOR LOAD TRANSFER"],
  ["P3", "FDR-2214 · REG-2", "REGULATOR COMMS LOST"], ["P3", "SUB EAST · T1", "LTC TAP AT LIMIT +16"], ["P3", "FDR-1108 · CAP-4", "CAP BANK SWITCHED IN 1200 kVAR"],
  ["P2", "FDR-3302 · DER-17", "PV INVERTER VOLTAGE HIGH 1.062 pu"], ["P3", "SUB NORTH", "STATION BATTERY CHARGER FAIL"], ["P3", "FDR-2231", "AMI LAST-GASP · 14 METERS"],
  ["P3", "FDR-0917 · R-44", "RECLOSER OPERATION COUNT 2"], ["P2", "SUB MESA · T2", "WINDING TEMP HIGH 96 °C"], ["P3", "FDR-4410 · SW-9", "SWITCH GAS PRESSURE LOW"],
  ["P3", "SUB HARBOR", "RTU CHANNEL B FAILOVER"], ["P2", "FDR-1108 · XF-5521", "TRANSFORMER OVERLOAD 118 %"],
];
const AL_T = [
  ["P1", "PINE RIDGE 345", "LINE 3412 BREAKER 52-3 TRIPPED"], ["P1", "PINE RIDGE 345", "RELAY 21 ZONE 1 OPERATED · A-G"],
  ["P2", "MESA 138", "BUS 2 VOLTAGE LOW 0.942 pu"], ["P2", "CANYON 138", "LINE 1207 LOADING 104 % OF RATE A"], ["P2", "PINE RIDGE 345", "AUTO-RECLOSE BLOCKED 79"],
  ["P3", "HARBOR 138", "XFMR T2 LTC AT LIMIT"], ["P3", "MESA 138", "CAP BANK C1 SWITCHED IN 54 MVAR"], ["P3", "NORTHGATE 138", "RTU COMMS RESTORED"],
  ["P3", "CANYON 138", "SF6 PRESSURE LOW STAGE 1 · 52-6"], ["P2", "HARBOR 138", "LINE 1415 MVAR LIMIT"], ["P3", "PINE RIDGE 345", "STATION BATTERY CHARGER FAIL"],
  ["P2", "SUMMIT 345", "ACE EXCEEDS L10 · −61 MW"], ["P3", "DELTA 138", "FIRE PANEL TROUBLE"], ["P2", "BAYSIDE 138", "PHASE ANGLE 28.4° ACROSS 52-11"],
  ["P3", "ORCHARD 138", "PMU DATA QUALITY LOW"], ["P3", "MESA 138", "XFMR T1 OIL TEMP 82 °C"],
];

function alarms(p: P) {
  const T = p.mode === "transmission";
  frame(p, "ALARM SUMMARY", T ? "EMS · all areas" : "ADMS · north district");
  const pool = T ? AL_T : AL_D;
  const shift = Math.floor(p.t / 3.4), age = (p.t % 3.4);
  const unack = 5 + (shift % 4);
  const strip: [string, string, string][] = [["UNACK", String(unack), K.red], ["PRIORITY 1", "2", K.red], ["PRIORITY 2", String(8 + (shift % 3)), K.amber], ["PRIORITY 3", String(29 + (shift % 5)), K.cyan], ["RATE /10 MIN", String(38 + (shift % 7)), K.amber]];
  strip.forEach(([l, v, col], i) => { box(p, 22 + i * 196, 76, 184, 58); txt(p, l, 36 + i * 196, 105, 15, K.dim); txt(p, v, 192 + i * 196, 105, 28, col, { a: "right", w: 600 }); });
  // alarm-rate histogram
  box(p, 1010, 76, 568, 58);
  for (let i = 0; i < 40; i++) { const h = 8 + ((Math.sin(i * 1.3 + shift * 0.4) + 1) / 2) * 34 * (i > 32 ? 1.2 : 0.6); p.c.fillStyle = i > 34 ? K.amber : "#27465a"; p.c.fillRect(1024 + i * 13.6, 126 - h, 9, h); }
  const col = (x: string) => (x === "P1" ? K.red : x === "P2" ? K.amber : K.cyan);
  const rows = Array.from({ length: 13 }, (_, i) => {
    const a = pool[(((i - shift) % pool.length) + pool.length) % pool.length];
    const un = i < unack;
    const blink = un && Math.sin(p.t * 5 + i) > 0;
    return [clock(i * 3.4 + age), [a[0], col(a[0])], a[1], [a[2], un ? (blink ? K.white : K.text) : K.dim], [un ? "UNACK" : "ACK", un ? K.red : K.faint]];
  });
  table(p, 30, 172, [["TIME", 160], ["PRI", 80], ["STATION · DEVICE", 400], ["MESSAGE", 760], ["STATE", 120]], rows, 52, age < 1.1 ? 0 : -1);
}

/* ──────────────────────────────── smart alarms ──────────────────────────────── */

function smart(p: P) {
  frame(p, "SMART ALARMS", "root-cause grouping · concept");
  const raw = 42 + (Math.floor(p.t / 2) % 6);
  txt(p, String(raw), 52, 150, 96, K.dim, { w: 600, f: "sans" }); txt(p, "raw alarms · last 60 s", 58, 216, 18, K.dim);
  live(p, [[240, 150], [470, 150]], K.cyan, 4);
  ln(p, [[452, 134], [472, 150], [452, 166]], K.cyan, 4);
  txt(p, "3", 520, 150, 96, K.cyan, { w: 600, f: "sans" }); txt(p, "events to act on", 526, 216, 18, K.text);
  box(p, 900, 86, p.W - 930, 150);
  txt(p, "OPERATOR LOAD", 922, 112, 15, K.dim);
  txt(p, "without grouping", 922, 150, 17, K.dim); p.c.fillStyle = K.red; p.c.fillRect(1150, 140, 380, 18);
  txt(p, "with grouping", 922, 196, 17, K.dim); p.c.fillStyle = K.green; p.c.fillRect(1150, 186, 380 * 0.09, 18);
  const T = p.mode === "transmission";
  const ev = T
    ? [["LINE 3412 FAULT · PINE RIDGE–MESA", "Root cause: zone-1 distance trip, phase A-G, 18.4 km from Pine Ridge", "27 alarms explained", "Confirm contingency plan · reroute via 3408", K.red, 0.96],
       ["MESA 138 kV LOW VOLTAGE", "Root cause: loss of 3412 infeed", "9 alarms explained", "Switch in cap bank C2 · verify LTC positions", K.amber, 0.91],
       ["LINE 1207 OVERLOAD 104 %", "Root cause: flow redistribution after trip", "6 alarms explained", "Redispatch 40 MW · 12 min to emergency rating", K.amber, 0.88]]
    : [["FEEDER LOCKOUT · FDR-2214", "Root cause: phase-to-ground fault in section B, 4.21 kA", "27 alarms explained", "Confirm FLISR plan · open S1 + S2, close TIE-31", K.red, 0.97],
       ["REGULATOR REG-2 OFFLINE", "Root cause: de-energized by the lockout above", "9 alarms explained", "No action · clears on restoration", K.amber, 0.93],
       ["PV HIGH VOLTAGE · FDR-3302", "Root cause: light load with high irradiance", "6 alarms explained", "VVO setpoint −1.5 % · curtail DER-17 above 1.06 pu", K.amber, 0.86]];
  ev.forEach((e, i) => {
    const y = 262 + i * 204;
    box(p, 30, y, p.W - 60, 186, K.panel, K.line);
    p.c.fillStyle = e[4] as string; p.c.fillRect(30, y + 12, 6, 162);
    txt(p, `EVENT ${i + 1}`, 62, y + 34, 16, K.dim);
    txt(p, e[0] as string, 62, y + 70, 26, K.text, { w: 600 });
    txt(p, e[1] as string, 62, y + 110, 20, K.dim);
    txt(p, "NEXT ›", 62, y + 152, 18, K.cyan); txt(p, e[3] as string, 142, y + 152, 20, K.bright);
    txt(p, e[2] as string, p.W - 56, y + 34, 17, K.faint, { a: "right" });
    const conf = (e[5] as number) + Math.sin(p.t * 0.8 + i) * 0.006;
    txt(p, `confidence ${(conf * 100).toFixed(1)} %`, p.W - 56, y + 72, 17, K.dim, { a: "right" });
    p.c.fillStyle = K.line; p.c.fillRect(p.W - 300, y + 92, 244, 8); p.c.fillStyle = K.cyan; p.c.fillRect(p.W - 300, y + 92, 244 * conf, 8);
  });
}

/* ───────────────────────────────────── OMS ───────────────────────────────────── */

function oms(p: P) {
  const T = p.mode === "transmission";
  frame(p, T ? "OUTAGE COORDINATION" : "OUTAGE MANAGEMENT", T ? "forced + planned" : "OMS · active events");
  const cust = 2113 - Math.floor(p.t / 6) % 40;
  const t4 = T ? [["FORCED OUTAGES", "1", K.red, "LINE 3412"], ["PLANNED TODAY", "4", K.text, "2 in work"], ["CLEARANCES OPEN", "7", K.amber, "3 holders"], ["N-1 STATUS", "SECURE", K.green, "last run " + clock(40)]]
    : [["ACTIVE OUTAGES", "6", K.red, "1 feeder-level"], ["CUSTOMERS OUT", cust.toLocaleString("en-US"), K.amber, "0.4 % of served"], ["CREWS ASSIGNED", "5 / 8", K.text, "1 unassigned event"], ["AVG ETR", "1 h 40 m", K.text, "longest 2 h 55 m"]];
  t4.forEach(([l, v, c, s], i) => tile(p, 22 + i * 392, 76, 372, l, v, c, s, 118));
  const etr = (min: number) => { const s = Math.max(0, min * 60 - Math.floor(p.t)); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`; };
  const rows = T
    ? [["TO-4471", "LINE 3412", "PINE RIDGE–MESA", "FORCED", "RELAY 21 Z1", "PATROL 3", "TBD", ["ACTIVE", K.red]], ["TO-4466", "XFMR T2", "HARBOR 138", "PLANNED", "MAINTENANCE", "CREW 4", etr(118), ["IN WORK", K.amber]],
       ["TO-4465", "LINE 1415", "HARBOR–CANYON", "PLANNED", "INSULATOR WASH", "CREW 7", etr(88), ["IN WORK", K.amber]], ["TO-4460", "BKR 52-7", "NORTHGATE 138", "PLANNED", "TIMING TEST", "CREW 2", etr(193), ["CLEARANCE", K.cyan]],
       ["TO-4458", "CAP C2", "MESA 138", "PLANNED", "FUSE REPLACE", "CREW 9", "TOMORROW", ["SCHEDULED", K.dim]], ["TO-4455", "LINE 3408", "SUMMIT–DELTA", "PLANNED", "OPGW SPLICE", "CONTRACT", "THU 07:00", ["SCHEDULED", K.dim]]]
    : [["OUT-8841", "FDR-2214", "CB-2214", "1,840", "FAULT A-G", "CREW 12", etr(68), ["DISPATCHED", K.amber]], ["OUT-8839", "FDR-1108", "FUSE F-221", "96", "TREE CONTACT", "CREW 7", etr(38), ["ON SITE", K.green]],
       ["OUT-8836", "FDR-3302", "XFMR T-5521", "12", "EQUIPMENT", "CREW 3", etr(88), ["ON SITE", K.green]], ["OUT-8835", "FDR-0917", "RECL R-44", "141", "VEHICLE", "CREW 9", etr(123), ["EN ROUTE", K.amber]],
       ["OUT-8830", "FDR-2231", "SVC DROP", "1", "UNKNOWN", "—", "—", ["UNASSIGNED", K.red]], ["OUT-8828", "FDR-4410", "FUSE F-902", "23", "ANIMAL", "CREW 5", etr(23), ["RESTORING", K.cyan]]];
  table(p, 30, 238, [["EVENT", 180], [T ? "ELEMENT" : "FEEDER", 180], [T ? "LOCATION" : "DEVICE", 250], [T ? "TYPE" : "CUST", 150], ["CAUSE", 250], ["CREW", 170], ["ETR", 170], ["STATUS", 170]], rows, 60, 0);
  box(p, 22, p.H - 204, p.W - 44, 182);
  txt(p, T ? "CLEARANCE BOARD" : "CUSTOMERS OUT · LAST 6 H", 42, p.H - 178, 15, K.dim);
  const pts: number[][] = [];
  for (let i = 0; i <= 120; i++) { const u = i / 120; pts.push([44 + u * (p.W - 90), p.H - 44 - (Math.exp(-((u - 0.82) ** 2) / 0.004) * 96 + Math.exp(-((u - 0.3) ** 2) / 0.01) * 30 + 8 + Math.sin(i * 0.9) * 2)]); }
  ln(p, pts, K.amber, 3); dot(p, pts[120][0], pts[120][1], 6 + Math.sin(p.t * 4) * 2, K.amber);
}

/* ────────────────────────────────── schematics ────────────────────────────────── */

const FCOL = ["#22d3ee", "#2fd08a", "#a78bfa", "#f2df4a", "#ff8a3d", "#4c8dff"];

/** distribution substation with feeders: transformers, bus, breakers, reclosers, laterals */
function subOneLine(p: P, x: number, y: number, w: number, h: number, name: string, seed: number, fault = false, compact = false) {
  const r = rng(seed);
  const n = compact ? 5 : 7, busX = x + (compact ? 70 : 150), fy = (i: number) => y + 70 + i * ((h - 90) / (n - 1));
  // HV supply + transformers
  if (!compact) {
    txt(p, name, x, y + 14, 20, K.text, { w: 600 }); txt(p, "138 / 12.47 kV", x, y + 40, 15, K.dim);
    [fy(1), fy(n - 2)].forEach((ty, k) => {
      live(p, [[x + 10, ty], [x + 56, ty]], K.orange, 4);
      brk(p, x + 40, ty, true, 8);
      xfmr(p, x + 76, ty, 13, K.text, false);
      live(p, [[x + 106, ty], [busX, ty]], K.bright, 4);
      brk(p, x + 126, ty, true, 8);
      txt(p, `T${k + 1}`, x + 70, ty - 30, 14, K.dim);
      txt(p, `${(18.4 + k * 2.1 + wob(p.t, k, 0.3)).toFixed(1)} MW`, x + 58, ty + 34, 14, K.green);
    });
  } else txt(p, name, x, y + 14, 20, K.text, { w: 600 });
  ln(p, [[busX, fy(0) - 22], [busX, fy(n - 1) + 22]], K.bright, 8);
  if (!compact) { brk(p, busX, (fy(2) + fy(3)) / 2 + (fy(1) - fy(0)) / 2, false, 8); txt(p, "BUS TIE", busX + 16, (fy(2) + fy(3)) / 2 + (fy(1) - fy(0)) / 2, 12, K.faint); }
  for (let f = 0; f < n; f++) {
    const fyv = fy(f), col = FCOL[f % 6], dead = fault && f === 1;
    const num = 2200 + seed * 3 + f * 7;
    const segs = compact ? 3 : 4 + Math.floor(r() * 2);
    const x0 = busX + 4, x1 = x + w - (compact ? 6 : 30), sl = (x1 - x0 - 50) / segs;
    brk(p, x0 + 26, fyv, !dead, 8, dead);
    if (!compact) {
      txt(p, `FDR-${num}`, x0 + 44, fyv - 20, 14, dead ? K.red : K.dim);
      txt(p, dead ? "LOCKOUT 86" : `${Math.round(180 + r() * 240 + wob(p.t, f, 6))} A`, x0 + 44, fyv + 20, 14, dead ? K.red : K.green);
    }
    for (let i = 0; i < segs; i++) {
      const a = x0 + 50 + i * sl, b = a + sl;
      const isFault = dead && i === 1, back = dead && i > 1, off = dead && i === 0;
      if (isFault) ln(p, [[a, fyv], [b, fyv]], K.white, 3, [9, 9]);
      else if (off) ln(p, [[a, fyv], [b, fyv]], K.faint, 3);
      else live(p, [[a, fyv], [b, fyv]], back ? K.green : col, compact ? 3 : 4, back ? -1 : 1);
      // sectionalizing device
      const isRecl = i === 1 || i === 3;
      const open = dead && (i === 0 || i === 1);
      if (i < segs - 1) {
        if (isRecl && !compact) { p.c.beginPath(); p.c.arc(b, fyv, 10, 0, 7); p.c.fillStyle = open ? K.bg : K.red; p.c.strokeStyle = open ? K.green : K.red; p.c.lineWidth = 3; p.c.fill(); p.c.stroke(); txt(p, "R", b, fyv + 1, 12, open ? K.green : "#200", { a: "center", w: 700 }); }
        else brk(p, b, fyv, !open, compact ? 5 : 7);
      } else { // normally-open tie at the end
        brk(p, b, fyv, dead, compact ? 5 : 7);
        if (!compact) txt(p, dead ? "TIE CLOSED" : "N.O.", b + 14, fyv, 12, dead ? K.green : K.faint);
      }
      // laterals: fuse + load, cap bank, DER
      if (!compact && r() > 0.3) {
        const lx = a + sl * (0.3 + r() * 0.4), d = f % 2 ? 1 : -1, ly = fyv + d * 26;
        const on = !isFault && !off;
        ln(p, [[lx, fyv], [lx, ly]], on ? (back ? K.green : col) : K.faint, 2.5);
        const kind = r();
        if (kind < 0.6) { p.c.strokeStyle = on ? K.text : K.faint; p.c.lineWidth = 2; p.c.strokeRect(lx - 4, ly - 3 + d * 6, 8, 10); ln(p, [[lx - 9, ly + d * 22], [lx + 9, ly + d * 22], [lx, ly + d * 32], [lx - 9, ly + d * 22]], on ? K.text : K.faint, 2); }
        else if (kind < 0.8) { ln(p, [[lx - 9, ly + d * 4], [lx + 9, ly + d * 4]], K.text, 3); ln(p, [[lx - 9, ly + d * 11], [lx + 9, ly + d * 11]], K.text, 3); }
        else { p.c.beginPath(); p.c.arc(lx, ly + d * 10, 10, 0, 7); p.c.strokeStyle = K.yellow; p.c.lineWidth = 2.5; p.c.stroke(); txt(p, "PV", lx, ly + d * 10 + 1, 10, K.yellow, { a: "center" }); }
      }
    }
    if (dead && !compact) { const mx = x0 + 50 + sl * 1.5; if (Math.sin(p.t * 6) > -0.3) { ln(p, [[mx + 4, fyv - 20], [mx - 8, fyv + 2], [mx + 2, fyv + 2], [mx - 4, fyv + 20]], K.amber, 4); } }
  }
}

/** transmission station: breaker-and-a-half bays between two buses, lines with MW / MVAR */
function stationOneLine(p: P, x: number, y: number, w: number, h: number, seed: number, compact = false) {
  const r = rng(seed), bays = compact ? 6 : 5, top = y + h * 0.3, bot = y + h * 0.72;
  const names = ["3412 MESA", "3408 SUMMIT", "3415 DELTA", "AT1 345/138", "3420 BAYSIDE", "AT2 345/138", "3431 ORCHARD"];
  ln(p, [[x, top], [x + w, top]], K.orange, 8); ln(p, [[x, bot], [x + w, bot]], K.orange, 8);
  if (!compact) { txt(p, "345 kV BUS 1", x + 4, top - 22, 15, K.dim); txt(p, "345 kV BUS 2", x + 4, bot + 24, 15, K.dim);
    txt(p, `${(351.2 + wob(p.t, 1, 0.4)).toFixed(1)} kV`, x + w - 4, top - 22, 15, K.green, { a: "right" }); txt(p, `${(350.6 + wob(p.t, 2, 0.4)).toFixed(1)} kV`, x + w - 4, bot + 24, 15, K.green, { a: "right" }); }
  for (let b = 0; b < bays; b++) {
    const bx = x + (b + 0.5) * (w / bays), trip = b === 0;
    const y1 = top + (bot - top) * 0.2, y2 = (top + bot) / 2, y3 = bot - (bot - top) * 0.2;
    live(p, [[bx, top], [bx, bot]], K.orange, compact ? 3 : 4, b % 2 ? 1 : -1);
    brk(p, bx, y1, !trip, compact ? 6 : 9, trip); brk(p, bx, y2, true, compact ? 6 : 9); brk(p, bx, y3, true, compact ? 6 : 9);
    // upper line exit
    const ux = bx + (compact ? 14 : 34), ymid1 = (y1 + y2) / 2, ymid2 = (y2 + y3) / 2;
    const isAT = names[b].startsWith("AT");
    if (trip) ln(p, [[bx, ymid1], [ux, ymid1], [ux, y + 10]], K.white, 3, [9, 9]);
    else live(p, [[bx, ymid1], [ux, ymid1], [ux, y + 10]], isAT ? K.yellow : K.orange, compact ? 2.5 : 3.5, -1);
    live(p, [[bx, ymid2], [ux, ymid2], [ux, y + h - 10]], K.orange, compact ? 2.5 : 3.5, 1);
    if (!compact) {
      txt(p, names[b], ux + 10, y + 16, 15, trip ? K.red : K.text, { w: 600 });
      const mw = trip ? 0 : 180 + r() * 420 + wob(p.t, b, 5), mv = trip ? 0 : -40 + r() * 90 + wob(p.t, b + 3, 2);
      txt(p, trip ? "TRIPPED · 21 Z1" : `${mw.toFixed(0)} MW`, ux + 10, y + 40, 15, trip ? K.red : K.green);
      if (!trip) txt(p, `${mv.toFixed(0)} MVAR`, ux + 10, y + 60, 14, K.cyan);
      txt(p, ["3409 CANYON", "3411 HARBOR", "G1 480 MW", "3418 NORTHGATE", "SVC ±150"][b], ux + 10, y + h - 40, 15, K.text, { w: 600 });
      txt(p, `${(140 + r() * 380 + wob(p.t, b + 6, 5)).toFixed(0)} MW`, ux + 10, y + h - 18, 15, K.green);
      if (isAT) xfmr(p, ux, y + 96, 12, K.yellow);
    }
  }
}

function schematic(p: P) {
  const T = p.mode === "transmission";
  frame(p, T ? "STATION ONE-LINE" : "SUBSTATION ONE-LINE", T ? "PINE RIDGE 345 kV · breaker-and-a-half" : "SUB NORTH · 12.47 kV feeders");
  if (T) stationOneLine(p, 60, 96, p.W - 120, p.H - 190, 21);
  else subOneLine(p, 40, 76, p.W - 70, p.H - 170, "SUB NORTH", 5, true);
  box(p, 22, p.H - 70, p.W - 44, 50);
  txt(p, T ? "LINE 3412 OPEN AT 52-3 · CONTINGENCY N-1 ACTIVE · NEXT WORST: LINE 1207 AT 104 %" : "FDR-2207 SECTION ISOLATED · SWITCHING ORDER SO-5521 STEP 4 OF 6", 40, p.H - 45, 18, K.amber);
  ([[K.red, "CLOSED"], [K.green, "OPEN"], [K.white, "FAULTED"]] as const).forEach(([c, l], i) => { p.c.fillStyle = c; p.c.fillRect(p.W - 430 + i * 140, p.H - 53, 16, 16); txt(p, l, p.W - 406 + i * 140, p.H - 45, 15, K.dim); });
}

/* ──────────────────────────────── geographic view ──────────────────────────────── */

function geo(p: P) {
  const T = p.mode === "transmission", { c, W, H } = p;
  frame(p, "GEOGRAPHIC VIEW", T ? "transmission · regional" : "distribution · north district");
  const img = T ? p.maps.tx : p.maps.dx;
  if (img && img.complete && img.naturalWidth) { c.drawImage(img, 0, 60, W, H - 60); c.fillStyle = "rgba(5,8,12,0.18)"; c.fillRect(0, 60, W, H - 60); }
  else { c.fillStyle = "#0a1016"; c.fillRect(0, 60, W, H - 60); }
  const r = rng(T ? 77 : 33);
  if (T) {
    const subs: [number, number, string][] = [[330, 250, "PINE RIDGE"], [760, 180, "MESA"], [1180, 260, "CANYON"], [520, 520, "HARBOR"], [930, 470, "NORTHGATE"], [1320, 560, "SUMMIT"], [300, 740, "DELTA"], [760, 760, "BAYSIDE"], [1180, 790, "ORCHARD"]];
    const lines = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [3, 7], [4, 7], [5, 8], [7, 8], [6, 7]];
    lines.forEach(([a, b], i) => {
      const A = subs[a], B = subs[b], mid = [(A[0] + B[0]) / 2 + (r() - 0.5) * 50, (A[1] + B[1]) / 2 + (r() - 0.5) * 40];
      if (i === 0) ln(p, [[A[0], A[1]], mid, [B[0], B[1]]], K.white, 4, [12, 10]);
      else live(p, [[A[0], A[1]], mid, [B[0], B[1]]], i % 3 === 0 ? K.orange : i === 4 ? K.amber : K.cyan, 4, i % 2 ? 1 : -1);
      if (i !== 0) txt(p, `${Math.round(120 + r() * 420 + wob(p.t, i, 4))} MW`, mid[0] + 10, mid[1] - 12, 14, i === 4 ? K.amber : K.green);
    });
    txt(p, "3412 · TRIPPED", 500, 196, 16, K.red, { w: 600 });
    subs.forEach(([x, y, n]) => { c.fillStyle = K.bg; c.strokeStyle = K.text; c.lineWidth = 3; c.fillRect(x - 11, y - 11, 22, 22); c.strokeRect(x - 11, y - 11, 22, 22); box(p, x + 16, y - 30, c.measureText(n).width + 34, 24, "rgba(5,8,12,0.8)", null, 3); txt(p, n, x + 22, y - 18, 15, K.text, { w: 600 }); });
  } else {
    const feeders: number[][][] = [
      [[150, 150], [420, 170], [560, 300], [840, 300], [1010, 210], [1290, 200]],
      [[150, 150], [300, 330], [330, 560], [620, 560], [800, 640], [1080, 640]],
      [[1400, 420], [1220, 430], [1100, 380], [960, 480], [760, 470]],
      [[1400, 420], [1380, 640], [1230, 760], [980, 800], [700, 800]],
      [[150, 150], [120, 420], [220, 700], [470, 790]],
    ];
    feeders.forEach((f, i) => { if (i === 2) { ln(p, f.slice(0, 3), K.green, 4); ln(p, f.slice(2), K.white, 4, [10, 9]); } else live(p, f, FCOL[i], 4); f.slice(1, -1).forEach(([a, b], k) => { if (k % 2 === 0) brk(p, a, b, !(i === 2 && k === 2), 6); }); });
    [[150, 150, "SUB NORTH"], [1400, 420, "SUB EAST"]].forEach(([x, y, n]) => { c.fillStyle = K.bg; c.strokeStyle = K.bright; c.lineWidth = 4; c.fillRect(+x - 14, +y - 14, 28, 28); c.strokeRect(+x - 14, +y - 14, 28, 28); box(p, +x + 20, +y - 34, 138, 26, "rgba(5,8,12,0.85)", null, 3); txt(p, String(n), +x + 28, +y - 21, 16, K.text, { w: 600 }); });
    // outage area pulsing
    const pr = 1 + Math.sin(p.t * 2.2) * 0.05;
    c.fillStyle = "rgba(242,80,76,0.17)"; c.strokeStyle = K.red; c.lineWidth = 3; c.beginPath(); c.ellipse(900, 450, 190 * pr, 96 * pr, -0.15, 0, 7); c.fill(); c.stroke();
    box(p, 770, 330, 300, 30, "rgba(5,8,12,0.88)", K.red, 3); txt(p, "OUT-8841 · 1,840 CUSTOMERS", 782, 346, 16, K.red, { w: 600 });
    // crews moving along their routes
    const crews: [number, number[][]][] = [[12, [[520, 620], [700, 520], [860, 470]]], [7, [[1180, 300], [1010, 210]]], [3, [[420, 640], [330, 560]]], [9, [[980, 800], [1230, 760]]], [5, [[1350, 560], [1380, 640]]]];
    crews.forEach(([id, path], i) => {
      const u = (Math.sin(p.t * 0.25 + i * 2) + 1) / 2, k = Math.min(path.length - 2, Math.floor(u * (path.length - 1))), v = u * (path.length - 1) - k;
      const x = path[k][0] + (path[k + 1][0] - path[k][0]) * v, y = path[k][1] + (path[k + 1][1] - path[k][1]) * v;
      box(p, x - 17, y - 17, 34, 34, K.amber, "#000", 6); txt(p, String(id), x, y + 1, 17, "#000", { a: "center", w: 700 });
    });
  }
  box(p, 22, H - 78, 760, 56, "rgba(5,8,12,0.88)");
  txt(p, T ? "■ SUBSTATION   ━ IN SERVICE   ╌ FORCED OUT   MW FLOW LIVE" : "■ SUBSTATION   ▪ SWITCH   ▣ CREW   ◯ OUTAGE AREA   ╌ DE-ENERGIZED", 40, H - 50, 16, K.dim);
  box(p, W - 372, H - 54, 350, 32, "rgba(5,8,12,0.88)", null, 3);
  txt(p, "Base map © OpenStreetMap contributors", W - 32, H - 38, 14, K.dim, { a: "right" });
  ln(p, [[W - 360, H - 78], [W - 220, H - 78]], K.text, 3); txt(p, T ? "20 km" : "1 km", W - 210, H - 78, 14, K.text);
}

/* ─────────────────────────────────── incidents ─────────────────────────────────── */

function incidents(p: P) {
  const T = p.mode === "transmission";
  frame(p, "INCIDENTS", T ? "switching + clearances" : "switching orders + crews");
  const list = T ? [["INC-2207", "Line 3412 forced outage", K.red, "PINE RIDGE–MESA"], ["INC-2206", "T2 maintenance clearance", K.amber, "HARBOR 138"], ["INC-2203", "1415 insulator wash", K.amber, "HARBOR–CANYON"], ["INC-2199", "52-7 timing test", K.cyan, "NORTHGATE 138"], ["INC-2195", "C2 fuse replacement", K.dim, "MESA 138"]]
    : [["INC-2207", "FDR-2207 lockout · section B", K.red, "1,840 customers"], ["INC-2206", "Tree on line", K.amber, "FDR-1108 · 96 customers"], ["INC-2203", "Vehicle vs pole", K.amber, "FDR-0917 · 141 customers"], ["INC-2199", "Transformer T-5521", K.cyan, "FDR-3302 · 12 customers"], ["INC-2195", "Service drop", K.dim, "FDR-2231 · 1 customer"]];
  list.forEach((l, i) => {
    const y = 80 + i * 122; box(p, 22, y, 520, 108, i === 0 ? "#101a25" : K.panel, i === 0 ? K.cyan : K.line);
    p.c.fillStyle = l[2]; p.c.fillRect(22, y + 12, 6, 84);
    txt(p, l[0], 48, y + 28, 17, K.dim); txt(p, l[1], 48, y + 58, 21, K.text, { w: 600 }); txt(p, l[3], 48, y + 86, 16, K.faint);
  });
  box(p, 566, 80, p.W - 588, p.H - 104);
  txt(p, "INC-2207 · SWITCHING ORDER SO-5521", 594, 116, 23, K.text, { w: 600 });
  const el = Math.floor(p.t); txt(p, `elapsed ${pad(Math.floor(el / 60) + 4)}:${pad(el % 60)}`, p.W - 50, 116, 18, K.amber, { a: "right" });
  txt(p, T ? "Patrol 3 dispatched · relay engineer notified · reliability coordinator informed" : "Crew 12 dispatched · safety tag T-0931 issued · customers notified", 594, 152, 17, K.dim);
  const steps = T ? ["Confirm trip at both terminals (52-3, 52-9)", "Run contingency analysis · N-1 secure", "Request 40 MW redispatch from generation desk", "Issue clearance CL-2291 to Patrol 3", "Test and re-energize line 3412", "Return to normal topology"]
    : ["Open S1 · confirm open by telemetry", "Open S2 · confirm open by telemetry", "Close CB · restore section A", "Close TIE-31 · back-feed sections C and D", "Crew 12 repairs section B · tag in place", "Return to normal configuration"];
  const cur = 2 + (Math.floor(p.t / 5) % 3);
  steps.forEach((s, i) => {
    const y = 214 + i * 96, st = i < cur ? 1 : i === cur ? 0 : -1;
    if (i < steps.length - 1) ln(p, [[626, y + 22], [626, y + 74]], st === 1 ? K.green : K.line, 3);
    dot(p, 626, y, 17, st === 1 ? K.green : st === 0 ? (Math.sin(p.t * 5) > 0 ? K.amber : "#7a5312") : K.line);
    if (st === 1) ln(p, [[617, y], [624, y + 7], [636, y - 7]], "#04130d", 4);
    txt(p, `STEP ${i + 1}`, 664, y - 16, 14, K.faint);
    txt(p, s, 664, y + 12, 22, st === -1 ? K.faint : K.text, { w: st === 0 ? 600 : 500 });
    txt(p, st === 1 ? "DONE " + clock((cur - i) * 70) : st === 0 ? "IN PROGRESS" : "PENDING", p.W - 50, y + 12, 16, st === 1 ? K.green : st === 0 ? K.amber : K.faint, { a: "right" });
  });
}

/* ──────────────────────────────── system overview ──────────────────────────────── */

function overview(p: P) {
  const T = p.mode === "transmission";
  frame(p, "SYSTEM OVERVIEW", T ? "balancing area KPIs" : "distribution operations KPIs");
  const f = 60 + wob(p.t * 0.6, 4, 0.016), load = (T ? 8412 : 1286) + wob(p.t * 0.4, 1, T ? 9 : 2);
  const now = new Date(), hr = now.getHours() + now.getMinutes() / 60;
  const w4 = (p.W - 44 - 3 * 14) / 4;
  const top: [string, string, string, string][] = T
    ? [["SYSTEM LOAD", `${load.toFixed(0)} MW`, K.text, "peak forecast 9,140 MW 18:00"], ["FREQUENCY", `${f.toFixed(3)} Hz`, Math.abs(f - 60) < 0.02 ? K.green : K.amber, "schedule 60.000 Hz"], ["ACE", `${(-18 + wob(p.t, 7, 9)).toFixed(0)} MW`, K.amber, "L10 ±52 MW · CPS1 142 %"], ["OPERATING RESERVE", `${(1194 + wob(p.t, 3, 6)).toFixed(0)} MW`, K.green, "required 870 MW"]]
    : [["SYSTEM LOAD", `${load.toFixed(0)} MW`, K.text, "peak forecast 1,410 MW 18:00"], ["FREQUENCY", `${f.toFixed(3)} Hz`, K.green, "from transmission tie"], ["DER OUTPUT", `${(212 + wob(p.t, 5, 3)).toFixed(0)} MW`, K.cyan, "16.5 % of load · PV 188 · BESS 24"], ["CUSTOMERS SERVED", "99.61 %", K.green, "538,204 of 540,317"]];
  top.forEach(([l, v, c, s], i) => tile(p, 22 + i * (w4 + 14), 76, w4, l, v, c, s, 122));
  spark(p, 22 + (w4 + 14) + w4 - 150, 96, 130, 40, (u) => Math.sin(u * 22 + p.t * 2) * 0.5 + Math.sin(u * 9 + p.t) * 0.3, K.green);
  const mid: [string, string, string, string][] = T
    ? [["TIE-LINE FLOW", `${(-412 + wob(p.t, 2, 5)).toFixed(0)} MW`, K.text, "schedule −400 MW"], ["VOLTAGE VIOLATIONS", "1", K.amber, "MESA 138 · 0.942 pu"], ["THERMAL > 100 %", "1", K.amber, "LINE 1207 · 104 %"], ["WIND + SOLAR", `${(2318 + wob(p.t, 8, 12)).toFixed(0)} MW`, K.cyan, "27.6 % of load"]]
    : [["SAIDI · YTD", "78.4 min", K.text, "target 92.0 · −14.8 %"], ["SAIFI · YTD", "0.86", K.text, "target 1.02 interruptions"], ["CAIDI · YTD", "91 min", K.text, "target 90 min"], ["FEEDERS IN VVO", "214 / 240", K.cyan, `CVR saving ${(2.31 + wob(p.t, 6, 0.02)).toFixed(2)} %`]];
  mid.forEach(([l, v, c, s], i) => tile(p, 22 + i * (w4 + 14), 212, w4, l, v, c, s, 122));
  box(p, 22, 348, p.W - 44, p.H - 370);
  txt(p, "SYSTEM LOAD · TODAY vs FORECAST vs YESTERDAY", 44, 378, 15, K.dim);
  const x0 = 96, x1 = p.W - 60, y0 = p.H - 64, y1 = 410, r = rng(9);
  for (let i = 0; i <= 4; i++) { const yy = y0 - (i * (y0 - y1)) / 4; ln(p, [[x0, yy], [x1, yy]], K.grid, 2); txt(p, String(Math.round((T ? 4000 : 600) + i * (T ? 1400 : 220))), x0 - 12, yy, 13, K.faint, { a: "right" }); }
  const g = (h: number) => 0.34 + 0.34 * Math.exp(-((h - 18) ** 2) / 16) + 0.18 * Math.exp(-((h - 8) ** 2) / 9);
  const fore: number[][] = [], act: number[][] = [], yest: number[][] = [];
  for (let h = 0; h <= 24; h += 0.2) { const x = x0 + (h / 24) * (x1 - x0); fore.push([x, y0 - g(h) * (y0 - y1) * 1.05]); yest.push([x, y0 - g(h + 0.4) * (y0 - y1) * 0.98]); if (h <= hr) act.push([x, y0 - (g(h) + (r() - 0.5) * 0.02) * (y0 - y1) * 1.05]); }
  ln(p, yest, "#2c3a4c", 2.5); ln(p, fore, K.faint, 3, [10, 8]);
  if (act.length > 1) { ln(p, act, K.cyan, 4.5); const e = act[act.length - 1]; ln(p, [[e[0], y1], [e[0], y0]], "rgba(34,211,238,0.35)", 2, [4, 6]); dot(p, e[0], e[1], 7 + Math.sin(p.t * 4) * 2, K.bright); }
  for (let h = 0; h <= 24; h += 3) txt(p, `${pad(h)}:00`, x0 + (h / 24) * (x1 - x0), y0 + 26, 14, K.faint, { a: "center" });
  ([[K.cyan, "ACTUAL"], [K.faint, "FORECAST"], ["#2c3a4c", "YESTERDAY"]] as const).forEach(([cc, l], i) => { p.c.fillStyle = cc; p.c.fillRect(p.W - 470 + i * 150, 372, 22, 5); txt(p, l, p.W - 440 + i * 150, 376, 14, K.dim); });
}

/* ───────────────────────────────────── comms ───────────────────────────────────── */

function comms(p: P) {
  const { c, W, H } = p;
  c.fillStyle = "#05070b"; c.fillRect(0, 0, W, H);
  txt(p, "DISPATCH COMMS", 28, 42, 26, K.text, { w: 600 }); txt(p, clock(), W - 28, 42, 24, K.text, { a: "right", w: 600 });
  const s = 161 + Math.floor(p.t);
  const b = [["CREW 12", `ON CALL ${pad(Math.floor(s / 60))}:${pad(s % 60)}`, K.green], ["CREW 7", "RADIO CH 3", K.cyan], ["SUB NORTH", "RINGDOWN", K.text], ["TRANSMISSION DESK", "HOTLINE", K.text],
    ["TROUBLE DESK", `QUEUE ${3 + (Math.floor(p.t / 7) % 3)}`, K.amber], ["EMERGENCY SERVICES", "LIAISON", K.text], ["CREW 9", "RADIO CH 3", K.cyan], ["DUTY MANAGER", "MOBILE", K.text],
    ["GENERATION DESK", "HOTLINE", K.text], ["SWITCHING DESK", "INTERCOM", K.text], ["HOLD", "", K.faint], ["RELEASE", "", K.red]];
  const cw = (W - 56 - 42) / 4, ch = (H - 110 - 24) / 3;
  b.forEach((x, i) => {
    const bx = 28 + (i % 4) * (cw + 14), by = 86 + Math.floor(i / 4) * (ch + 12);
    const ring = i === 4 && Math.sin(p.t * 6) > 0;
    box(p, bx, by, cw, ch, i === 0 ? "#0b2318" : ring ? "#2a1e08" : K.panel, x[2], 12);
    txt(p, x[0], bx + cw / 2, by + ch / 2 - 14, 22, K.text, { a: "center", w: 600 }); txt(p, x[1], bx + cw / 2, by + ch / 2 + 22, 17, x[2], { a: "center" });
    if (i === 0) for (let k = 0; k < 14; k++) { const hh = 6 + Math.abs(Math.sin(p.t * 9 + k * 1.3)) * 20; c.fillStyle = K.green; c.fillRect(bx + cw / 2 - 66 + k * 9.6, by + ch - 20 - hh / 2, 5, hh); }
  });
}

/* ─────────────────────────────────── video wall ─────────────────────────────────── */

function wall(p: P) {
  const { c, W, H } = p, T = p.mode === "transmission";
  c.fillStyle = "#030508"; c.fillRect(0, 0, W, H);
  const lw = W * 0.2, f = 60 + wob(p.t * 0.6, 4, 0.016);
  box(p, 16, 16, lw - 26, H * 0.31, "#070b11", K.line, 4);
  txt(p, clock(), 40, 76, 76, K.text, { w: 600 });
  txt(p, new Date().toDateString().toUpperCase(), 44, 138, 24, K.dim);
  txt(p, `${f.toFixed(3)} Hz`, 40, 214, 62, K.green, { w: 600 });
  txt(p, T ? `LOAD ${(8412 + wob(p.t * 0.4, 1, 9)).toFixed(0)} MW` : `LOAD ${(1286 + wob(p.t * 0.4, 1, 2)).toFixed(0)} MW`, 44, 276, 30, K.dim);
  // weather radar: drifting cells
  box(p, 16, H * 0.34, lw - 26, H * 0.31, "#070b11", K.line, 4);
  txt(p, "WEATHER RADAR · 120 km", 40, H * 0.34 + 32, 22, K.dim);
  const r = rng(4); c.save(); c.beginPath(); c.rect(22, H * 0.34 + 54, lw - 38, H * 0.31 - 62); c.clip();
  for (let i = 0; i < 30; i++) { const cx = ((r() * lw + p.t * 9) % (lw + 80)) - 30, cy = H * 0.34 + 70 + r() * (H * 0.22); c.fillStyle = ["rgba(47,208,138,0.25)", "rgba(242,223,74,0.22)", "rgba(242,80,76,0.24)"][i % 3]; c.beginPath(); c.ellipse(cx, cy, 30 + r() * 70, 20 + r() * 44, r() * 3, 0, 7); c.fill(); }
  const sw = (p.t * 0.9) % (Math.PI * 2), rcx = lw / 2, rcy = H * 0.34 + 60 + (H * 0.31 - 70) / 2;
  ln(p, [[rcx, rcy], [rcx + Math.cos(sw) * 400, rcy + Math.sin(sw) * 400]], "rgba(47,208,138,0.5)", 3); c.restore();
  box(p, 16, H * 0.68, lw - 26, H * 0.32 - 16, "#070b11", K.line, 4);
  txt(p, T ? "FORCED OUTAGES" : "CUSTOMERS OUT", 40, H * 0.68 + 34, 22, K.dim);
  txt(p, T ? "1" : (2113 - (Math.floor(p.t / 6) % 40)).toLocaleString("en-US"), 40, H * 0.68 + 112, 92, T ? K.red : K.amber, { w: 600, f: "sans" });
  txt(p, T ? "N-1 SECURE · ACE WITHIN L10" : "6 ACTIVE OUTAGES · 5 CREWS", 44, H * 0.68 + 186, 24, T ? K.green : K.dim);
  txt(p, T ? "RESERVE 1,194 MW" : "SAIDI YTD 78.4 MIN", 44, H * 0.68 + 228, 24, K.dim);
  const x0 = lw + 8, tk = 62;
  if (T) {
    const sw2 = (W - x0 - 30) / 3;
    ["PINE RIDGE 345", "SUMMIT 345", "BAYSIDE 345"].forEach((n, i) => { txt(p, n, x0 + 20 + i * sw2, 40, 26, K.text, { w: 600 }); stationOneLine(p, x0 + 20 + i * sw2, 70, sw2 - 50, H - 170 - tk, 30 + i, true); });
  } else {
    const subs = ["SUB NORTH", "SUB EAST", "SUB HARBOR", "SUB MESA", "SUB WEST", "SUB DELTA"], sw2 = (W - x0 - 30) / subs.length;
    subs.forEach((n, i) => subOneLine(p, x0 + 20 + i * sw2, 26, sw2 - 26, H - 90 - tk, n, 40 + i, i === 0, true));
  }
  // event ticker
  c.fillStyle = "#0a0f16"; c.fillRect(x0, H - tk, W - x0, tk); c.fillStyle = K.amber; c.fillRect(x0, H - tk, W - x0, 3);
  const msg = T ? "LINE 3412 PINE RIDGE–MESA TRIPPED · RELAY 21 ZONE 1 · N-1 SECURE · LINE 1207 AT 104 % OF RATE A · REDISPATCH 40 MW REQUESTED    •    "
    : "FDR-2207 LOCKOUT · 1,840 CUSTOMERS · FLISR PLAN SO-5521 IN PROGRESS · CREW 12 DISPATCHED · ETR 15:10    •    PV HIGH VOLTAGE FDR-3302 · VVO ADJUSTING    •    ";
  c.save(); c.beginPath(); c.rect(x0, H - tk, W - x0, tk); c.clip();
  c.font = `600 30px ${p.mono}`; const mw = c.measureText(msg).width; const off = (p.t * 110) % mw;
  for (let x = x0 - off; x < W; x += mw) txt(p, msg, x, H - tk / 2 + 2, 30, K.amber, { w: 600 });
  c.restore();
  // tile seams
  c.strokeStyle = "#000"; c.lineWidth = 6;
  for (let i = 1; i < 10; i++) { c.beginPath(); c.moveTo((W / 10) * i, 0); c.lineTo((W / 10) * i, H); c.stroke(); }
  for (let j = 1; j < 3; j++) { c.beginPath(); c.moveTo(0, (H / 3) * j); c.lineTo(W, (H / 3) * j); c.stroke(); }
}

const PAINT: Record<ScreenId, (p: P) => void> = { alarms, smart, oms, schematic, geo, incidents, overview, comms, wall };
export const SIZE: Record<ScreenId, [number, number]> = {
  alarms: [1600, 900], smart: [1600, 900], oms: [1600, 900], schematic: [1600, 900], geo: [1600, 900],
  incidents: [1600, 900], overview: [1600, 900], comms: [1200, 800], wall: [4096, 1024],
};

export function paintScreen(id: ScreenId, mode: Mode, canvas: HTMLCanvasElement, mono: string, sans: string, t = 0, maps: Maps = {}) {
  const [W, H] = SIZE[id];
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  const c = canvas.getContext("2d");
  if (!c) return;
  PAINT[id]({ c, W, H, mono, sans, mode, t, maps });
}
