"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";

/* ─────────────────────────────────────────────────────────────────────────────
   Self-operating feeder — conceptual simulation.
   The feeder energizes on load, then runs fault → locate → isolate → restore.
   The visitor picks the autonomy level and can strike any section.
   Nothing here is operating data.
   ───────────────────────────────────────────────────────────────────────────── */

type Phase = "boot" | "normal" | "fault" | "located" | "isolated" | "restored" | "repaired";
type Sec = "A" | "B" | "C" | "D";
const LOOP: Phase[] = ["normal", "fault", "located", "isolated", "restored", "repaired"];
const BASE_MS: Record<Phase, number> = {
  boot: 380, normal: 4200, fault: 1700, located: 2600, isolated: 2100, restored: 4800, repaired: 1900,
};

export const LEVELS = [
  { id: 0, name: "Manual", line: "Paper maps, phone calls and truck rolls.", restore: "~90 min", pace: 1.75, vvo: "VVO off" },
  { id: 1, name: "Visible", line: "A validated model and telemetry you can trust.", restore: "~45 min", pace: 1.45, vvo: "VVO off" },
  { id: 2, name: "Advised", line: "Applications recommend. Operators act.", restore: "~15 min", pace: 1.1, vvo: "VVO advisory" },
  { id: 3, name: "Supervised", line: "Closed loop, with operator consent.", restore: "~3 min", pace: 0.8, vvo: "VVO closed loop" },
  { id: 4, name: "Self-operating", line: "Isolates, restores and optimizes inside guardrails.", restore: "< 1 min", pace: 0.5, vvo: "VVO closed loop" },
] as const;

const SECS: Sec[] = ["A", "B", "C", "D"];
const CUST: Record<Sec, number> = { A: 640, B: 530, C: 410, D: 260 };
const TOTAL = 1840;
const BOUNDS: Record<Sec, [string, string]> = {
  A: ["CB-2214", "S1"], B: ["S1", "S2"], C: ["S2", "S3"], D: ["S3", "TIE-31"],
};

const CLOCK: Record<Phase, string[]> = {
  boot: ["T−00:05", "T−00:05", "T−00:05", "T−00:05", "T−00:05"],
  normal: ["T+00:00", "T+00:00", "T+00:00", "T+00:00", "T+00:00"],
  fault: ["T+00:00", "T+00:00", "T+00:00", "T+00:00", "T+00:00"],
  located: ["T+38:00", "T+21:00", "T+04:00", "T+00:40", "T+00:12"],
  isolated: ["T+71:00", "T+36:00", "T+11:00", "T+02:10", "T+00:31"],
  restored: ["T+90:00", "T+45:00", "T+15:00", "T+03:00", "T+00:52"],
  repaired: ["T+3 h", "T+3 h", "T+3 h", "T+3 h", "T+3 h"],
};

function logLine(p: Phase, level: number, f: Sec): string {
  const [a, b] = BOUNDS[f];
  const n = (TOTAL - CUST[f]).toLocaleString("en-US");
  switch (p) {
    case "boot": return "";
    case "normal": return "Feeder FDR-2214 in normal configuration";
    case "fault": return `FAULT phase-to-ground on section ${f} · CB-2214 tripped · 1,840 customers out`;
    case "located": return [
      "Outage calls arriving · crew dispatched to patrol the line",
      `Fault indicators report · operator traces section ${f} on the model`,
      `FLISR recommends: isolate between ${a} and ${b}, back-feed the rest`,
      "FLISR plan ready · waiting for operator confirmation",
      `FLISR located the fault between ${a} and ${b}`,
    ][level];
    case "isolated": return [
      `Crew isolates section ${f} by hand`,
      `Operator isolates section ${f} by remote control`,
      "Operator executes the recommended switching plan",
      `Operator confirmed · section ${f} isolated`,
      `Section ${f} isolated automatically`,
    ][level];
    case "restored": return `Service restored around section ${f} · ${n} of 1,840 customers back`;
    case "repaired": return `Section ${f} repaired · feeder returned to normal configuration`;
  }
}

const C = {
  live: "#22d3ee", bright: "#7eeaf8", dead: "#3a4556", fault: "#f5a524",
  ok: "#34d399", steel: "#e8ecf2", silver: "#8b98ab", slate: "#5f6b7c", line: "#28313f",
};

