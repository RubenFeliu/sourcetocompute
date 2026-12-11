"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, MousePointerClick } from "lucide-react";
import { ContactButton, ContactProvider } from "@/components/home/ContactModal";
import { Online, SectionHead, WRAP } from "@/components/home/Energize";
import type { StopId } from "@/components/room/RoomCanvas";
import type { Mode } from "@/components/room/screens";

const RoomCanvas = dynamic(() => import("@/components/room/RoomCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <p className="animate-pulse font-mono text-xs uppercase tracking-wider2 text-steel-400">Powering up the control room…</p>
    </div>
  ),
});

const STOPS: { id: StopId; name: string; kind: string; shows: string; s2c: string[] }[] = [
  { id: "room", name: "The room", kind: "Workspace layout",
    shows: "Three consoles on an arc, every seat with a clear sightline to the video wall. Indirect ceiling light keeps glare off the screens.",
    s2c: ["Console count, spacing and adjacency for your desks and shifts", "Sightline and viewing-distance studies for the wall", "Ergonomics to ISO 11064, lighting and acoustics", "Physical security perimeter and access control to NERC CIP-006", "Room layout drawings your architect and console vendor can build from"] },
  { id: "seat", name: "Operator seat", kind: "Workstation design",
    shows: "What one operator sees: five working screens within a head turn, two overview screens above, comms on the left, one keyboard for everything.",
    s2c: ["Which application lives on which screen, and why", "Reach zones, monitor heights and sit-stand ranges", "Separate layouts for distribution, transmission and supervisor desks"] },
  { id: "alarms", name: "Alarm list", kind: "Lower left screen",
    shows: "Every alarm in time order with its priority and acknowledgment state. During a fault this list fills faster than anyone can read it.",
    s2c: ["Alarm philosophy and rationalization to ISA-18.2 / IEC 62682", "Priority rules and alarm-rate targets per operator", "Display design: filters, shelving and area views"] },
  { id: "smart", name: "Smart alarms", kind: "Upper left screen · what comes next",
    shows: "The same 42 alarms grouped into three events, each with a likely root cause, the alarms it explains, and a recommended next step.",
    s2c: ["Grouping and suppression rules built from your own alarm history", "A pilot on recorded events before anything reaches the control room", "The data and model quality it needs to be trusted"] },
  { id: "oms", name: "Outage management", kind: "Lower screen",
    shows: "Active outages with customers affected, cause, assigned crew and estimated restoration time. In transmission mode it becomes outage coordination and clearances.",
    s2c: ["OMS workflows and integration with ADMS, AMI and CIS", "Crew dispatch and ETR practices", "Storm-mode staffing and screen layouts"] },
  { id: "schematic", name: "Schematic view", kind: "Center screen",
    shows: "The one-line the operator switches from: a feeder schematic in distribution, a station one-line in transmission, with the faulted section and open points marked.",
    s2c: ["Schematic standards: symbols, colors and energization coloring", "A network model that matches the field, tuned with GridTuning", "Switching-order practices and safety tagging"] },
  { id: "geo", name: "Geographic view", kind: "Lower screen",
    shows: "The same network on the map: outage areas, de-energized lines and crew locations in distribution, corridors and substations in transmission.",
    s2c: ["GIS-to-ADMS model build and validation", "Map layers and decluttering rules by zoom level", "Crew and weather overlays"] },
  { id: "incidents", name: "Incidents", kind: "Lower right screen",
    shows: "Open incidents on the left. On the right, the switching order for the active one, step by step, with what is done and what is in progress.",
    s2c: ["Incident and switching-order workflows", "Clearance and tagging procedures between desks", "Handover between shifts"] },
  { id: "overview", name: "System overview", kind: "Upper right screen",
    shows: "Load, frequency and reserves at a glance, with today's load against the forecast.",
    s2c: ["Situational-awareness displays the whole desk can read in two seconds", "KPI selection for each operating role"] },
  { id: "comms", name: "Dispatch comms", kind: "Desk touch panel",
    shows: "Phone, radio and intercom on one touch panel: crews, substations, the transmission desk and emergency services one press away.",
    s2c: ["Dispatch-comms requirements and vendor evaluation", "Hotline and ringdown plans between control centers", "Voice recording and backup-center failover"] },
  { id: "kvm", name: "Multi-system keyboard", kind: "KVM",
    shows: "One keyboard and mouse that move across every screen and system, with keys that light per source. The operator never swaps keyboards.",
    s2c: ["KVM architecture and specification", "Electronic security perimeter at the desk: OT and corporate networks kept apart to NERC CIP-005", "Screen presets per role and per emergency mode"] },
  { id: "wall", name: "Video wall", kind: "Shared overview",
    shows: "The network overview everyone shares: substations and feeders in distribution, the bus-and-line overview in transmission, with time, frequency and weather on the left.",
    s2c: ["What belongs on the wall and what belongs on a desk", "Overview one-line design for transmission and distribution", "Wall size, pixel pitch and viewing distance"] },
];

