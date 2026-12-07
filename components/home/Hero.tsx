"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Menu, X } from "lucide-react";
import FeederSim from "./FeederSim";
import { ContactButton } from "./ContactModal";
import { WRAP } from "./Energize";

const NAV = [
  { label: "What we implement", href: "#practice" },
  { label: "GridTuning", href: "#gridtuning" },
  { label: "GridEpoch", href: "#gridepoch" },
  { label: "AI data centers", href: "#btm" },
  { label: "Control rooms", href: "#control-room" },
];

export function HomeNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink-700/50 bg-ink-950/75 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1500px] items-center justify-between px-4 md:px-8">
        <a href="#top" className="flex items-baseline gap-3">
          <span className="font-display text-lg font-bold tracking-tight text-steel-100">
            S<span className="text-cyanx-500">2</span>C
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-wider2 text-steel-400 sm:inline">
            Source to Compute
          </span>
        </a>
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="nav-link text-[13px] text-steel-300 transition hover:text-steel-100">
              {n.label}
            </a>
          ))}
          <Link href="/campus" className="nav-link text-[13px] text-steel-300 transition hover:text-steel-100">
            3D campus
          </Link>
          <ContactButton subject="" className="btn-primary !px-4 !py-1.5 text-xs">Talk to us</ContactButton>
        </nav>
        <button className="text-steel-200 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t border-ink-700/50 bg-ink-950/95 px-6 py-4 lg:hidden">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="py-2 text-sm text-steel-200 hover:text-cyanx-500">
              {n.label}
            </a>
          ))}
          <Link href="/campus" className="py-2 text-sm text-steel-200 hover:text-cyanx-500">3D campus</Link>
          <ContactButton subject="" className="py-2 text-left text-sm font-semibold text-cyanx-500">Talk to us</ContactButton>
        </nav>
      )}
    </header>
  );
}

/** Flowing field lines — the page's quiet backdrop (no grids). */
function FieldLines() {
  const lines = Array.from({ length: 9 }, (_, i) => {
    const y = 60 + i * 74;
    const a = 26 + (i % 4) * 14;
    return `M -40 ${y} C 260 ${y - a}, 520 ${y + a}, 800 ${y} S 1340 ${y - a}, 1660 ${y + a * 0.6}`;
  });
  return (
    <svg aria-hidden viewBox="0 0 1600 720" preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.55]">
      {lines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#1c232f" strokeWidth={1} />
      ))}
    </svg>
  );
}

export default function Hero() {
  const [level, setLevel] = useState(4);
  const [on, setOn] = useState(false);
  useEffect(() => { const id = setTimeout(() => setOn(true), 80); return () => clearTimeout(id); }, []);

  return (
    <section id="top" className="relative overflow-hidden pt-14">
      <FieldLines />
      <div className="pointer-events-none absolute -top-40 right-[-10%] h-[620px] w-[620px] rounded-full bg-cyanx-500/[0.07] blur-3xl" />

      <div className={`relative ${WRAP} pb-12 pt-12 md:pt-16`}>
        <div className={`sec-head ${on ? "on" : ""}`}>
          <p className="eyebrow sec-sub mb-5" style={{ transitionDelay: "0ms" }}>
            Digital transformation for the grid and the AI power campus
          </p>
          <h1 className="max-w-[18ch] font-display text-[2.7rem] font-semibold leading-[0.98] tracking-[-0.035em] text-steel-100 sm:text-6xl md:text-7xl xl:text-[5.6rem]">
            <span className="mask"><span className="mask-in" style={{ transitionDelay: "120ms" }}>The grid is learning to</span></span>
            <span className="mask"><span className="mask-in text-cyanx-500" style={{ transitionDelay: "260ms" }}>operate itself.</span></span>
          </h1>
          <div className="sec-sub mt-7 grid gap-6 md:grid-cols-[minmax(0,560px)_1fr] md:items-end" style={{ transitionDelay: "520ms" }}>
            <p className="text-base leading-relaxed text-steel-300 md:text-lg">
              S2C implements ADMS, DERMS, EMS and behind-the-meter power for AI data
              centers. We also build GridTuning, the software that gets a feeder
              ready to run on its own.
            </p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <a href="#gridtuning" className="btn-primary">
                How GridTuning gets a feeder there <ArrowDownRight size={16} />
              </a>
              <a href="https://gridepoch.com" target="_blank" rel="noopener noreferrer" className="btn-ghost">
                gridepoch.com <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 34, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.55, ease: [0.2, 0.7, 0.1, 1] }}
          className="mt-10 overflow-hidden rounded-xl border border-ink-700/80 bg-ink-900/70 shadow-[0_40px_120px_-40px_rgba(34,211,238,0.22)] backdrop-blur-md md:mt-12"
        >
          <FeederSim level={level} onLevel={setLevel} />
        </motion.div>

        <p className="mt-6 font-mono text-[10.5px] uppercase leading-relaxed tracking-wider2 text-steel-400">
          Field experience across <span className="text-steel-200">Schneider Electric</span> ·{" "}
          <span className="text-steel-200">GE Vernova</span> ·{" "}
          <span className="text-steel-200">OSI (AspenTech)</span> platforms
        </p>
      </div>
    </section>
  );
}
