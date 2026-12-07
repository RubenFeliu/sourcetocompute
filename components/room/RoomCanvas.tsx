"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, MeshReflectorMaterial, OrbitControls } from "@react-three/drei";
import { Bloom, EffectComposer, SMAA } from "@react-three/postprocessing";
import { Maps, Mode, ScreenId, paintScreen } from "./screens";

export type StopId = "room" | "seat" | "kvm" | ScreenId;

const DEG = Math.PI / 180;
const polar = (thetaDeg: number, r: number, y: number): [number, number, number] =>
  [r * Math.sin(thetaDeg * DEG), y, -r * Math.cos(thetaDeg * DEG)];

/* monitor layout: angle from straight ahead, radius from the operator, height, size, tilt */
const MONITORS: { id: ScreenId; th: number; r: number; y: number; w: number; h: number; tilt: number }[] = [
  { id: "alarms", th: -56, r: 1.3, y: 1.07, w: 0.6, h: 0.3375, tilt: 0.05 },
  { id: "oms", th: -28, r: 1.3, y: 1.07, w: 0.6, h: 0.3375, tilt: 0.05 },
  { id: "schematic", th: 0, r: 1.3, y: 1.07, w: 0.6, h: 0.3375, tilt: 0.05 },
  { id: "geo", th: 28, r: 1.3, y: 1.07, w: 0.6, h: 0.3375, tilt: 0.05 },
  { id: "incidents", th: 56, r: 1.3, y: 1.07, w: 0.6, h: 0.3375, tilt: 0.05 },
  { id: "smart", th: -21, r: 1.4, y: 1.56, w: 0.86, h: 0.484, tilt: 0.16 },
  { id: "overview", th: 21, r: 1.4, y: 1.56, w: 0.86, h: 0.484, tilt: 0.16 },
];
const COMMS = { th: -44, r: 0.98, y: 0.835 };
const WALL = { cx: 0, cz: 1.5, r: 8.5, y: 2.65, h: 2.9, arc: 1.4 };

export function stopView(id: StopId, wide = false): { pos: THREE.Vector3; target: THREE.Vector3 } {
  if (id === "room") return { pos: new THREE.Vector3(2.7, 2.35, 4.3), target: new THREE.Vector3(0, 1.45, -2.2) };
  if (id === "seat") return { pos: new THREE.Vector3(0, 1.27, -0.12), target: new THREE.Vector3(0, 1.3, -1.3) };
  if (id === "wall") return { pos: new THREE.Vector3(0, 1.75, 1.2), target: new THREE.Vector3(0, WALL.y - 0.05, -7) };
  if (id === "kvm") return { pos: new THREE.Vector3(0.5, 1.12, -0.42), target: new THREE.Vector3(0, 0.78, -0.9) };
  if (id === "comms") {
    const c = new THREE.Vector3(...polar(COMMS.th, COMMS.r, COMMS.y));
    return { pos: new THREE.Vector3(c.x * 0.74, 1.2, c.z * 0.74 + 0.16), target: c };
  }
  const m = MONITORS.find((x) => x.id === id)!;
  const c = new THREE.Vector3(...polar(m.th, m.r, m.y));
  const n = new THREE.Vector3(-Math.sin(m.th * DEG), 0.06, Math.cos(m.th * DEG)).normalize();
  // on wide screens the info drawer sits on the right, so frame the monitor left of center
  const right = new THREE.Vector3(Math.cos(m.th * DEG), 0, Math.sin(m.th * DEG)).multiplyScalar(wide ? m.w * 0.3 : 0);
  return { pos: c.clone().addScaledVector(n, m.w * (wide ? 1.62 : 2.3)).add(right), target: c.clone().add(right) };
}

/* ─────────────────────────────── screen textures ─────────────────────────────── */

const SCREEN_IDS: ScreenId[] = ["alarms", "smart", "oms", "schematic", "geo", "incidents", "overview", "comms", "wall"];

