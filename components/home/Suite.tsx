"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Mail, Linkedin } from "lucide-react";

const fade = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.65 },
};

/* ───────────────────────────────── GridEpoch ───────────────────────────────── */

const APPS = [
  { name: "GridIntel", cat: "Business intelligence", desc: "Business intelligence and market insights for utilities, vendors and smart-grid programs.", caps: ["Utility market intelligence", "Vendor intelligence", "Smart-grid investment tracking"] },
  { name: "GridReq AI", cat: "Requirements governance", desc: "Builds and governs utility requirements, and maps vendor responses to compliance, evidence, tests and acceptance criteria.", caps: ["Requirement authoring and versioning", "Compliance matrix generation", "Evidence and test-case mapping"] },
  { name: "GridEval AI", cat: "RFP evaluation", desc: "Evaluates RFP responses, scores vendors and supports smart-grid technology selection.", caps: ["RFP response evaluation", "Vendor scoring", "Commercial evaluation"] },
  { name: "GridProof AI", cat: "Proof of performance", desc: "Validates vendor claims through scenario testing, simulation and proof-of-performance analysis.", caps: ["Vendor claim validation", "Scenario-based testing", "Simulation support"] },
  { name: "GridReg AI", cat: "Regulatory intelligence", desc: "Supports regulatory approval, cost recovery, business cases and rate-case justification.", caps: ["Regulatory justification", "Cost-recovery narratives", "Business case generation"] },
  { name: "GridSupply AI", cat: "Supply chain intelligence", desc: "Tracks equipment availability, lead times and supply-chain risk for critical grid assets.", caps: ["Transformer and equipment lead times", "Supplier risk analysis", "Critical asset availability"] },
  { name: "GridFlex Certify", cat: "Flexibility validation", desc: "Verifies flexible load, DER and data-center response capabilities for grid support.", caps: ["Flexible load validation", "DER response verification", "Data-center flexibility scoring"] },
  { name: "GridFail AI", cat: "Failure intelligence", desc: "Captures deployment lessons learned, implementation risks and failure intelligence.", caps: ["Failed deployment analysis", "Lessons-learned database", "Implementation risk patterns"] },
  { name: "GridInterop AI", cat: "Interoperability risk", desc: "Assesses interoperability and integration risk across ADMS, DERMS, AMI, SCADA, GIS and CIS.", caps: ["Integration risk scoring", "System compatibility checks", "ADMS / DERMS / AMI / SCADA / GIS / CIS mapping"] },
  { name: "GridReady", cat: "Readiness assessment", desc: "Assesses ADMS and application readiness across data domains, systems and interfaces, and produces a costed remediation roadmap.", caps: ["Assessment modules and questionnaire", "Data domain scoring", "Application readiness review"] },
  { name: "GridTuning", cat: "Network tuning", desc: "Feeder tuning and network-readiness workspace for hosting capacity, voltage, thermal and protection optimization.", caps: ["Hosting capacity analysis", "Voltage and thermal optimization", "Protection coordination review"], star: true },
];

const LIFECYCLE = ["Intelligence", "Requirements", "Evaluation", "Proof", "Regulation", "Deployment"];

