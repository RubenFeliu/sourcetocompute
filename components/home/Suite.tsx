"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Linkedin, Mail } from "lucide-react";
import { Online, SectionHead, WRAP } from "./Energize";
import { ContactButton } from "./ContactModal";

/* ───────────────────────────────── GridEpoch ───────────────────────────────── */

type App = { name: string; cat: string; stage: string; desc: string; caps: string[] };

const APPS: App[] = [
  { name: "GridIntel", cat: "Business intelligence", stage: "Intelligence", desc: "Business intelligence and market insights for utilities, vendors and smart-grid programs.", caps: ["Utility market intelligence", "Vendor intelligence", "Smart-grid investment tracking", "Territory and service-area visualization", "Competitive positioning", "Executive reports and dashboards"] },
  { name: "GridReady", cat: "Readiness assessment", stage: "Intelligence", desc: "Assesses ADMS and application readiness across data domains, systems and interfaces, and produces a costed remediation roadmap.", caps: ["Assessment modules and questionnaire", "Data domain scoring", "Application readiness review", "Systems and interface inventory", "Findings and risk register", "Remediation roadmap and waves", "Business case output"] },
  { name: "GridReq AI", cat: "Requirements governance", stage: "Requirements", desc: "Builds and governs utility requirements, and maps vendor responses to compliance, evidence, tests and acceptance criteria.", caps: ["Requirement authoring and versioning", "Compliance matrix generation", "Evidence and test-case mapping", "Acceptance criteria tracking", "Traceability to RFP sections", "Requirement reuse library"] },
  { name: "GridEval AI", cat: "RFP evaluation", stage: "Evaluation", desc: "Evaluates RFP responses, scores vendors and supports smart-grid technology selection.", caps: ["RFP response evaluation", "Vendor scoring", "Commercial evaluation", "Technical evaluation", "Risk and clarification tracking", "Reference checks", "Custom evaluation reports"] },
  { name: "GridProof AI", cat: "Proof of performance", stage: "Proof", desc: "Validates vendor claims through scenario testing, simulation and proof-of-performance analysis.", caps: ["Vendor claim validation", "Scenario-based testing", "Simulation support", "Proof-of-performance scoring", "Assumption testing", "Deployment readiness assessment"] },
  { name: "GridFlex Certify", cat: "Flexibility validation", stage: "Proof", desc: "Verifies flexible load, DER and data-center response capabilities for grid support.", caps: ["Flexible load validation", "DER response verification", "Data-center flexibility scoring", "Demand response readiness", "Grid-support capability assessment", "Performance certification workflows"] },
  { name: "GridReg AI", cat: "Regulatory intelligence", stage: "Regulation", desc: "Supports regulatory approval, cost recovery, business cases and rate-case justification.", caps: ["Regulatory justification", "Cost-recovery narratives", "Business case generation", "Benefit-cost analysis", "PUC-ready summaries", "Rate-case support"] },
  { name: "GridSupply AI", cat: "Supply chain intelligence", stage: "Deployment", desc: "Tracks equipment availability, lead times and supply-chain risk for critical grid assets.", caps: ["Transformer and equipment lead-time tracking", "Supplier risk analysis", "Critical asset availability", "Procurement risk scoring", "Schedule impact analysis", "Alternative sourcing insights"] },
  { name: "GridInterop AI", cat: "Interoperability risk", stage: "Deployment", desc: "Assesses interoperability and integration risk across ADMS, DERMS, AMI, SCADA, GIS and CIS.", caps: ["Integration risk scoring", "System compatibility checks", "ADMS / DERMS / AMI / SCADA / GIS / CIS mapping", "Data flow analysis", "Interface dependency tracking", "Interoperability readiness reports"] },
  { name: "GridFail AI", cat: "Failure intelligence", stage: "Deployment", desc: "Captures deployment lessons learned, implementation risks and failure intelligence.", caps: ["Failed deployment analysis", "Lessons-learned database", "Implementation risk patterns", "Vendor performance history", "Risk prevention insights", "Post-project review intelligence"] },
  { name: "GridTuning", cat: "Network tuning", stage: "Deployment", desc: "Feeder tuning and network-readiness workspace for hosting capacity, voltage, thermal and protection optimization.", caps: ["Hosting capacity analysis", "Voltage and thermal optimization", "Protection coordination review", "Feeder readiness scoring", "Network tuning scenarios", "Upgrade prioritization"] },
];

