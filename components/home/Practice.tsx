"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { LEVELS } from "./FeederSim";
import { Online, SectionHead, WRAP } from "./Energize";
import { ContactButton } from "./ContactModal";

const CY = "#22d3ee", BR = "#7eeaf8", SL = "#5f6b7c", ST = "#e8ecf2", AM = "#f5a524", GR = "#34d399", LN = "#28313f";

/* ───────────────────────────── What we implement ───────────────────────────── */

/** Small live instruments, one per practice — each drawn from that system's own world. */
function Glyph({ kind }: { kind: string }) {
  const common = { viewBox: "0 0 150 56", className: "h-14 w-[150px]", "aria-hidden": true } as const;
  switch (kind) {
    case "ADMS":
      return (
        <svg {...common}>
          <line x1={4} y1={28} x2={146} y2={28} stroke={CY} strokeWidth={2} />
          <line x1={4} y1={28} x2={146} y2={28} stroke={BR} strokeWidth={2} className="flow" />
          {[38, 112].map((x) => <rect key={x} x={x - 5} y={23} width={10} height={10} rx={1.5} fill={CY} />)}
          <rect x={70} y={23} width={10} height={10} rx={1.5} fill="#07090c" stroke={AM} strokeWidth={2} className="glyph-toggle" />
        </svg>
      );
    case "DERMS":
      return (
        <svg {...common}>
          <line x1={4} y1={48} x2={146} y2={48} stroke={LN} />
          <path id="der-curve" d="M6 48 C 40 48, 50 8, 75 8 S 110 48, 144 48" fill="none" stroke={CY} strokeWidth={2} />
          <circle r={3.5} fill={BR}><animateMotion dur="5s" repeatCount="indefinite" path="M6 48 C 40 48, 50 8, 75 8 S 110 48, 144 48" /></circle>
        </svg>
      );
    case "EMS · SCADA":
      return (
        <svg {...common}>
          <line x1={4} y1={28} x2={146} y2={28} stroke={LN} strokeDasharray="2 5" />
          <path d="M4 28 q 9 -18 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 16 0" fill="none" stroke={CY} strokeWidth={2} className="glyph-trace" />
        </svg>
      );
    case "BTM":
      return (
        <svg {...common}>
          <line x1={4} y1={28} x2={52} y2={28} stroke={SL} strokeWidth={2} strokeDasharray="4 5" />
          <rect x={56} y={21} width={14} height={14} fill="none" stroke={ST} strokeWidth={2} />
          <line x1={59} y1={32} x2={67} y2={24} stroke={ST} strokeWidth={2} />
          <line x1={74} y1={28} x2={146} y2={28} stroke={CY} strokeWidth={3} />
          <line x1={74} y1={28} x2={146} y2={28} stroke={BR} strokeWidth={3} className="flow" />
        </svg>
      );
    case "AI":
      return (
        <svg {...common}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={10 + i * 19} y={8} width={11} height={40} rx={2} fill={i === 4 ? AM : CY} opacity={0.85}
              className="glyph-bar" style={{ animationDelay: `${i * 0.21}s` }} />
          ))}
        </svg>
      );
    case "ECC":
      return (
        <svg {...common}>
          <rect x={4} y={14} width={34} height={28} rx={4} fill="none" stroke={CY} strokeWidth={2} />
          <rect x={112} y={14} width={34} height={28} rx={4} fill="none" stroke={CY} strokeWidth={2} />
          <text x={21} y={32} textAnchor="middle" className="font-mono" fontSize={10} fill={CY}>A</text>
          <text x={129} y={32} textAnchor="middle" className="font-mono" fontSize={10} fill={CY}>B</text>
          <line x1={40} y1={28} x2={110} y2={28} stroke={CY} strokeWidth={2} />
          <line x1={40} y1={28} x2={110} y2={28} stroke={BR} strokeWidth={2} className="flow" />
          <text x={75} y={20} textAnchor="middle" className="font-mono" fontSize={9} fill={SL}>AGC · ITS</text>
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x={4} y={8} width={142} height={40} rx={5} fill="none" stroke={LN} />
          <text x={14} y={33} className="font-mono" fontSize={13} fill={CY}>{"> run lab"}</text>
          <rect x={92} y={21} width={8} height={15} fill={BR} className="glyph-cursor" />
        </svg>
      );
  }
}

