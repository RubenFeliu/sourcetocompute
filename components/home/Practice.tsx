"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Check } from "lucide-react";
import { LEVELS } from "./FeederSim";

const fade = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.65 },
};

/* ───────────────────────────── What we implement ───────────────────────────── */

const PRACTICE = [
  {
    tag: "ADMS",
    title: "Advanced distribution management",
    body: "From network model build to go-live: SCADA, DMS and OMS integration, switching, FLISR and Volt-VAR optimization — configured, tested and tuned until operators trust them.",
    items: ["Network model build and validation", "FLISR and VVO configuration", "FAT, SAT and cutover", "Simulator-based operator training"],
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
    body: "Generation and transmission control, alarm philosophy and control-room design, for utilities and for private power systems.",
    items: ["EMS and SCADA architecture", "Alarm philosophy and displays", "Control room design", "Operator readiness"],
  },
  {
    tag: "BTM",
    title: "Behind-the-meter AI data centers",
    body: "A gigawatt campus is a small utility with one demanding customer. We commission it that way: controls, islanding, interconnection and protection.",
    items: ["EMS and controls philosophy", "Islanding and interconnection studies", "Protection coordination", "Commissioning"],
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
      <div className="mx-auto grid max-w-[1500px] gap-10 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-16">
        <motion.div {...fade} className="lg:sticky lg:top-24 lg:h-fit">
          <p className="eyebrow mb-3">What we implement</p>
          <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-steel-100 md:text-5xl">
            One team for the control room, the feeder and the campus.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-steel-400">
            Most programs split these between a vendor, an integrator and a
            consultant. We have deployed and operated the systems ourselves, so the
            people who configure your platform are the ones who know what it does
            at 3 a.m. during a storm.
          </p>
        </motion.div>

        <div className="divide-y divide-ink-700/70 border-y border-ink-700/70">
          {PRACTICE.map((p, i) => (
            <motion.article key={p.tag} {...fade} transition={{ duration: 0.6, delay: i * 0.04 }}
              className="group grid gap-4 py-7 transition-colors hover:bg-ink-900/40 md:grid-cols-[130px_1fr] md:gap-8 md:px-4">
              <p className="font-mono text-[12px] uppercase tracking-wider2 text-cyanx-500 md:pt-1.5">{p.tag}</p>
              <div>
                <h3 className="font-display text-2xl font-medium tracking-tight text-steel-100">{p.title}</h3>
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
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────── GridTuning ───────────────────────────────── */

const CAPS = [
  "Hosting capacity analysis",
  "Voltage and thermal optimization",
  "Protection coordination review",
  "Feeder readiness scoring",
  "Network tuning scenarios",
  "Upgrade prioritization",
];

const STEPS = [
  "Where most feeders start.",
  "Clean and validate the network model against the field.",
  "Tune settings and run FLISR and VVO in advisory mode.",
  "Prove the scenarios, then close the loop with operator consent.",
  "Set the guardrails. Operators supervise by exception.",
];

const SCORE = [
  { k: "Network model", v: 86 },
  { k: "Telemetry", v: 74 },
  { k: "Device settings", v: 61 },
  { k: "Protection", v: 79 },
];

export function GridTuning() {
  return (
    <section id="gridtuning" className="relative border-t border-ink-800/60 bg-ink-900/40">
      <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
        <motion.div {...fade} className="max-w-4xl">
          <p className="eyebrow mb-3">GridTuning · part of the GridEpoch suite</p>
          <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-steel-100 md:text-6xl">
            From a tuned feeder to a <span className="whitespace-nowrap text-cyanx-500">self-operating</span> one.
          </h2>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-steel-400 md:text-lg">
            Advanced applications rarely fail because of the software. They fail on
            a network model that doesn&apos;t match the field and settings nobody
            tuned. GridTuning is the workspace where we fix both, score each
            feeder&apos;s readiness, and move it up one level at a time.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
          {/* autonomy ladder — a real sequence, so it is numbered */}
          <motion.ol {...fade} className="relative">
            <span aria-hidden className="absolute bottom-6 left-[19px] top-6 w-px bg-gradient-to-b from-ink-600 via-cyanx-600 to-cyanx-500" />
            {LEVELS.map((l, i) => (
              <li key={l.id} className="relative flex gap-5 py-4">
                <span className={`z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-mono text-[12px] ${
                  i === 4 ? "border-cyanx-500 bg-cyanx-500 text-ink-950" : "border-ink-600 bg-ink-950 text-steel-300"}`}>
                  L{l.id}
                </span>
                <div className="flex-1 border-b border-ink-700/60 pb-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                    <h3 className={`font-display text-xl font-medium tracking-tight ${i === 4 ? "text-cyanx-500" : "text-steel-100"}`}>{l.name}</h3>
                    <span className="font-mono text-[11px] uppercase tracking-wider2 text-steel-400">restores in {l.restore}</span>
                  </div>
                  <p className="mt-1 text-[15px] leading-relaxed text-steel-400">{STEPS[i]}</p>
                </div>
              </li>
            ))}
            <p className="pl-[60px] pt-2 font-mono text-[10px] uppercase tracking-wider2 text-steel-400/70">
              Restoration times are illustrative — the same simulated fault as the diagram above
            </p>
          </motion.ol>

          <motion.div {...fade} className="space-y-5">
            <div className="rounded-xl border border-ink-700/80 bg-ink-950/70 p-6">
              <p className="mb-4 font-mono text-[10px] uppercase tracking-wider2 text-steel-400">What GridTuning does</p>
              <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {CAPS.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-[14px] text-steel-200">
                    <Check size={15} className="mt-0.5 shrink-0 text-cyanx-500" /> {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-ink-700/80 bg-ink-950/70 p-6">
              <div className="mb-4 flex items-baseline justify-between">
                <p className="font-mono text-[10px] uppercase tracking-wider2 text-steel-400">Feeder readiness · example scorecard</p>
                <p className="font-mono text-[10px] uppercase tracking-wider2 text-amberx">L2 ready</p>
              </div>
              <div className="space-y-3">
                {SCORE.map((s) => (
                  <div key={s.k}>
                    <div className="mb-1 flex justify-between text-[13px]">
                      <span className="text-steel-300">{s.k}</span>
                      <span className="font-mono text-steel-200">{s.v}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-ink-700">
                      <motion.div initial={{ width: 0 }} whileInView={{ width: `${s.v}%` }} viewport={{ once: true }}
                        transition={{ duration: 0.9, ease: "easeOut" }}
                        className={`h-full rounded-full ${s.v < 70 ? "bg-amberx" : "bg-cyanx-500"}`} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[13px] leading-relaxed text-steel-400">
                The lowest score sets the level. Here, device settings hold this
                feeder at L2 until they are tuned.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a href="mailto:ruben@sourcetocompute.com?subject=GridTuning%20demo" className="btn-primary">
                Request a GridTuning demo
              </a>
              <a href="https://gridepoch.com" target="_blank" rel="noopener noreferrer" className="btn-ghost">
                Open it on gridepoch.com <ArrowUpRight size={15} />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