const STAGES = ["Intelligence", "Requirements", "Evaluation", "Proof", "Regulation", "Deployment"];

export function GridEpoch() {
  const [sel, setSel] = useState("GridTuning");
  const app = APPS.find((a) => a.name === sel)!;
  const stageIdx = STAGES.indexOf(app.stage);
  return (
    <section id="gridepoch" className="relative border-t border-ink-800/60">
      <div className={`${WRAP} py-20 md:py-28`}>
        <SectionHead
          tap="03" tag="GridEpoch · utility AI ecosystem"
          lines={["Eleven AI applications.", "One evidence model."]}
          sub="Each application runs on its own and shares what it learns. A finding from the first market scan is still there when you write the requirement, score the vendor, file with the regulator and tune the feeder."
        />

        {/* the evidence line: six stages, applications tapped off each one */}
        <Online className="mt-14">
          <div className="relative">
            <svg aria-hidden className="absolute left-0 top-[5px] hidden h-[3px] w-full lg:block" preserveAspectRatio="none" viewBox="0 0 1000 3">
              <line x1={0} y1={1.5} x2={1000} y2={1.5} stroke="#28313f" strokeWidth={3} />
              <line x1={0} y1={1.5} x2={(1000 * (stageIdx + 0.08)) / 6} y2={1.5} stroke="#22d3ee" strokeWidth={3} style={{ transition: "all 500ms cubic-bezier(.2,.7,.1,1)" }} />
              <line x1={0} y1={1.5} x2={(1000 * (stageIdx + 0.08)) / 6} y2={1.5} stroke="#7eeaf8" strokeWidth={3} className="flow" />
            </svg>
            <ol className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-3">
              {STAGES.map((s, si) => {
                const reached = si <= stageIdx;
                return (
                  <li key={s} className="relative">
                    <span aria-hidden className={`relative z-10 block h-[13px] w-[13px] rounded-full border-2 transition-colors duration-500 ${
                      reached ? "border-cyanx-500 bg-cyanx-500" : "border-ink-500 bg-ink-950"}`} />
                    <p className={`mt-3 font-mono text-[11px] uppercase tracking-wider2 transition-colors duration-500 ${reached ? "text-cyanx-500" : "text-steel-400"}`}>
                      {String(si + 1).padStart(2, "0")} {s}
                    </p>
                    <ul className="mt-3 space-y-1 border-l border-ink-700 pl-0">
                      {APPS.filter((a) => a.stage === s).map((a) => {
                        const on = a.name === sel;
                        return (
                          <li key={a.name}>
                            <button onClick={() => setSel(a.name)} onMouseEnter={() => setSel(a.name)} aria-pressed={on}
                              className={`-ml-px block w-full border-l-2 py-1.5 pl-3 text-left font-display text-[17px] font-medium tracking-tight transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyanx-500 ${
                                on ? "border-cyanx-500 text-cyanx-500" : "border-transparent text-steel-200 hover:text-steel-100"}`}>
                              {a.name}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-10 overflow-hidden rounded-xl border border-ink-700/80 bg-ink-900/60">
            <AnimatePresence mode="wait">
              <motion.div key={app.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                className="grid gap-8 p-6 md:p-10 lg:grid-cols-[1.1fr_1fr]">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider2 text-cyanx-500">{app.cat} · {app.stage} stage</p>
                  <h3 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-steel-100 md:text-6xl">{app.name}</h3>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-steel-300 md:text-lg">{app.desc}</p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <ContactButton subject={`${app.name} demo`}>Request a {app.name} demo</ContactButton>
                    {app.name === "GridTuning"
                      ? <a href="#gridtuning" className="btn-ghost">How we use it on a feeder</a>
                      : <a href="https://gridepoch.com" target="_blank" rel="noopener noreferrer" className="btn-ghost">See it on gridepoch.com <ArrowUpRight size={15} /></a>}
                  </div>
                </div>
                <ul className="grid content-start gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:border-l lg:border-ink-700 lg:pl-8">
                  {app.caps.map((c) => (
                    <li key={c} className="flex items-start gap-2.5 text-[14.5px] leading-snug text-steel-200">
                      <span className="mt-[9px] h-px w-4 shrink-0 bg-cyanx-500" /> {c}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>

          <a href="https://gridepoch.com" target="_blank" rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider2 text-steel-300 transition hover:text-cyanx-500">
            Open the full suite at gridepoch.com <ArrowUpRight size={14} />
          </a>
        </Online>
      </div>
    </section>
  );
}

/* ─────────────────────────── Behind-the-meter campus ─────────────────────────── */

function CampusOneLine() {
  const live = "#22d3ee", bright = "#7eeaf8", steel = "#e8ecf2", slate = "#5f6b7c", silver = "#8b98ab";
  const gens = [{ x: 120, n: "GT-01" }, { x: 250, n: "GT-02" }, { x: 380, n: "BESS" }];
  const loads = [{ x: 150, n: "GPU HALL A", w: 150 }, { x: 345, n: "GPU HALL B", w: 150 }, { x: 510, n: "COOLING", w: 90 }];
  return (
    <svg viewBox="0 0 620 330" className="h-auto w-full" role="img" aria-label="One-line diagram of a behind-the-meter data center campus running islanded from the grid">
      {gens.map((g, i) => (
        <g key={g.n}>
          <text x={g.x} y={22} textAnchor="middle" className="font-mono" fontSize={11} letterSpacing="0.1em" fill={steel}>{g.n}</text>
          {i < 2 ? (
            <><circle cx={g.x} cy={56} r={20} fill="none" stroke={live} strokeWidth={2} />
              <text x={g.x} y={61} textAnchor="middle" className="font-mono" fontSize={14} fill={live}>G</text></>
          ) : (
            <><rect x={g.x - 18} y={40} width={36} height={30} rx={3} fill="none" stroke={live} strokeWidth={2} />
              <path d={`M ${g.x - 8} 51 h16 M ${g.x - 4} 60 h8`} stroke={live} strokeWidth={1.6} /></>
          )}
          <line x1={g.x} y1={76} x2={g.x} y2={150} stroke={live} strokeWidth={2} />
          <line x1={g.x} y1={76} x2={g.x} y2={150} stroke={bright} strokeWidth={2} className="flow" />
        </g>
      ))}
      <text x={540} y={22} textAnchor="middle" className="font-mono" fontSize={10.5} letterSpacing="0.1em" fill={slate}>GRID · 138 kV</text>
      <line x1={540} y1={32} x2={540} y2={102} stroke={slate} strokeWidth={2} strokeDasharray="5 6" />
      <rect x={531} y={102} width={18} height={18} fill="none" stroke={steel} strokeWidth={2} />
      <line x1={540} y1={120} x2={540} y2={150} stroke={slate} strokeWidth={2} />
      <text x={556} y={115} className="font-mono" fontSize={9.5} letterSpacing="0.08em" fill={silver}>POI OPEN</text>
      <line x1={60} y1={150} x2={580} y2={150} stroke={live} strokeWidth={4.5} />
      <text x={60} y={172} className="font-mono" fontSize={10} letterSpacing="0.1em" fill={silver}>34.5 kV MAIN BUS · ISLAND MODE</text>
      {loads.map((l) => (
        <g key={l.n}>
          <line x1={l.x} y1={150} x2={l.x} y2={232} stroke={live} strokeWidth={2} />
          <line x1={l.x} y1={150} x2={l.x} y2={232} stroke={bright} strokeWidth={2} className="flow" />
          <rect x={l.x - l.w / 2} y={232} width={l.w} height={64} rx={7} fill="#0b0e13" stroke={l.n === "COOLING" ? silver : live} strokeWidth={1.6} />
          <text x={l.x} y={269} textAnchor="middle" className="font-mono" fontSize={11.5} letterSpacing="0.1em" fill={steel}>{l.n}</text>
        </g>
      ))}
    </svg>
  );
}

export function CampusTeaser() {
  return (
    <section id="btm" className="relative border-t border-ink-800/60 bg-ink-900/40">
      <div className={`${WRAP} py-20 md:py-28`}>
        <SectionHead
          tap="04" tag="Behind-the-meter AI data centers"
          lines={["The same discipline,", "on the other side of the meter."]}
        />
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <Online>
            <p className="max-w-xl text-base leading-relaxed text-steel-300 md:text-lg">
              An AI campus with its own generation is a small utility with one very
              demanding customer. We take it from energy source to compute: siting,
              generation, interconnection, controls and commissioning. The whole
              system is modeled in a 3D digital twin you can walk through.
            </p>
            <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
              {["EMS and controls philosophy", "Islanding and interconnection studies", "Protection coordination", "Control room design and operator readiness"].map((s) => (
                <li key={s} className="flex items-start gap-2.5 text-[14.5px] text-steel-200">
                  <span className="mt-[10px] h-px w-4 shrink-0 bg-cyanx-500" /> {s}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/campus" className="btn-primary">
                Open the 3D campus <ArrowRight size={16} />
              </a>
              <ContactButton subject="Behind-the-meter AI data center" className="btn-ghost">Talk about a campus</ContactButton>
            </div>
          </Online>

          <Online delay={0.1}>
            <a href="/campus" aria-label="Open the 3D campus digital twin"
              className="group block rounded-xl border border-ink-700/80 bg-ink-950/70 p-5 transition duration-300 hover:border-cyanx-600/70 hover:shadow-[0_30px_90px_-40px_rgba(34,211,238,0.4)] md:p-8">
              <CampusOneLine />
              <p className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider2 text-steel-400/70">
                <span>Conceptual campus · the 3D twin runs seven operating scenarios</span>
                <ArrowUpRight size={14} className="text-cyanx-500 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </p>
            </a>
          </Online>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── Control room design ───────────────────────────── */

/** Plan view of a control room: the wall arc, three consoles and one operator's sightlines. */
function RoomPlan() {
  const cy = "#22d3ee", sl = "#5f6b7c", ln = "#28313f", st = "#e8ecf2";
  const desk = (cx: number, cyy: number, rot: number, on: boolean) => (
    <g transform={`translate(${cx},${cyy}) rotate(${rot})`}>
      <path d="M -62 6 A 64 64 0 0 1 62 6 L 44 14 A 46 46 0 0 0 -44 14 Z" fill="#12161d" stroke={on ? cy : sl} strokeWidth={1.6} />
      {[-52, -26, 0, 26, 52].map((a) => (
        <rect key={a} x={-13} y={-3} width={26} height={5} rx={1} fill={on ? cy : sl}
          transform={`rotate(${a}) translate(0,-58)`} />
      ))}
      <circle cx={0} cy={26} r={9} fill="none" stroke={on ? st : sl} strokeWidth={1.6} />
    </g>
  );
  return (
    <svg viewBox="0 0 620 360" className="h-auto w-full" role="img" aria-label="Plan view of a control room with a curved video wall, three consoles and sightlines from the operator">
      <path d="M 70 78 A 420 420 0 0 1 550 78" fill="none" stroke={cy} strokeWidth={5} />
      <path d="M 70 78 A 420 420 0 0 1 550 78" fill="none" stroke="#7eeaf8" strokeWidth={5} className="flow" />
      <text x={310} y={30} textAnchor="middle" className="font-mono" fontSize={10.5} letterSpacing="0.12em" fill={sl}>VIDEO WALL · 12 m</text>
      {/* sightlines from the center seat */}
      {[92, 310, 528].map((x) => <line key={x} x1={310} y1={262} x2={x} y2={x === 310 ? 44 : 72} stroke={cy} strokeWidth={1} strokeDasharray="3 6" opacity={0.7} />)}
      <text x={420} y={150} className="font-mono" fontSize={9.5} letterSpacing="0.08em" fill={cy}>SIGHTLINES</text>
      {desk(110, 250, -24, false)}
      {desk(310, 236, 0, true)}
      {desk(510, 250, 24, false)}
      <line x1={36} y1={330} x2={584} y2={330} stroke={ln} />
      <text x={36} y={348} className="font-mono" fontSize={9.5} letterSpacing="0.1em" fill={sl}>PLAN VIEW · NOT TO SCALE</text>
      <text x={584} y={348} textAnchor="end" className="font-mono" fontSize={9.5} letterSpacing="0.1em" fill={sl}>3 CONSOLES · 7 SCREENS EACH</text>
    </svg>
  );
}

export function ControlRoomTeaser() {
  return (
    <section id="control-room" className="relative border-t border-ink-800/60">
      <div className={`${WRAP} py-20 md:py-28`}>
        <SectionHead
          tap="05" tag="Control room design"
          lines={["Sit in the operator's chair", "before the room is built."]}
        />
        <div className="mt-12 grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <Online>
            <a href="/control-room" aria-label="Open the 3D control room"
              className="group block rounded-xl border border-ink-700/80 bg-ink-950/70 p-5 transition duration-300 hover:border-cyanx-600/70 hover:shadow-[0_30px_90px_-40px_rgba(34,211,238,0.4)] md:p-8">
              <RoomPlan />
            </a>
          </Online>
          <Online delay={0.1}>
            <p className="max-w-xl text-base leading-relaxed text-steel-300 md:text-lg">
              We design control rooms for transmission and distribution to meet
              NERC CIP: the room and console layout, what every screen shows, the
              video wall and the alarm philosophy behind it. Then we plan the
              migration from the old room and systems, and the commissioning.
              Walk a 3D model and look at each screen the way the operator does.
            </p>
            <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
              {["Workspace and console layout", "NERC CIP compliance by design", "Migration from the legacy room and systems", "Commissioning plan and cutover", "Screen content for each role", "Alarms, and the path to smart alarms"].map((s) => (
                <li key={s} className="flex items-start gap-2.5 text-[14.5px] text-steel-200">
                  <span className="mt-[10px] h-px w-4 shrink-0 bg-cyanx-500" /> {s}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/control-room" className="btn-primary">Walk the control room <ArrowRight size={16} /></a>
              <ContactButton subject="Control room design" className="btn-ghost">Talk about a control room</ContactButton>
            </div>
          </Online>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────── Contact ─────────────────────────────────── */

export function Contact() {
  const cell = "border-ink-700 px-4 py-3";
  const k = "block font-mono text-[9px] uppercase tracking-wider2 text-steel-400/70";
  const v = "mt-1 block font-mono text-[12px] uppercase tracking-wider text-steel-200";
  return (
    <section id="contact" className="relative border-t border-ink-800/60">
      <div className={`${WRAP} pb-10 pt-20 md:pt-28`}>
        <SectionHead
          tap="06" tag="Contact"
          lines={["Start with one feeder.", <span key="c" className="text-steel-400">Or one campus.</span>]}
        />
        <Online className="mt-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <p className="max-w-xl text-base leading-relaxed text-steel-300 md:text-lg">
            Tell us what you run today. We&apos;ll show you what it takes to get it
            ready, and where it sits on the ladder.
          </p>
          <div className="flex flex-wrap gap-3">
            <ContactButton subject=""><Mail size={15} /> Send us a request</ContactButton>
            <a href="https://www.linkedin.com/company/sourcetocompute" target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <Linkedin size={15} /> LinkedIn
            </a>
          </div>
        </Online>

        {/* footer drawn as the title block of a one-line drawing */}
        <footer className="mt-20 border border-ink-700 text-left">
          <div className="grid grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr_0.7fr_0.7fr]">
            <div className={`${cell} col-span-2 border-b md:col-span-1 md:border-b-0 md:border-r`}>
              <span className={k}>Drawing</span>
              <span className="mt-1 flex items-baseline gap-3">
                <span className="font-display text-xl font-bold tracking-tight text-steel-100">S<span className="text-cyanx-500">2</span>C</span>
                <span className="font-mono text-[11px] uppercase tracking-wider2 text-steel-300">Source to Compute · one-line</span>
              </span>
            </div>
            <div className={`${cell} border-b border-r md:border-b-0`}><span className={k}>Sheets</span>
              <span className={`${v} flex flex-wrap gap-x-3`}>
                <a href="#practice" className="hover:text-cyanx-500">01</a><a href="#gridtuning" className="hover:text-cyanx-500">02</a>
                <a href="#gridepoch" className="hover:text-cyanx-500">03</a><a href="#btm" className="hover:text-cyanx-500">04</a><a href="#control-room" className="hover:text-cyanx-500">05</a>
                <a href="/campus" className="hover:text-cyanx-500">3D</a>
              </span>
            </div>
            <div className={`${cell} border-b md:border-b-0 md:border-r`}><span className={k}>Reference</span>
              <a href="https://gridepoch.com" target="_blank" rel="noopener noreferrer" className={`${v} hover:text-cyanx-500`}>gridepoch.com</a>
            </div>
            <div className={`${cell} border-r`}><span className={k}>Rev</span><span className={v}>2 · Dec 2026</span></div>
            <div className={cell}><span className={k}>Scale</span><span className={v}>Not to scale</span></div>
          </div>
          <p className="border-t border-ink-700 px-4 py-2.5 font-mono text-[9.5px] uppercase tracking-wider2 text-steel-400/70">
            Diagrams on this page are simulations, not operating data
          </p>
        </footer>
      </div>
    </section>
  );
}