function useScreenTextures(mode: Mode) {
  const tex = useMemo(() => {
    const o = {} as Record<ScreenId, THREE.CanvasTexture>;
    SCREEN_IDS.forEach((id) => {
      const t = new THREE.CanvasTexture(document.createElement("canvas"));
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      if (id === "wall") { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; }
      o[id] = t;
    });
    return o;
  }, []);
  const env = useRef<{ mono: string; sans: string; maps: Maps; mode: Mode }>({ mono: "monospace", sans: "sans-serif", maps: {}, mode });
  env.current.mode = mode;
  const paint = useMemo(() => (id: ScreenId, t: number) => {
    const e = env.current;
    paintScreen(id, e.mode, tex[id].image as HTMLCanvasElement, e.mono, e.sans, t, e.maps);
    tex[id].needsUpdate = true;
  }, [tex]);
  useEffect(() => {
    const cs = getComputedStyle(document.body);
    env.current.mono = cs.getPropertyValue("--font-mono").trim() || "monospace";
    env.current.sans = cs.getPropertyValue("--font-grotesk").trim() || "sans-serif";
    const dx = new Image(), tx = new Image();
    dx.src = "/room-map-dx.jpg"; tx.src = "/room-map-tx.jpg";
    env.current.maps = { dx, tx };
    document.fonts.load(`500 20px ${env.current.mono}`).catch(() => {});
    document.fonts.load(`600 40px ${env.current.sans}`).catch(() => {});
  }, []);
  useEffect(() => {
    const go = () => SCREEN_IDS.forEach((id) => paint(id, performance.now() / 1000));
    go();
    const id = setTimeout(go, 900); // again once fonts and the base map have loaded
    return () => clearTimeout(id);
  }, [mode, paint]);
  return { tex, paint };
}

/** Keeps every screen alive: the one being looked at refreshes fastest. */
function Ticker({ paint, stop, lite }: { paint: (id: ScreenId, t: number) => void; stop: StopId; lite: boolean }) {
  const acc = useRef({ rr: 0, focus: 0, wall: 0, i: 0 });
  useFrame((state, dt) => {
    const a = acc.current, t = state.clock.elapsedTime;
    const k = lite ? 0.5 : 1;
    a.rr += dt * k; a.focus += dt * k; a.wall += dt * k;
    const focus = SCREEN_IDS.includes(stop as ScreenId) ? (stop as ScreenId) : null;
    if (focus && a.focus > (focus === "wall" ? 0.16 : 0.085)) { a.focus = 0; paint(focus, t); }
    if (a.rr > 0.14) {
      a.rr = 0;
      const list = SCREEN_IDS.filter((x) => x !== "wall" && x !== focus);
      paint(list[a.i++ % list.length], t);
    }
    if (focus !== "wall" && a.wall > 0.45) { a.wall = 0; paint("wall", t); }
  });
  return null;
}

/* ──────────────────────────────────── parts ──────────────────────────────────── */

const DARK = "#14171c", METAL = "#2a2f37";

function Monitor({
  m, map, active, label, onPick, interactive = true,
}: {
  m: (typeof MONITORS)[number];
  map: THREE.Texture;
  active?: boolean;
  label?: string;
  onPick?: () => void;
  interactive?: boolean;
}) {
  const [hot, setHot] = useState(false);
  useEffect(() => { if (interactive) document.body.style.cursor = hot ? "pointer" : ""; return () => { document.body.style.cursor = ""; }; }, [hot, interactive]);
  return (
    <group position={polar(m.th, m.r, m.y)} rotation={[0, -m.th * DEG, 0]}>
      <group rotation={[m.tilt, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[m.w + 0.024, m.h + 0.024, 0.03]} />
          <meshStandardMaterial color={active ? "#16272e" : hot ? "#23303c" : DARK} roughness={0.5} metalness={0.4}
            emissive={active ? "#22d3ee" : "#000"} emissiveIntensity={active ? 0.22 : 0} />
        </mesh>
        <mesh position={[0, 0, 0.0162]}
          onClick={interactive ? (e) => { e.stopPropagation(); onPick?.(); } : undefined}
          onPointerOver={interactive ? (e) => { e.stopPropagation(); setHot(true); } : undefined}
          onPointerOut={interactive ? () => setHot(false) : undefined}>
          <planeGeometry args={[m.w, m.h]} />
          <meshBasicMaterial map={map} toneMapped={false} />
        </mesh>
        {hot && label && (
          <Html position={[0, m.h / 2 + 0.07, 0]} center distanceFactor={2.4} style={{ pointerEvents: "none" }}>
            <span className="whitespace-nowrap rounded border border-cyanx-500/60 bg-ink-950/90 px-2 py-1 font-mono text-[11px] uppercase tracking-wider2 text-cyanx-500">{label}</span>
          </Html>
        )}
      </group>
      {/* arm + post */}
      <mesh position={[0, -(m.y - 0.76) / 2, -0.07]}><boxGeometry args={[0.035, m.y - 0.76 + m.h * 0.2, 0.035]} /><meshStandardMaterial color={METAL} roughness={0.4} metalness={0.7} /></mesh>
      <mesh position={[0, 0, -0.04]}><boxGeometry args={[0.1, 0.1, 0.05]} /><meshStandardMaterial color={METAL} roughness={0.4} metalness={0.7} /></mesh>
    </group>
  );
}

function Desk() {
  const geo = useMemo(() => {
    const a0 = 12 * DEG, a1 = 168 * DEG, s = new THREE.Shape();
    s.absarc(0, 0, 1.56, a0, a1, false);
    s.absarc(0, 0, 0.66, a1, a0, true);
    return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 48 });
  }, []);
  const rail = useMemo(() => {
    const a0 = 14 * DEG, a1 = 166 * DEG, s = new THREE.Shape();
    s.absarc(0, 0, 1.5, a0, a1, false); s.absarc(0, 0, 1.44, a1, a0, true);
    return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 48 });
  }, []);
  return (
    <group>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.72, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#3a2a22" roughness={0.42} metalness={0.05} />
      </mesh>
      {/* modesty panel + cable spine */}
      <mesh geometry={rail} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
        <meshStandardMaterial color={DARK} roughness={0.7} metalness={0.3} />
      </mesh>
      {[-62, -22, 22, 62].map((th) => (
        <group key={th} position={polar(th, 1.2, 0)}>
          <mesh position={[0, 0.36, 0]}><boxGeometry args={[0.09, 0.72, 0.07]} /><meshStandardMaterial color="#8d949e" roughness={0.35} metalness={0.8} /></mesh>
          <mesh position={[0, 0.015, 0]} rotation={[0, -th * DEG, 0]}><boxGeometry args={[0.09, 0.03, 0.72]} /><meshStandardMaterial color="#8d949e" roughness={0.35} metalness={0.8} /></mesh>
        </group>
      ))}
    </group>
  );
}