export function GridEpoch() {
  const [sel, setSel] = useState(10);
  const app = APPS[sel];
  return (
    <section id="gridepoch" className="relative border-t border-ink-800/60">
      <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
        <motion.div {...fade} className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow mb-3">GridEpoch · unified utility AI ecosystem</p>
            <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-steel-100 md:text-6xl">
              Eleven AI applications. One evidence model.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-steel-400 md:text-lg">
              Each application runs on its own and shares what it learns, so a
              finding from the first market scan is still there when you write
              the requirement, score the vendor, file with the regulator and
              tune the feeder.
            </p>
          </div>
          <a href="https://gridepoch.com" target="_blank" rel="noopener noreferrer" className="btn-ghost h-fit">
            Visit gridepoch.com <ArrowUpRight size={15} />
          </a>
        </motion.div>

        {/* lifecycle rail */}
        <motion.ol {...fade} className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-2 font-mono text-[11px] uppercase tracking-wider2">
          {LIFECYCLE.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span className={`rounded border px-2.5 py-1 ${i === LIFECYCLE.length - 1 ? "border-cyanx-500/60 text-cyanx-500" : "border-ink-600 text-steel-300"}`}>{s}</span>
              {i < LIFECYCLE.length - 1 && <ArrowRight size={13} className="text-ink-500" />}
            </li>
          ))}
        </motion.ol>

        <motion.div {...fade} className="mt-8 grid overflow-hidden rounded-xl border border-ink-700/80 lg:grid-cols-[minmax(0,430px)_1fr]">
          <ul className="grid grid-cols-2 border-b border-ink-700/80 bg-ink-950/60 sm:grid-cols-3 lg:grid-cols-1 lg:border-b-0 lg:border-r" role="tablist" aria-label="GridEpoch applications">
            {APPS.map((a, i) => {
              const on = i === sel;
              return (
                <li key={a.name}>
                  <button role="tab" aria-selected={on} onClick={() => setSel(i)} onMouseEnter={() => setSel(i)}
                    className={`flex w-full items-baseline justify-between gap-3 border-b border-ink-800/80 px-4 py-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyanx-500 lg:px-5 ${
                      on ? "bg-cyanx-500/10" : "hover:bg-ink-900/70"}`}>
                    <span className={`font-display text-[15px] font-medium ${on ? "text-cyanx-500" : "text-steel-100"}`}>{a.name}</span>
                    <span className="hidden font-mono text-[9.5px] uppercase tracking-wider2 text-steel-400 lg:inline">{a.cat}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="relative flex min-h-[320px] flex-col justify-center bg-ink-900/60 p-6 md:p-10">
            <p className="absolute right-6 top-6 font-mono text-[11px] tracking-wider2 text-steel-400 md:right-10 md:top-8" aria-hidden>
              {String(sel + 1).padStart(2, "0")} / {APPS.length}
            </p>
            <AnimatePresence mode="wait">
              <motion.div key={app.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
                <p className="font-mono text-[11px] uppercase tracking-wider2 text-cyanx-500">{app.cat}</p>
                <h3 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-steel-100 md:text-5xl">{app.name}</h3>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-steel-300 md:text-lg">{app.desc}</p>
                <ul className="mt-6 space-y-2">
                  {app.caps.map((c) => (
                    <li key={c} className="flex items-center gap-2.5 text-[15px] text-steel-200">
                      <span className="h-px w-5 bg-cyanx-500" /> {c}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href={`mailto:ruben@sourcetocompute.com?subject=${encodeURIComponent(app.name + " demo")}`} className="btn-primary">
                    Request a {app.name} demo
                  </a>
                  {app.star && (
                    <a href="#gridtuning" className="btn-ghost">How we use it on a feeder</a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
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
      {/* POI held open */}
      <text x={540} y={22} textAnchor="middle" className="font-mono" fontSize={10.5} letterSpacing="0.1em" fill={slate}>GRID · 138 kV</text>
      <line x1={540} y1={32} x2={540} y2={102} stroke={slate} strokeWidth={2} strokeDasharray="5 6" />
      <rect x={531} y={102} width={18} height={18} fill="none" stroke={steel} strokeWidth={2} />
      <line x1={540} y1={120} x2={540} y2={150} stroke={slate} strokeWidth={2} />
      <text x={556} y={115} className="font-mono" fontSize={9.5} letterSpacing="0.08em" fill={silver}>POI OPEN</text>
      {/* bus */}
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
      <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-[1fr_1.05fr] lg:items-center">
        <motion.div {...fade}>
          <p className="eyebrow mb-3">Behind-the-meter AI data centers</p>
          <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-steel-100 md:text-6xl">
            The same discipline, on the other side of the meter.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-steel-400 md:text-lg">
            An AI campus with its own generation is a small utility with one very
            demanding customer. We take it from energy source to compute: siting,
            generation, interconnection, controls and commissioning. The whole
            system is modeled in a 3D digital twin you can walk through.
          </p>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {["EMS and controls philosophy", "Islanding and interconnection studies", "Protection coordination", "Control room design and operator readiness"].map((s) => (
              <li key={s} className="flex items-center gap-2 text-[14px] text-steel-200">
                <span className="h-1 w-1 rounded-full bg-cyanx-500" /> {s}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Link href="/campus" className="btn-primary">
              Open the 3D campus <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>

        <motion.div {...fade}>
          <Link href="/campus" aria-label="Open the 3D campus digital twin"
            className="block rounded-xl border border-ink-700/80 bg-ink-950/70 p-5 transition hover:border-cyanx-600/70 md:p-8">
            <CampusOneLine />
            <p className="mt-3 font-mono text-[10px] uppercase tracking-wider2 text-steel-400/70">
              Conceptual campus · the 3D twin runs seven operating scenarios
            </p>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────── Contact ─────────────────────────────────── */

export function Contact() {
  return (
    <section id="contact" className="relative border-t border-ink-800/60">
      <div className="mx-auto max-w-[1500px] px-4 pb-10 pt-20 md:px-8 md:pt-28">
        <motion.div {...fade} className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow mb-3">Contact</p>
            <h2 className="font-display text-5xl font-semibold leading-[0.98] tracking-[-0.035em] text-steel-100 md:text-7xl">
              Start with one feeder.
              <br />
              <span className="text-steel-400">Or one campus.</span>
            </h2>
          </div>
          <div>
            <p className="text-base leading-relaxed text-steel-300 md:text-lg">
              Tell us what you run today. We&apos;ll show you what it takes to get
              it ready, and where it sits on the ladder.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="mailto:ruben@sourcetocompute.com" className="btn-primary">
                <Mail size={15} /> ruben@sourcetocompute.com
              </a>
              <a href="https://www.linkedin.com/in/rubenfeliu" target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <Linkedin size={15} /> LinkedIn
              </a>
            </div>
          </div>
        </motion.div>

        <footer className="mt-20 flex flex-col gap-4 border-t border-ink-800/60 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="flex items-baseline gap-3">
            <span className="font-display text-base font-bold tracking-tight text-steel-100">
              S<span className="text-cyanx-500">2</span>C
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider2 text-steel-400">Source to Compute</span>
          </p>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-steel-400">
            <a href="https://gridepoch.com" target="_blank" rel="noopener noreferrer" className="hover:text-cyanx-500">gridepoch.com</a>
            <Link href="/campus" className="hover:text-cyanx-500">3D campus</Link>
            <a href="#gridtuning" className="hover:text-cyanx-500">GridTuning</a>
            <a href="#practice" className="hover:text-cyanx-500">What we implement</a>
          </nav>
          <p className="font-mono text-[10px] uppercase tracking-wider2 text-steel-400/70">
            Diagrams on this page are simulations, not operating data
          </p>
        </footer>
      </div>
    </section>
  );
}