const PRACTICE = [
  {
    tag: "ADMS",
    title: "Advanced distribution management",
    body: "From network model build to go-live: SCADA, DMS and OMS integration, switching, FLISR and Volt-VAR optimization, configured, tested and tuned until operators trust them. Already running a legacy DMS or OMS? We plan and run the migration.",
    items: ["Network model build and validation", "FLISR and VVO configuration", "Legacy DMS and OMS migration", "Commissioning plan, FAT, SAT and cutover", "Simulator-based operator training"],
  },
  {
    tag: "DERMS",
    title: "Distributed energy resources",
    body: "Register, forecast and dispatch DER and flexible load, with hosting capacity and constraint management that still hold when the feeder is under stress.",
    items: ["DER registry and telemetry", "Hosting capacity", "Constraint and dispatch logic", "Flexible load, including data centers"],
  },
  {
    tag: "EMS · SCADA",
    title: "Energy management and control rooms",
    body: "Generation and transmission control, alarm philosophy and control-room design, for utilities and for private power systems. Control rooms are designed to meet NERC CIP from the first drawing: security perimeters, access control and backup control center. Moving from an old EMS or SCADA? We plan and run the migration and the commissioning.",
    items: ["EMS and SCADA architecture", "Control room design to NERC CIP", "EMS and SCADA migration", "Commissioning plan and cutover", "Alarm philosophy and displays", "Operator readiness"],
    href: "#control-room",
    cta: "See the control room",
  },
  {
    tag: "ECC",
    title: "Energy control center",
    body: "The transmission and generation control center: SCADA and telemetry, one-line diagrams, automatic generation control, interchange scheduling, alarms and power flow. When it is time to replace it, we evaluate the migration across vendors, not just the incumbent's upgrade path.",
    items: ["One-line diagrams", "Digital and analog telemetry", "SCADA", "Automatic Generation Control (AGC)", "Interchange Transaction Scheduler (ITS)", "Alarm application", "Power flow", "ECC migration and vendor evaluation"],
    href: "#control-room",
    cta: "See the control room",
  },
  {
    tag: "BTM",
    title: "Behind-the-meter AI data centers",
    body: "A gigawatt campus is a small utility with one demanding customer. We commission it that way: controls, islanding, interconnection and protection.",
    items: ["EMS and controls philosophy", "Islanding and interconnection studies", "Protection coordination", "Commissioning plan and execution"],
    href: "#btm",
    cta: "See the campus",
  },
  {
    tag: "AI",
    title: "AI software for utility programs",
    body: "GridEpoch is our suite of eleven AI applications, from the first market scan to deployment. GridTuning is the one that works on the feeder itself.",
    items: ["Readiness assessment", "RFP and vendor evaluation", "Proof of performance", "Feeder tuning"],
    href: "#gridepoch",
    cta: "See the suite",
  },
  {
    tag: "ACADEMY",
    title: "Hands-on training",
    body: "Lab-based courses on the platforms your operators and engineers run every day, taught by people who have deployed and operated them.",
    items: ["Schneider Electric track", "GE Vernova track", "OSI (AspenTech) track", "Private utility cohorts"],
  },
];