function Chair({ z = 0.02 }: { z?: number }) {
  const mat = <meshStandardMaterial color="#15181d" roughness={0.75} metalness={0.2} />;
  return (
    <group position={[0.06, 0, z]} rotation={[0, 0.22, 0]}>
      <mesh position={[0, 0.47, 0]} castShadow><boxGeometry args={[0.5, 0.07, 0.48]} />{mat}</mesh>
      <mesh position={[0, 0.86, 0.25]} rotation={[0.1, 0, 0]} castShadow><boxGeometry args={[0.46, 0.66, 0.05]} /><meshStandardMaterial color="#1a1e24" roughness={0.9} /></mesh>
      {[-0.28, 0.28].map((x) => (<mesh key={x} position={[x, 0.66, 0.02]}><boxGeometry args={[0.05, 0.03, 0.3]} />{mat}</mesh>))}
      <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.03, 0.03, 0.36, 12]} /><meshStandardMaterial color="#9aa1ab" roughness={0.3} metalness={0.9} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.sin(i * 1.2566) * 0.17, 0.07, Math.cos(i * 1.2566) * 0.17]} rotation={[0, i * 1.2566, 0]}>
          <boxGeometry args={[0.045, 0.035, 0.36]} /><meshStandardMaterial color="#9aa1ab" roughness={0.3} metalness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function DeskGear({ commsMap, active, onPick }: { commsMap: THREE.Texture; active: StopId; onPick: (s: StopId) => void }) {
  return (
    <group>
      {/* multi-system KVM keyboard */}
      <group position={[0, 0.775, -0.9]} onClick={(e) => { e.stopPropagation(); onPick("kvm"); }}>
        <mesh castShadow><boxGeometry args={[0.5, 0.022, 0.17]} /><meshStandardMaterial color="#0e1014" roughness={0.6} emissive={active === "kvm" ? "#22d3ee" : "#000"} emissiveIntensity={0.25} /></mesh>
        {Array.from({ length: 5 }, (_, r) => Array.from({ length: 16 }, (_, c) => (
          <mesh key={`${r}-${c}`} position={[-0.225 + c * 0.03, 0.014, -0.055 + r * 0.027]}>
            <boxGeometry args={[0.024, 0.006, 0.021]} />
            <meshStandardMaterial color={r === 0 && c < 8 ? ["#22d3ee", "#34d399", "#f5a524", "#a78bfa"][c % 4] : "#22262d"} roughness={0.5}
              emissive={r === 0 && c < 8 ? ["#22d3ee", "#34d399", "#f5a524", "#a78bfa"][c % 4] : "#000"} emissiveIntensity={0.9} toneMapped={false} />
          </mesh>
        )))}
      </group>
      <mesh position={[0.36, 0.778, -0.86]}><boxGeometry args={[0.06, 0.03, 0.1]} /><meshStandardMaterial color="#0e1014" roughness={0.5} /></mesh>
      {/* dispatch phone / radio touch panel */}
      <group position={polar(COMMS.th, COMMS.r, COMMS.y)} rotation={[0, -COMMS.th * DEG, 0]}>
        <group rotation={[-0.95, 0, 0]}>
          <mesh><boxGeometry args={[0.33, 0.225, 0.02]} /><meshStandardMaterial color={DARK} roughness={0.5} emissive={active === "comms" ? "#22d3ee" : "#000"} emissiveIntensity={0.4} /></mesh>
          <mesh position={[0, 0, 0.011]} onClick={(e) => { e.stopPropagation(); onPick("comms"); }}>
            <planeGeometry args={[0.31, 0.207]} /><meshBasicMaterial map={commsMap} toneMapped={false} />
          </mesh>
        </group>
        <mesh position={[0, -0.05, -0.05]}><boxGeometry args={[0.2, 0.06, 0.12]} /><meshStandardMaterial color={METAL} roughness={0.5} metalness={0.6} /></mesh>
      </group>
      {/* handset + mug */}
      <mesh position={polar(-64, 0.95, 0.775)} rotation={[0, 64 * DEG, 0]}><boxGeometry args={[0.2, 0.035, 0.06]} /><meshStandardMaterial color="#0e1014" roughness={0.5} /></mesh>
      <mesh position={polar(40, 0.92, 0.81)}><cylinderGeometry args={[0.04, 0.035, 0.1, 20]} /><meshStandardMaterial color="#e8ecf2" roughness={0.4} /></mesh>
    </group>
  );
}

