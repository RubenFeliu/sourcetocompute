"use client";

import { useRef } from "react";
import { motion, useInView, useScroll, useSpring } from "framer-motion";

/**
 * The page is drawn as one feeder. A bus runs down the left margin and each
 * section is a tap that energizes when the reader reaches it.
 */
export function Spine() {
  const { scrollYProgress } = useScroll();
  const y = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  return (
    <div aria-hidden className="pointer-events-none fixed bottom-0 left-10 top-14 z-30 hidden w-px bg-ink-700 lg:block">
      <motion.div style={{ scaleY: y }} className="h-full w-full origin-top bg-cyanx-500 shadow-[0_0_12px_rgba(34,211,238,0.7)]" />
    </div>
  );
}

export function SectionHead({
  tap, tag, lines, sub, className = "",
}: {
  tap: string;
  tag: string;
  lines: React.ReactNode[];
  sub?: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const on = useInView(ref, { once: true, margin: "-20% 0px -20% 0px" });
  return (
    <header ref={ref} className={`sec-head relative ${on ? "on" : ""} ${className}`}>
      {/* tap node on the page bus */}
      <span aria-hidden className="sec-node absolute -left-[62px] top-[1px] hidden h-[13px] w-[13px] rounded-[2px] border-2 lg:block" />
      <span aria-hidden className="sec-tap absolute -left-[49px] top-[7px] hidden h-px w-[49px] origin-left lg:block" />
      <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider2">
        <span className="text-steel-200">Tap {tap}</span>
        <span className="sec-rule h-px flex-1" />
        <span className="text-cyanx-500">{tag}</span>
        <span className="sec-state hidden w-[86px] text-right sm:inline">{on ? "Energized" : "Open"}</span>
      </div>
      <h2 className="mt-7 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-steel-100 md:text-6xl">
        {lines.map((l, i) => (
          <span key={i} className="mask">
            <span className="mask-in" style={{ transitionDelay: `${180 + i * 110}ms` }}>{l}</span>
          </span>
        ))}
      </h2>
      {sub && <div className="sec-sub mt-6 max-w-3xl text-base leading-relaxed text-steel-400 md:text-lg">{sub}</div>}
    </header>
  );
}

/** Content that comes online shortly after its section energizes. */
export function Online({
  children, delay = 0, className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.1, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const WRAP = "mx-auto max-w-[1500px] px-4 md:px-8 lg:pl-24";