export function Practice() {
  return (
    <section id="practice" className="relative border-t border-ink-800/60">
      <div className={`${WRAP} py-20 md:py-28`}>
        <SectionHead
          tap="01" tag="What we implement"
          lines={["One team for the control room,", "the feeder and the campus."]}
          sub="Most programs split these between a vendor, an integrator and a consultant. We have deployed and operated the systems ourselves, so the people who configure your platform know what it does at 3 a.m. during a storm."
        />

        <div className="mt-14 border-t border-ink-700/70">
          {PRACTICE.map((p, i) => (
            <Online key={p.tag} delay={i * 0.05}>
              <article className="practice-row group grid gap-4 border-b border-ink-700/70 py-7 md:grid-cols-[150px_1fr] md:gap-8 xl:grid-cols-[150px_1fr_170px]">
                <p className="flex items-center gap-2.5 self-start font-mono text-[12px] uppercase tracking-wider2 text-cyanx-500 md:pt-1.5">
                  <span className="practice-tick h-px w-4 bg-cyanx-500" /> {p.tag}
                </p>
                <div>
                  <h3 className="font-display text-2xl font-medium tracking-tight text-steel-100 md:text-[1.7rem]">{p.title}</h3>
                  <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-steel-400">{p.body}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">
                    {p.items.map((it) => (
                      <li key={it} className="flex items-center gap-1.5 text-[13px] text-steel-300">
                        <span className="h-1 w-1 rounded-full bg-cyanx-500" /> {it}
                      </li>
                    ))}
                  </ul>
                  {p.href && (
                    <a href={p.href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyanx-500 hover:text-cyanx-400">
                      {p.cta} <ArrowDownRight size={15} />
                    </a>
                  )}
                </div>
                <div className="hidden items-center justify-end opacity-60 transition-opacity duration-300 group-hover:opacity-100 xl:flex">
                  <Glyph kind={p.tag} />
                </div>
              </article>
            </Online>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────── GridTuning ───────────────────────────────── */

const STEPS = [
  { what: "Where most feeders start.", changes: ["The model in the ADMS does not match the field.", "Switching happens by phone, with crews on the line."] },
  { what: "Clean and validate the network model against the field.", changes: ["Connectivity, phasing and impedances corrected.", "Telemetry mapped, scaled and trusted."] },
  { what: "Tune device settings and run FLISR and VVO in advisory mode.", changes: ["The applications recommend a plan.", "Operators execute it and compare the result."] },
  { what: "Prove the scenarios, then close the loop with operator consent.", changes: ["The applications act after one confirmation.", "Protection and hosting limits verified per scenario."] },
  { what: "Set the guardrails. Operators supervise by exception.", changes: ["The feeder isolates, restores and regulates voltage on its own.", "People handle the exceptions."] },
];

const CAPS = [
  "Hosting capacity analysis", "Voltage and thermal optimization", "Protection coordination review",
  "Feeder readiness scoring", "Network tuning scenarios", "Upgrade prioritization",
];

const SCORE = [
  { k: "Network model", v: 86 }, { k: "Telemetry", v: 74 }, { k: "Device settings", v: 61 }, { k: "Protection", v: 79 },
];

/** Who is in the loop at each level — the sticky companion to the ladder. */
function LoopDiagram({ level }: { level: number }) {
  const appsOn = level >= 2;
  const sag = [0.075, 0.07, 0.035, 0.014, 0.01][level];
  const pts = Array.from({ length: 13 }, (_, i) => {
    const v = 1.035 - sag * (i / 12) * 1.25;
    return `${52 + i * 38},${352 - (v - 0.94) * 520}`;
  }).join(" ");
  const vy = (v: number) => 352 - (v - 0.94) * 520;
  const box = (x: number, label: string, sub: string, on: boolean, accent = CY) => (
    <g opacity={on ? 1 : 0.38} style={{ transition: "opacity 450ms ease" }}>
      <rect x={x} y={150} width={148} height={62} rx={8} fill="#0b0e13" stroke={on ? accent : LN} strokeWidth={1.6} style={{ transition: "stroke 450ms ease" }} />
      <text x={x + 74} y={177} textAnchor="middle" className="font-mono" fontSize={11.5} letterSpacing="0.1em" fill={ST}>{label}</text>
      <text x={x + 74} y={195} textAnchor="middle" className="font-mono" fontSize={9.5} letterSpacing="0.06em" fill={SL}>{sub}</text>
    </g>
  );
  const sensors = [100, 215, 345, 460];
  return (
    <svg viewBox="0 0 560 380" className="block h-auto w-full" role="img"
      aria-label={`Level ${level}, ${LEVELS[level].name}: who is in the control loop of the feeder`}>
      {/* feeder with telemetry */}
      <line x1={40} y1={72} x2={520} y2={72} stroke={CY} strokeWidth={3} />
      <line x1={40} y1={72} x2={520} y2={72} stroke={BR} strokeWidth={3} className="flow" />
      {[160, 285, 410].map((x) => <rect key={x} x={x - 7} y={65} width={14} height={14} rx={2} fill={CY} />)}
      {sensors.map((x, i) => (
        <g key={x}>
          <line x1={x} y1={72} x2={x} y2={46} stroke={level >= 1 ? CY : LN} strokeWidth={1.4} style={{ transition: "stroke 450ms ease" }} />
          <circle cx={x} cy={40} r={5} fill={level >= 1 ? CY : "#07090c"} stroke={level >= 1 ? CY : SL} strokeWidth={1.6} style={{ transition: "all 450ms ease" }} />
          {level >= 1 && <circle cx={x} cy={40} r={5} fill="none" stroke={CY} className="ping" style={{ animationDelay: `${i * 0.4}s` }} />}
        </g>
      ))}
      <text x={40} y={24} className="font-mono" fontSize={10.5} letterSpacing="0.12em" fill={level >= 1 ? GR : AM} style={{ transition: "fill 450ms ease" }}>
        {level >= 1 ? "MODEL VALIDATED · TELEMETRY LIVE" : "MODEL ≠ FIELD · NO TELEMETRY"}
      </text>

      {/* the loop */}
      {box(30, "APPLICATIONS", "FLISR · VVO", appsOn)}
      {box(206, "OPERATOR", level === 4 ? "by exception" : level === 0 ? "phone + paper" : "control room", true, level === 4 ? SL : ST)}
      {box(382, "FEEDER DEVICES", "switches · regulators", true)}

      {/* apps → operator */}
      <g opacity={level === 2 || level === 3 ? 1 : 0} style={{ transition: "opacity 450ms ease" }}>
        <line x1={178} y1={181} x2={204} y2={181} stroke={CY} strokeWidth={2} strokeDasharray={level === 2 ? "4 4" : undefined} />
        <path d="M199 176 l6 5 l-6 5" fill="none" stroke={CY} strokeWidth={2} />
        <text x={191} y={232} textAnchor="middle" className="font-mono" fontSize={9.5} letterSpacing="0.06em" fill={CY}>
          {level === 2 ? "recommends" : "asks to confirm"}
        </text>
      </g>
      {/* operator → devices */}
      <g opacity={level === 4 ? 0.25 : 1} style={{ transition: "opacity 450ms ease" }}>
        <line x1={354} y1={181} x2={380} y2={181} stroke={ST} strokeWidth={2} strokeDasharray={level === 0 ? "3 5" : undefined} />
        <path d="M375 176 l6 5 l-6 5" fill="none" stroke={ST} strokeWidth={2} />
        <text x={367} y={232} textAnchor="middle" className="font-mono" fontSize={9.5} letterSpacing="0.06em" fill={SL}>
          {level === 0 ? "crew" : level === 1 ? "remote" : level === 4 ? "" : "executes"}
        </text>
      </g>
      {/* apps → devices, direct */}
      <g opacity={level === 4 ? 1 : 0} style={{ transition: "opacity 450ms ease" }}>
        <path d="M104 150 C 104 104, 456 104, 456 146" fill="none" stroke={GR} strokeWidth={2.2} />
        <path d="M104 150 C 104 104, 456 104, 456 146" fill="none" stroke="#b6f5dc" strokeWidth={2.2} className="flow" />
        <path d="M451 141 l5 7 l5 -7" fill="none" stroke={GR} strokeWidth={2.2} />
        <text x={280} y={108} textAnchor="middle" className="font-mono" fontSize={10} letterSpacing="0.1em" fill={GR}>ACTS INSIDE GUARDRAILS</text>
      </g>

      {/* voltage */}
      <text x={40} y={268} className="font-mono" fontSize={9.5} letterSpacing="0.12em" fill={SL}>VOLTAGE ALONG THE FEEDER · pu</text>
      <line x1={52} y1={vy(1.05)} x2={508} y2={vy(1.05)} stroke={LN} strokeDasharray="3 6" />
      <line x1={52} y1={vy(0.95)} x2={508} y2={vy(0.95)} stroke={LN} strokeDasharray="3 6" />
      <rect x={52} y={vy(1.04)} width={456} height={vy(1.015) - vy(1.04)} fill={GR} opacity={level >= 3 ? 0.12 : 0} style={{ transition: "opacity 450ms ease" }} />
      <polyline points={pts} fill="none" stroke={CY} strokeWidth={2.4} strokeLinejoin="round" style={{ transition: "all 600ms ease" }} />
      <text x={516} y={vy(1.05) + 3} className="font-mono" fontSize={9} fill={SL}>1.05</text>
      <text x={516} y={vy(0.95) + 3} className="font-mono" fontSize={9} fill={SL}>0.95</text>
    </svg>
  );
}

function Step({ i, active, onActive }: { i: number; active: boolean; onActive: (n: number) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-46% 0px -46% 0px" });
  useEffect(() => { if (inView) onActive(i); }, [inView, i, onActive]);
  const l = LEVELS[i];
  return (
    <li ref={ref} className={`relative flex gap-5 py-7 transition-opacity duration-500 lg:min-h-[44vh] lg:items-center lg:py-10 ${active ? "opacity-100" : "opacity-35"}`}>
      <span className={`z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border font-mono text-[12px] transition-colors duration-500 ${
        active ? "border-cyanx-500 bg-cyanx-500 text-ink-950" : "border-ink-600 bg-ink-950 text-steel-300"}`}>
        L{l.id}
      </span>
      <div className="flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="font-display text-3xl font-semibold tracking-[-0.02em] text-steel-100 md:text-4xl">{l.name}</h3>
          <span className="font-mono text-[11px] uppercase tracking-wider2 text-steel-400">restores in {l.restore}</span>
        </div>
        <p className="mt-2 max-w-lg text-base leading-relaxed text-steel-300 md:text-lg">{STEPS[i].what}</p>
        <ul className="mt-3 space-y-1">
          {STEPS[i].changes.map((c) => (
            <li key={c} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-steel-400">
              <span className="mt-[9px] h-px w-4 shrink-0 bg-cyanx-500" /> {c}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function GridTuning() {
  const [active, setActive] = useState(0);
  return (
    <section id="gridtuning" className="relative border-t border-ink-800/60 bg-ink-900/40">
      <div className={`${WRAP} py-20 md:py-28`}>
        <SectionHead
          tap="02" tag="GridTuning · GridEpoch suite"
          lines={["From a tuned feeder", <>to a <span className="whitespace-nowrap text-cyanx-500">self-operating</span> one.</>]}
          sub="Advanced applications rarely fail because of the software. They fail on a network model that doesn't match the field and settings nobody tuned. GridTuning is the workspace where we fix both, score each feeder's readiness, and move it up one level at a time."
        />

        <div className="mt-10 grid gap-x-14 lg:mt-6 lg:grid-cols-[1fr_minmax(0,540px)]">
          <div className="sticky top-14 z-20 -mx-4 border-b border-ink-700/70 bg-ink-950/95 px-4 py-3 backdrop-blur lg:order-last lg:top-24 lg:mx-0 lg:h-fit lg:rounded-xl lg:border lg:bg-ink-950/70 lg:p-6">
            <div className="mb-2 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-wider2 lg:mb-4">
              <span className="text-steel-400">Who is in the loop</span>
              <span className="text-cyanx-500">L{active} · {LEVELS[active].name}</span>
            </div>
            <div className="mx-auto max-w-[360px] lg:max-w-none">
              <LoopDiagram level={active} />
            </div>
          </div>

          <ol className="relative">
            <span aria-hidden className="absolute bottom-10 left-[21px] top-10 w-px bg-gradient-to-b from-ink-600 via-cyanx-600 to-cyanx-500" />
            {LEVELS.map((l) => (
              <Step key={l.id} i={l.id} active={active === l.id} onActive={setActive} />
            ))}
          </ol>
        </div>

        <p className="mt-2 font-mono text-[10px] uppercase tracking-wider2 text-steel-400/70">
          Restoration times are illustrative: the same simulated fault as the diagram at the top
        </p>

        <div className="mt-14 grid gap-5 lg:grid-cols-[1fr_1.15fr]">
          <Online className="rounded-xl border border-ink-700/80 bg-ink-950/70 p-6 md:p-8">
            <p className="mb-5 font-mono text-[10px] uppercase tracking-wider2 text-steel-400">What GridTuning does</p>
            <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {CAPS.map((c) => (
                <li key={c} className="flex items-start gap-2.5 text-[15px] text-steel-200">
                  <span className="mt-[10px] h-px w-4 shrink-0 bg-cyanx-500" /> {c}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ContactButton subject="GridTuning demo">Request a GridTuning demo</ContactButton>
              <a href="https://gridepoch.com" target="_blank" rel="noopener noreferrer" className="btn-ghost">
                Open it on gridepoch.com <ArrowUpRight size={15} />
              </a>
            </div>
          </Online>

          <Online delay={0.08} className="rounded-xl border border-ink-700/80 bg-ink-950/70 p-6 md:p-8">
            <div className="mb-5 flex items-baseline justify-between">
              <p className="font-mono text-[10px] uppercase tracking-wider2 text-steel-400">Feeder readiness · example scorecard</p>
              <p className="font-mono text-[10px] uppercase tracking-wider2 text-amberx">Held at L2</p>
            </div>
            <div className="space-y-3.5">
              {SCORE.map((s) => (
                <div key={s.k}>
                  <div className="mb-1 flex justify-between text-[13px]">
                    <span className="text-steel-300">{s.k}</span>
                    <span className="font-mono tabular-nums text-steel-200">{s.v}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-ink-700">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: `${s.v}%` }} viewport={{ once: true }}
                      transition={{ duration: 1.1, ease: [0.2, 0.7, 0.1, 1] }}
                      className={`h-full rounded-full ${s.v < 70 ? "bg-amberx" : "bg-cyanx-500"}`} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[13px] leading-relaxed text-steel-400">
              The lowest score sets the level. Here, device settings hold this feeder at L2 until they are tuned.
            </p>
          </Online>
        </div>
      </div>
    </section>
  );
}