function Workstation({
  tex, active, onPick, manned = true,
}: {
  tex: Record<ScreenId, THREE.CanvasTexture>;
  active?: StopId;
  onPick?: (s: StopId) => void;
  manned?: boolean;
}) {
  const names: Record<string, string> = {
    alarms: "Alarm list", smart: "Smart alarms", oms: "Outage management", schematic: "Schematic", geo: "Geographic view",
    incidents: "Incidents", overview: "System overview",
  };
  return (
    <group>
      <Desk />
      {MONITORS.map((m) => (
        <Monitor key={m.id} m={m} map={tex[m.id]} active={manned && active === m.id} label={names[m.id]}
          interactive={manned} onPick={() => onPick?.(m.id)} />
      ))}
      <Chair />
      {manned && onPick && <DeskGear commsMap={tex.comms} active={active ?? "room"} onPick={onPick} />}
    </group>
  );
}

function VideoWall({ map, active, onPick }: { map: THREE.Texture; active: boolean; onPick: () => void }) {
  const a0 = Math.PI - WALL.arc / 2;
  return (
    <group position={[WALL.cx, WALL.y, WALL.cz]}>
      <mesh onClick={(e) => { e.stopPropagation(); onPick(); }}>
        <cylinderGeometry args={[WALL.r, WALL.r, WALL.h, 64, 1, true, a0, WALL.arc]} />
        <meshBasicMaterial map={map} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[WALL.r + 0.06, WALL.r + 0.06, WALL.h + 0.22, 64, 1, true, a0 - 0.012, WALL.arc + 0.024]} />
        <meshStandardMaterial color={active ? "#12323a" : "#0b0d10"} side={THREE.BackSide} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Room() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[26, 20]} />
        <MeshReflectorMaterial resolution={512} blur={[380, 120]} mixBlur={1} mixStrength={2.2} roughness={0.82}
          depthScale={0.6} minDepthThreshold={0.4} maxDepthThreshold={1.2} color="#0d1015" metalness={0.35} mirror={0} />
      </mesh>
      {/* walls + ceiling */}
      <mesh position={[0, 2.4, -8.2]}><planeGeometry args={[26, 5]} /><meshStandardMaterial color="#0c0e12" roughness={0.9} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 9.5, 2.4, -1]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[20, 5]} /><meshStandardMaterial color="#101318" roughness={0.9} /></mesh>
      ))}
      <mesh position={[0, 4.7, -1]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[26, 20]} /><meshStandardMaterial color="#0a0b0e" roughness={1} /></mesh>
      {/* ceiling light coves */}
      {[-3.8, -0.8, 2.4].map((z, i) => (
        <group key={z} position={[0, 4.55 - i * 0.02, z]}>
          <mesh><boxGeometry args={[11 - i * 1.5, 0.05, 0.9]} /><meshBasicMaterial color="#cfd8e6" toneMapped={false} /></mesh>
          <mesh position={[0, 0.06, 0]}><boxGeometry args={[11.6 - i * 1.5, 0.12, 1.5]} /><meshStandardMaterial color="#16191e" roughness={0.8} /></mesh>
        </group>
      ))}
      {/* wall plinth under the video wall */}
      <mesh position={[0, 0.6, -6.9]}><boxGeometry args={[12.4, 1.2, 0.5]} /><meshStandardMaterial color="#111419" roughness={0.7} /></mesh>
    </group>
  );
}