const DELIVER = [
  ["Workspace layout", "Room, console and wall layouts with sightline studies, drawn for your architect and furniture vendor."],
  ["NERC CIP compliance by design", "Physical and electronic security perimeters, access control, logging and the backup control center designed in from the first drawing, with the evidence auditors ask for (CIP-002 to CIP-014)."],
  ["Migration from the old room", "A phased move from the legacy EMS, SCADA, DMS or OMS and the existing room: parallel operation, data and display conversion, and a cutover with a tested rollback."],
  ["Commissioning plan", "FAT, SAT, point-to-point and end-to-end testing, cutover sequence and acceptance criteria, written before the first console is installed."],
  ["Screen content design", "What every screen shows for each operating role, from the alarm list to the video wall."],
  ["Alarm philosophy", "Rationalized alarms, priorities and rate targets, and a path to smart alarms."],
  ["Technology specification", "Consoles, video wall, KVM and dispatch comms, specified vendor-neutral and evaluated with you."],
  ["Backup control center", "Failover design so the second room can take over without a scramble, and meets the NERC EOP-008 backup control requirements."],
  ["Operator readiness", "Simulator scenarios and training so the first shift in the new room is routine."],
];

export default function ControlRoomPage() {
  const [stop, setStop] = useState<StopId>("room");
  const [mode, setMode] = useState<Mode>("distribution");
  const [hint, setHint] = useState(true);
  const idx = STOPS.findIndex((s) => s.id === stop);
  const cur = STOPS[idx];
  const go = (d: number) => setStop(STOPS[(idx + d + STOPS.length) % STOPS.length].id);
  const pick = (s: StopId) => { setStop(s); setHint(false); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea")) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape") setStop("room");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <ContactProvider>
      <main className="grain">
        <header className="fixed inset-x-0 top-0 z-50 border-b border-ink-700/50 bg-ink-950/75 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1500px] items-center justify-between px-4 md:px-8">
            <a href="/" className="flex items-baseline gap-3" title="S2C home">
              <span className="font-display text-lg font-bold tracking-tight text-steel-100">S<span className="text-cyanx-500">2</span>C</span>
              <span className="hidden font-mono text-[10px] uppercase tracking-wider2 text-steel-400 sm:inline">Control room design</span>
            </a>
            <div className="flex items-center gap-5">
              <a href="/" className="hidden items-center gap-1.5 text-[13px] text-steel-300 transition hover:text-steel-100 sm:flex"><ArrowLeft size={14} /> S2C home</a>
              <ContactButton subject="Control room design" className="btn-primary !px-4 !py-1.5 text-xs">Design my control room</ContactButton>
            </div>
          </div>
        </header>

        {/* ── the room ── */}
        <section className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-[#06080b]">
          <RoomCanvas mode={mode} stop={stop} onStop={pick} />

          {/* title + mode */}
          <div className="pointer-events-none absolute inset-x-0 top-14 z-20 bg-gradient-to-b from-ink-950/85 via-ink-950/40 to-transparent pb-16 pt-5">
            <div className="mx-auto flex max-w-[1500px] flex-wrap items-start justify-between gap-4 px-4 md:px-8">
              <div className={`transition-opacity duration-500 ${stop === "room" ? "opacity-100" : "opacity-0"}`}>
                <p className="eyebrow mb-2">Control room design studio · conceptual model</p>
                <h1 className="max-w-[20ch] font-display text-3xl font-semibold leading-[1.02] tracking-[-0.03em] text-steel-100 md:text-5xl">
                  Design the room around the operator.
                </h1>
              </div>
              <div className="pointer-events-auto flex rounded-md border border-ink-600 bg-ink-950/80 p-1 backdrop-blur" role="radiogroup" aria-label="Network type">
                {(["distribution", "transmission"] as Mode[]).map((m) => (
                  <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)}
                    className={`rounded px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyanx-500 ${
                      mode === m ? "bg-cyanx-500 text-ink-950" : "text-steel-300 hover:text-steel-100"}`}>
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* info drawer */}
          <AnimatePresence mode="wait">
            <motion.aside key={cur.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.3 }}
              className="absolute bottom-[92px] left-3 right-3 z-20 max-h-[46svh] overflow-y-auto rounded-xl border border-ink-600/80 bg-ink-950/88 p-5 backdrop-blur-md md:bottom-auto md:left-auto md:right-8 md:top-[172px] md:max-h-[calc(100svh-290px)] md:w-[380px] md:p-6">
              <p className="font-mono text-[10px] uppercase tracking-wider2 text-cyanx-500">{cur.kind}</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-steel-100 md:text-3xl">{cur.name}</h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-steel-300">{cur.shows}</p>
              <p className="mb-2.5 mt-5 font-mono text-[10px] uppercase tracking-wider2 text-steel-400">What S2C delivers</p>
              <ul className="space-y-2">
                {cur.s2c.map((x) => (
                  <li key={x} className="flex items-start gap-2.5 text-[14px] leading-snug text-steel-200">
                    <span className="mt-[9px] h-px w-4 shrink-0 bg-cyanx-500" /> {x}
                  </li>
                ))}
              </ul>
            </motion.aside>
          </AnimatePresence>

          {/* stop rail */}
          <div className="absolute inset-x-0 bottom-0 z-20 border-t border-ink-700/60 bg-ink-950/85 backdrop-blur-md">
            <div className="mx-auto flex max-w-[1500px] items-center gap-2 px-3 py-3 md:px-8">
              <button onClick={() => go(-1)} aria-label="Previous view" className="rounded-md border border-ink-600 p-2 text-steel-200 transition hover:border-cyanx-500 hover:text-cyanx-500"><ChevronLeft size={18} /></button>
              <div className="flex flex-1 gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none]">
                {STOPS.map((s, i) => (
                  <button key={s.id} onClick={() => pick(s.id)} aria-pressed={s.id === stop}
                    className={`shrink-0 rounded-md border px-3 py-2 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyanx-500 ${
                      s.id === stop ? "border-cyanx-500 bg-cyanx-500/10" : "border-ink-600 bg-ink-900/60 hover:border-steel-400"}`}>
                    <span className={`block font-mono text-[9.5px] tracking-wider2 ${s.id === stop ? "text-cyanx-500" : "text-steel-400"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={`block whitespace-nowrap text-[12.5px] font-medium ${s.id === stop ? "text-steel-100" : "text-steel-300"}`}>{s.name}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => go(1)} aria-label="Next view" className="rounded-md border border-ink-600 p-2 text-steel-200 transition hover:border-cyanx-500 hover:text-cyanx-500"><ChevronRight size={18} /></button>
            </div>
          </div>

          {hint && (
            <p className="pointer-events-none absolute bottom-[100px] left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-ink-600 bg-ink-950/80 px-4 py-2 font-mono text-[10.5px] uppercase tracking-wider2 text-steel-300 md:flex">
              <MousePointerClick size={14} className="text-cyanx-500" /> Click any screen · drag to look around · arrow keys to step
            </p>
          )}
        </section>

        {/* ── what S2C delivers ── */}
        <section className="relative border-t border-ink-800/60">
          <div className={`${WRAP} py-20 md:py-28`}>
            <SectionHead tap="01" tag="Control room design"
              lines={["A control room is a tool.", "We design it like one."]}
              sub="Most control rooms are furnished, not designed: the screens show whatever the vendor shipped and the wall shows whatever fits. We start from what the operator has to decide in the first two minutes of an event, and work outward to the desk, the wall and the room." />
            <div className="mt-14 grid gap-x-12 border-t border-ink-700/70 md:grid-cols-2">
              {DELIVER.map(([t, d], i) => (
                <Online key={t} delay={(i % 2) * 0.06}>
                  <article className="border-b border-ink-700/70 py-7">
                    <h3 className="font-display text-2xl font-medium tracking-tight text-steel-100">{t}</h3>
                    <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-steel-400">{d}</p>
                  </article>
                </Online>
              ))}
            </div>
            <Online className="mt-12 flex flex-wrap items-center gap-3">
              <ContactButton subject="Control room design">Talk about your control room</ContactButton>
              <a href="/" className="btn-ghost">Back to S2C <ArrowRight size={15} /></a>
              <p className="w-full pt-3 font-mono text-[10px] uppercase tracking-wider2 text-steel-400/70">
                The room and every screen on this page are a conceptual model with simulated data
              </p>
            </Online>
          </div>
        </section>
      </main>
    </ContactProvider>
  );
}