const Y = 150;
const X = { sub: 62, cb: 150, s1: 400, s2: 650, s3: 900, tie: 1086, alt: 1150 };
const SPAN: Record<Sec, [number, number]> = {
  A: [X.cb, X.s1], B: [X.s1, X.s2], C: [X.s2, X.s3], D: [X.s3, X.tie],
};

export default function FeederSim({
  level, onLevel,
}: {
  level: number;
  onLevel: (n: number) => void;
}) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("boot");
  const [boot, setBoot] = useState(0);
  const [faultSec, setFaultSec] = useState<Sec>("B");
  const [hover, setHover] = useState<Sec | null>(null);
  const [touched, setTouched] = useState(false);
  const [log, setLog] = useState<{ t: string; m: string; p: Phase }[]>([]);
  const shown: Phase = reduced ? "restored" : phase;

  const push = useCallback((p: Phase, lvl: number, f: Sec) => {
    const m = logLine(p, lvl, f);
    if (m) setLog((l) => [...l.slice(-4), { t: CLOCK[p][lvl], m, p }]);
  }, []);

  // one timer drives the whole loop
  useEffect(() => {
    if (reduced) return;
    if (phase === "boot") {
      const id = setTimeout(() => {
        if (boot >= 4) { setPhase("normal"); push("normal", level, faultSec); } else setBoot((b) => b + 1);
      }, BASE_MS.boot);
      return () => clearTimeout(id);
    }
    const hold = phase === "normal" || phase === "restored" ? 1 : LEVELS[level].pace;
    const id = setTimeout(() => {
      const next = LOOP[(LOOP.indexOf(phase) + 1) % LOOP.length];
      setPhase(next);
      push(next, level, faultSec);
    }, BASE_MS[phase] * hold);
    return () => clearTimeout(id);
  }, [phase, boot, level, faultSec, reduced, push]);

  const strike = (s: Sec) => {
    if (reduced) { setFaultSec(s); return; }
    setTouched(true);
    setFaultSec(s);
    setBoot(4);
    setLog([]);
    setPhase("fault");
    push("fault", level, s);
  };

  const pickLevel = (n: number) => {
    onLevel(n);
    if (reduced || phase === "boot") return;
    setLog([]);
    setPhase("normal");
    push("normal", n, faultSec);
  };

  const st = useMemo(() => {
    const fi = SECS.indexOf(faultSec);
    const dead = shown === "fault" || shown === "located" || shown === "isolated";
    const split = shown === "restored";
    const cut = shown === "isolated" || split;
    const live = (s: Sec) => {
      const i = SECS.indexOf(s);
      if (shown === "boot") return i < boot;
      if (dead) return false;
      return split ? i !== fi : true;
    };
    return {
      live,
      rev: (s: Sec) => split && SECS.indexOf(s) > fi,
      faulted: (s: Sec) => (dead || split) && s === faultSec,
      cb: shown === "boot" ? boot > 0 : !dead && !(split && fi === 0),
      s1: !(cut && (fi === 0 || fi === 1)),
      s2: !(cut && (fi === 1 || fi === 2)),
      s3: !(cut && (fi === 2 || fi === 3)),
      tie: split && fi !== 3,
      hunting: shown === "located",
      dead, split,
    };
  }, [shown, boot, faultSec]);

  const hunt = (name: string) => st.hunting && BOUNDS[faultSec].includes(name);

  const seg = (s: Sec) => {
    const [x1, x2] = SPAN[s];
    const on = st.live(s), fault = st.faulted(s);
    return (
      <g key={s}>
        {on && !fault && <line x1={x1} y1={Y} x2={x2} y2={Y} stroke={C.live} strokeWidth={9} opacity={0.22} filter="url(#fs-glow)" />}
        <line x1={x1} y1={Y} x2={x2} y2={Y} stroke={fault ? C.fault : on ? C.live : C.dead}
          strokeWidth={3.2} opacity={on || fault ? 0.95 : 0.8} className={fault ? "fault-pulse" : undefined}
          style={{ transition: "stroke 350ms ease" }} />
        {on && !fault && (
          <line x1={x1} y1={Y} x2={x2} y2={Y} stroke={C.bright} strokeWidth={3.2} className={st.rev(s) ? "flow flow-rev" : "flow"} />
        )}
      </g>
    );
  };

  const lateral = (s: Sec, x: number, up: boolean, label: string, sub: string, kind: "home" | "biz" | "der" | "dc") => {
    const on = st.live(s);
    const y2 = up ? Y - 72 : Y + 72;
    const ly = up ? y2 - 30 : y2 + 30;
    const col = on ? C.live : C.dead;
    return (
      <g>
        <line x1={x} y1={Y} x2={x} y2={y2} stroke={col} strokeWidth={2} opacity={0.9} style={{ transition: "stroke 350ms ease" }} />
        {on && <line x1={x} y1={Y} x2={x} y2={y2} stroke={C.bright} strokeWidth={2} className={up ? "flow flow-rev" : "flow"} />}
        <circle cx={x} cy={Y} r={3.5} fill={on ? C.bright : C.dead} />
        <g transform={`translate(${x},${y2})`} stroke={on ? C.steel : C.slate} fill="none" strokeWidth={1.6} style={{ transition: "stroke 350ms ease" }}>
          {kind === "home" && <path d="M-11 6 L-11 -3 L0 -12 L11 -3 L11 6 Z" />}
          {kind === "biz" && <path d="M-12 8 L-12 -10 L2 -10 L2 8 M2 -2 L12 -2 L12 8 M-7 -4 h4 M-7 2 h4" />}
          {kind === "der" && (<><path d="M-14 6 L-8 -8 L10 -8 L4 6 Z M-4 -8 L-10 6 M3 -8 L-3 6" /><rect x={12} y={-6} width={10} height={12} rx={2} /></>)}
          {kind === "dc" && (<><rect x={-13} y={-10} width={26} height={20} rx={3} /><path d="M-8 -4 h16 M-8 1 h16 M-8 6 h16" /></>)}
        </g>
        <text x={x} y={ly} textAnchor="middle" className="font-mono" fontSize={11} letterSpacing="0.08em" fill={on ? C.steel : C.slate}>{label}</text>
        <text x={x} y={ly + 14} textAnchor="middle" className="font-mono" fontSize={9.5} letterSpacing="0.06em" fill={C.slate}>{sub}</text>
      </g>
    );
  };

  const sw = (x: number, closed: boolean, label: string, tie = false) => {
    const col = tie ? C.ok : closed ? C.live : C.fault;
    return (
      <g>
        <rect x={x - 9} y={Y - 9} width={18} height={18} rx={2} fill="#07090c" />
        <rect x={x - 8} y={Y - 8} width={16} height={16} rx={2}
          fill={closed ? col : "#07090c"} stroke={col} strokeWidth={2}
          className={hunt(label) ? "fault-pulse" : undefined} style={{ transition: "fill 250ms ease, stroke 250ms ease" }} />
        {!closed && <line x1={x - 5} y1={Y + 5} x2={x + 5} y2={Y - 5} stroke={col} strokeWidth={2} />}
        <text x={x} y={Y + 30} textAnchor="middle" className="font-mono" fontSize={10.5} letterSpacing="0.1em" fill={C.silver}>{label}</text>
        <text x={x} y={Y + 43} textAnchor="middle" className="font-mono" fontSize={9} letterSpacing="0.1em" fill={closed ? C.slate : col}>
          {closed ? "CLOSED" : "OPEN"}
        </text>
      </g>
    );
  };

  // voltage profile along the feeder (per-unit), flatter once VVO is in the loop
  const flat = level >= 3 ? 0.012 : level === 2 ? 0.03 : 0.07;
  const volts = Array.from({ length: 16 }, (_, i) => 1.035 - flat * (i / 15) * 1.25 + (level >= 3 ? Math.sin(i) * 0.002 : 0));
  const vx = (i: number) => 160 + (i * (1080 - 160)) / 15;
  const vy = (v: number) => 322 - (v - 0.94) * 380;
  const secAt = (x: number): Sec => (x < X.s1 ? "A" : x < X.s2 ? "B" : x < X.s3 ? "C" : "D");

  const status =
    shown === "boot" ? { t: "ENERGIZING", c: C.live }
    : shown === "normal" ? { t: "NORMAL", c: C.ok }
    : shown === "restored" ? { t: `RESTORED AROUND SECTION ${faultSec}`, c: C.ok }
    : shown === "repaired" ? { t: "RETURNING TO NORMAL", c: C.live }
    : { t: shown === "fault" ? `FAULT · SECTION ${faultSec}` : shown === "located" ? "LOCATING" : "ISOLATING", c: C.fault };

  const fx = (SPAN[faultSec][0] + SPAN[faultSec][1]) / 2 + 65;

  return (
    <div className="relative">
      {/* console header */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-ink-700/70 px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full" style={{ background: status.c, boxShadow: `0 0 10px ${status.c}` }} />
          <span className="font-mono text-[11px] uppercase tracking-wider2 text-steel-200">
            FDR-2214 · 12.47 kV · <span style={{ color: status.c }}>{status.t}</span>
          </span>
        </div>
        <div className="flex items-center gap-5 font-mono text-[10px] uppercase tracking-wider2">
          <span className="tabular-nums text-steel-200">{CLOCK[shown][level]}</span>
          <span className="hidden text-steel-400/70 md:inline">Simulated feeder · illustrative timings · not operating data</span>
        </div>
      </div>

      {/* one-line diagram */}
      <div className="overflow-x-auto">
        <svg viewBox="0 0 1200 350" className="block h-auto w-full min-w-[760px]" role="img"
          aria-label="Animated one-line diagram of a distribution feeder that detects a fault, isolates it and restores service">
          <defs>
            <filter id="fs-glow" x="-10%" y="-400%" width="120%" height="900%"><feGaussianBlur stdDeviation="5" /></filter>
          </defs>

          {/* substation */}
          <g>
            <rect x={X.sub - 34} y={Y - 34} width={68} height={68} rx={8} fill="#0b0e13" stroke={C.line} strokeWidth={1.5} />
            <circle cx={X.sub - 7} cy={Y} r={11} fill="none" stroke={C.live} strokeWidth={2} />
            <circle cx={X.sub + 7} cy={Y} r={11} fill="none" stroke={C.live} strokeWidth={2} />
            <text x={X.sub} y={Y + 54} textAnchor="middle" className="font-mono" fontSize={10.5} letterSpacing="0.1em" fill={C.silver}>SUBSTATION</text>
          </g>
          <line x1={X.sub + 34} y1={Y} x2={X.cb} y2={Y} stroke={C.live} strokeWidth={3.2} />

          {SECS.map(seg)}

          {/* alternate source */}
          <line x1={X.tie} y1={Y} x2={X.alt} y2={Y} stroke={C.ok} strokeWidth={3.2} opacity={0.85} />
          <text x={X.alt - 6} y={Y - 22} textAnchor="end" className="font-mono" fontSize={10} letterSpacing="0.1em" fill={C.silver}>ALT SOURCE</text>
          <text x={X.alt - 6} y={Y - 9} textAnchor="end" className="font-mono" fontSize={9} letterSpacing="0.1em" fill={C.slate}>FDR-2231</text>

          {lateral("A", 275, false, "RESIDENTIAL", "640 customers", "home")}
          {lateral("B", 525, true, "COMMERCIAL", "530 customers", "biz")}
          {lateral("C", 775, false, "SOLAR + BESS", "410 customers · 4 MW", "der")}
          {lateral("D", 993, true, "DATA CENTER", "260 customers · flexible", "dc")}

          {/* section labels + strike targets */}
          {SECS.map((s) => {
            const [x1, x2] = SPAN[s];
            const hot = hover === s;
            return (
              <g key={s} role="button" tabIndex={0} aria-label={`Strike a fault on section ${s}`}
                onClick={() => strike(s)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); strike(s); } }}
                onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(s)} onBlur={() => setHover(null)}
                className="cursor-pointer focus:outline-none">
                <rect x={x1 + 12} y={Y - 26} width={x2 - x1 - 24} height={52} rx={6}
                  fill={hot ? "rgba(245,165,36,0.07)" : "transparent"} stroke={hot ? C.fault : "transparent"} strokeDasharray="3 5" />
                <text x={(x1 + x2) / 2 + 30} y={Y - 12} className="font-mono" fontSize={10} letterSpacing="0.14em" fill={hot ? C.fault : C.slate}>
                  SEC {s}{hot ? " · STRIKE" : ""}
                </text>
              </g>
            );
          })}

          {/* fault marker */}
          {(st.dead || st.split) && (
            <g transform={`translate(${fx},${Y})`} className="fault-pulse" pointerEvents="none">
              <circle r={17} fill="none" stroke={C.fault} strokeWidth={1.5} opacity={0.6} />
              <path d="M3 -13 L-6 2 L1 2 L-3 13 L7 -3 L0 -3 Z" fill={C.fault} />
            </g>
          )}
          {shown === "fault" && (
            <circle cx={fx} cy={Y} r={18} fill="none" stroke={C.fault} strokeWidth={2} className="fault-ring" pointerEvents="none" />
          )}

          {sw(X.cb, st.cb, "CB-2214")}
          {sw(X.s1, st.s1, "S1")}
          {sw(X.s2, st.s2, "S2")}
          {sw(X.s3, st.s3, "S3")}
          {sw(X.tie, st.tie, "TIE-31", true)}

          {/* voltage profile */}
          <g>
            <text x={62} y={300} className="font-mono" fontSize={9.5} letterSpacing="0.12em" fill={C.slate}>VOLTAGE</text>
            <text x={62} y={313} className="font-mono" fontSize={9.5} letterSpacing="0.12em" fill={C.slate}>PROFILE · pu</text>
            <line x1={160} y1={vy(1.05)} x2={1080} y2={vy(1.05)} stroke={C.line} strokeDasharray="3 6" />
            <line x1={160} y1={vy(0.95)} x2={1080} y2={vy(0.95)} stroke={C.line} strokeDasharray="3 6" />
            <text x={1090} y={vy(1.05) + 3} className="font-mono" fontSize={9} fill={C.slate}>1.05</text>
            <text x={1090} y={vy(0.95) + 3} className="font-mono" fontSize={9} fill={C.slate}>0.95</text>
            {volts.map((v, i) => {
              const on = st.live(secAt(vx(i)));
              return (
                <line key={i} x1={vx(i)} x2={vx(i)} y1={vy(0.95)} y2={on ? vy(v) : vy(0.95) - 2}
                  stroke={on ? C.live : C.dead} strokeWidth={5} strokeLinecap="round"
                  opacity={on ? 0.75 : 0.5} style={{ transition: "all 600ms ease" }} />
              );
            })}
            <text x={1150} y={vy(1.0) + 3} textAnchor="end" className="font-mono" fontSize={9.5} letterSpacing="0.1em"
              fill={level >= 2 ? C.ok : C.slate}>{LEVELS[level].vvo.toUpperCase()}</text>
          </g>
        </svg>
      </div>

      {/* controls + log */}
      <div className="grid gap-0 border-t border-ink-700/70 lg:grid-cols-[1.15fr_1fr]">
        <div className="p-4 md:p-6">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[10px] uppercase tracking-wider2 text-steel-400">Autonomy level</p>
            <p className={`font-mono text-[10px] uppercase tracking-wider2 transition-colors ${touched ? "text-steel-400/70" : "text-amberx"}`}>
              Click any section of the feeder to strike it
            </p>
          </div>
          <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Autonomy level">
            {LEVELS.map((l) => {
              const on = l.id === level;
              return (
                <button key={l.id} role="radio" aria-checked={on} onClick={() => pickLevel(l.id)}
                  className={`rounded-md border px-1.5 py-2.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyanx-500 md:px-3 ${
                    on ? "border-cyanx-500 bg-cyanx-500/10" : "border-ink-600 bg-ink-900/60 hover:border-steel-400"}`}>
                  <span className={`block font-mono text-[11px] tracking-wider2 ${on ? "text-cyanx-500" : "text-steel-400"}`}>L{l.id}</span>
                  <span className={`mt-0.5 hidden text-[13px] font-medium leading-tight sm:block ${on ? "text-steel-100" : "text-steel-300"}`}>{l.name}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-sm text-sm leading-relaxed text-steel-300">
              <span className="font-medium text-steel-100">{LEVELS[level].name}.</span> {LEVELS[level].line}
            </p>
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase tracking-wider2 text-steel-400">Healthy sections restored in</p>
              <p key={level} className="tick-in font-display text-3xl font-semibold tracking-tight text-steel-100 md:text-4xl">
                {LEVELS[level].restore}
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-ink-700/70 bg-ink-950/60 p-4 font-mono text-[11.5px] leading-relaxed md:p-6 lg:border-l lg:border-t-0" aria-live="polite">
          <p className="mb-2 text-[10px] uppercase tracking-wider2 text-steel-400">Event log</p>
          <ul className="min-h-[108px] space-y-1.5">
            {(reduced
              ? [{ t: CLOCK.restored[level], m: logLine("restored", level, faultSec), p: "restored" as Phase }]
              : log
            ).map((e, i, a) => (
              <li key={`${e.t}-${e.p}-${e.m.length}`} className="log-in flex gap-3" style={{ opacity: 0.45 + (0.55 * (i + 1)) / a.length }}>
                <span className="shrink-0 tabular-nums text-ink-500">{e.t}</span>
                <span className={e.p === "fault" ? "text-amberx" : e.p === "restored" ? "text-greenx" : "text-steel-200"}>{e.m}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