function Rig({ stop }: { stop: StopId }) {
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: { target: THREE.Vector3; update: () => void; addEventListener: (e: string, f: () => void) => void; removeEventListener: (e: string, f: () => void) => void } | null };
  const goal = useRef(stopView(stop));
  const moving = useRef(true);
  useEffect(() => { goal.current = stopView(stop, window.innerWidth >= 900); moving.current = true; }, [stop]);
  useEffect(() => {
    if (!controls) return;
    const halt = () => { moving.current = false; };
    controls.addEventListener("start", halt);
    return () => controls.removeEventListener("start", halt);
  }, [controls]);
  useFrame((_, dt) => {
    if (!moving.current || !controls) return;
    const k = 1 - Math.exp(-dt * 3.2);
    camera.position.lerp(goal.current.pos, k);
    controls.target.lerp(goal.current.target, k);
    controls.update();
    if (camera.position.distanceTo(goal.current.pos) < 0.004) moving.current = false;
  });
  return null;
}

function Scene({ mode, stop, onStop, still, lite }: { mode: Mode; stop: StopId; onStop: (s: StopId) => void; still: boolean; lite: boolean }) {
  const { tex, paint } = useScreenTextures(mode);
  return (
    <>
      <color attach="background" args={["#06080b"]} />
      <fog attach="fog" args={["#06080b", 9, 22]} />
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#9fb4d1", "#0a0c10", 0.35]} />
      <spotLight position={[0, 4.4, 1.2]} angle={0.55} penumbra={1} intensity={26} color="#ffe9cf" castShadow shadow-mapSize={[1024, 1024]} target-position={[0, 0.7, -0.4]} />
      <pointLight position={[0, 1.35, -0.75]} intensity={1.6} distance={3.2} color="#9fe6f5" />
      <pointLight position={[0, 2.7, -5.2]} intensity={14} distance={10} color="#7fb8d8" />
      <pointLight position={[-3.6, 1.4, -0.4]} intensity={1.1} distance={3} color="#9fe6f5" />
      <pointLight position={[3.6, 1.4, -0.4]} intensity={1.1} distance={3} color="#9fe6f5" />

      <Room />
      <VideoWall map={tex.wall} active={stop === "wall"} onPick={() => onStop("wall")} />
      <Workstation tex={tex} active={stop} onPick={onStop} />
      <group position={[-3.7, 0, 0.5]} rotation={[0, 0.42, 0]}><Workstation tex={tex} manned={false} /></group>
      <group position={[3.7, 0, 0.5]} rotation={[0, -0.42, 0]}><Workstation tex={tex} manned={false} /></group>

      <OrbitControls makeDefault enablePan={false} minDistance={0.25} maxDistance={9} maxPolarAngle={Math.PI * 0.56} minPolarAngle={Math.PI * 0.18}
        zoomSpeed={0.7} rotateSpeed={0.45} />
      <Rig stop={stop} />
      {!still && <Ticker paint={paint} stop={stop} lite={lite} />}
    </>
  );
}

export default function RoomCanvas({ mode, stop, onStop }: { mode: Mode; stop: StopId; onStop: (s: StopId) => void }) {
  const [lite, setLite] = useState(false);
  const [still, setStill] = useState(false);
  useEffect(() => {
    setLite(window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4);
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.location.search.includes("still"));
  }, []);
  const v = stopView("room");
  return (
    <Canvas shadows={!lite} dpr={lite ? [1, 1.5] : [1, 2]} gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [v.pos.x + 1.2, v.pos.y + 0.6, v.pos.z + 1.6], fov: 42, near: 0.05, far: 60 }} className="!absolute inset-0">
      <Suspense fallback={null}>
        <Scene mode={mode} stop={stop} onStop={onStop} still={still} lite={lite} />
        {!lite && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={0.32} luminanceThreshold={0.82} luminanceSmoothing={0.25} mipmapBlur />
            <SMAA />
          </EffectComposer>
        )}
      </Suspense>
    </Canvas>
  );
}
