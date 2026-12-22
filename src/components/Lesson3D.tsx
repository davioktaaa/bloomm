"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { CanvasTexture, DoubleSide, Matrix4, Shape, SRGBColorSpace, Vector2, type Group, type InstancedMesh, type PerspectiveCamera } from "three";

type V = [number, number, number];
type Anim = (t: number, g: Group) => void;
function Move({ run, playing, speed, children }: { run: Anim; playing: boolean; speed: number; children: ReactNode }) {
  const ref = useRef<Group>(null); const t = useRef(0);
  useFrame((_, d) => { if (playing) t.current += Math.min(d, 0.05) * speed; if (ref.current) run(t.current, ref.current); });
  return <group ref={ref}>{children}</group>;
}
const Ball = ({ p = [0, 0, 0], r, c }: { p?: V; r: number; c: string }) => <mesh position={p}><sphereGeometry args={r < 0.15 ? [r, 12, 8] : [r, 32, 24]} /><meshStandardMaterial color={c} /></mesh>;
const Cone = ({ p, r, h, c, top = 0 }: { p: V; r: number; h: number; c: string; top?: number }) => <mesh position={p}><cylinderGeometry args={[top, r, h, 32]} /><meshStandardMaterial color={c} /></mesh>;
const Ring = ({ r, rot = [Math.PI / 2, 0, 0] }: { r: number; rot?: V }) => <mesh rotation={rot}><torusGeometry args={[r, 0.015, 8, 96]} /><meshBasicMaterial color="#8a9a8d" /></mesh>;
/** Label sebagai sprite (tanpa DOM), sehingga aman saat adegan dilepas. */
function Tag({ p, children }: { p: V; children: string }) {
  const { map, w } = useMemo(() => {
    const el = document.createElement("canvas"); const x = el.getContext("2d")!; const font = "600 40px sans-serif";
    x.font = font; el.width = Math.ceil(x.measureText(children).width) + 28; el.height = 60;
    x.fillStyle = "#fffffff0"; x.fillRect(0, 0, el.width, 60); x.fillStyle = "#1f2b22"; x.font = font; x.textBaseline = "middle"; x.fillText(children, 14, 32);
    const map = new CanvasTexture(el); map.colorSpace = SRGBColorSpace;
    return { map, w: el.width / 150 };
  }, [children]);
  useEffect(() => () => map.dispose(), [map]);
  return <sprite position={p} scale={[w, 0.4, 1]}><spriteMaterial map={map} depthTest={false} /></sprite>;
}

function Planet({ r, c }: { r: number; c: string }) {
  const map = useMemo(() => {
    const el = document.createElement("canvas"); el.width = 128; el.height = 64;
    const x = el.getContext("2d")!; x.fillStyle = c; x.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? "#ffffff22" : "#00000022"; x.fillRect((i * 37) % 128, (i * 23) % 64, 10 + (i % 25), 3); }
    const texture = new CanvasTexture(el); texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [c]);
  useEffect(() => () => map.dispose(), [map]);
  return <mesh><sphereGeometry args={[r, 32, 24]} /><meshStandardMaterial map={map} /></mesh>;
}
/** Partikel yang bergerak di sepanjang lintasan. */
function Flow({ path, c, n = 8, playing, speed }: { path: (u: number) => V; c: string; n?: number; playing: boolean; speed: number }) {
  return <Move playing={playing} speed={speed} run={(t, g) => g.children.forEach((o, i) => o.position.set(...path((t * 0.2 + i / n) % 1)))}>
    {Array.from({ length: n }, (_, i) => <Ball key={i} p={path(i / n)} r={0.09} c={c} />)}</Move>;
}
const line = (a: V, b: V) => (u: number): V => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

/** Sabuk asteroid: satu draw call untuk semua batu. */
function Asteroids() {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current; if (!mesh) return;
    const m = new Matrix4();
    for (let i = 0; i < 90; i++) { const R = 2.85 + (i % 5) * 0.03; mesh.setMatrixAt(i, m.makeTranslation(Math.cos(i * 0.7) * R, 0, Math.sin(i * 0.7) * R)); }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[undefined, undefined, 90]}><sphereGeometry args={[0.025, 8, 6]} /><meshStandardMaterial color="#8d8274" /></instancedMesh>;
}
/** Awan probabilitas: titik acak (deterministik) di sekitar radius tertentu. */
function Cloud({ R, n }: { R: number; n: number }) {
  const data = useMemo(() => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n; const q = Math.sqrt(1 - y * y); const th = i * 2.399963;
      const rr = R + Math.sin(i * 12.9898) * 0.28;
      a.set([Math.cos(th) * q * rr, y * rr, Math.sin(th) * q * rr], i * 3);
    }
    return a;
  }, [R, n]);
  return <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[data, 3]} /></bufferGeometry><pointsMaterial color="#2f6fed" size={0.07} transparent opacity={0.65} /></points>;
}
/** Elektron berpindah-pindah di dalam awannya, bukan mengorbit seperti planet. */
function Electrons({ R, n, seed, playing, speed }: { R: number; n: number; seed: number; playing: boolean; speed: number }) {
  const at = (i: number, k: number): V => { const y = Math.sin((i + 1) * 7.3 + k * 2.1 + seed); const q = Math.sqrt(1 - y * y); const th = (i + 1) * 4.1 + k * 3.7; return [Math.cos(th) * q * R, y * R, Math.sin(th) * q * R]; };
  return <Move playing={playing} speed={speed} run={(t, g) => g.children.forEach((o, i) => o.position.set(...at(i, Math.floor(t * 3))))}>{Array.from({ length: n }, (_, i) => <Ball key={i} p={at(i, 0)} r={0.11} c="#1d4ed8" />)}</Move>;
}
const Box = ({ p, s, c, rz = 0 }: { p: V; s: V; c: string; rz?: number }) => <mesh position={p} rotation={[0, 0, rz]}><boxGeometry args={s} /><meshStandardMaterial color={c} /></mesh>;
/** Panah mendatar: dir 1 ke kanan, -1 ke kiri. */
const Arrow = ({ p, dir }: { p: V; dir: 1 | -1 }) => <group position={p} rotation={[0, 0, (-dir * Math.PI) / 2]}><Cone p={[0, 0.3, 0]} r={0.22} h={0.4} c="#e8590c" /><Cone p={[0, -0.15, 0]} r={0.08} top={0.08} h={0.55} c="#e8590c" /></group>;

/** Penampang dua lempeng di atas astenosfer. */
function PlateSection({ step, ...m }: { step: number; playing: boolean; speed: number }) {
  const mantle = <><Box p={[0, -1.5, 0]} s={[8.4, 1.8, 1.6]} c="#d9772f" /><Tag p={[-2.8, -1.8, 1]}>Astenosfer</Tag></>;
  if (step === 1) return <group>{mantle}
    <Box p={[-2.1, -0.2, 0.05]} s={[4.2, 0.8, 1.7]} c="#7a8f57" />
    <Cone p={[-0.9, 0.75, 0]} r={0.9} h={1.1} c="#8b7355" />
    <Box p={[2.15, -0.25, 0.1]} s={[4.1, 0.45, 1.75]} c="#4f6b7a" />
    <Box p={[-0.8, -1, 0.1]} s={[2.4, 0.45, 1.75]} c="#4f6b7a" rz={0.62} />
    <Flow {...m} c="#ffffff" n={10} path={(u) => (u < 0.6 ? line([3.9, -0.25, 1], [0.15, -0.25, 1])(u / 0.6) : line([0.15, -0.25, 1], [-1.75, -1.65, 1])((u - 0.6) / 0.4))} />
    <Arrow p={[-3, 0.65, 0]} dir={1} /><Arrow p={[2.6, 0.45, 0]} dir={-1} />
    <Tag p={[0, 2.2, 0]}>Konvergen: lempeng saling mendekat</Tag><Tag p={[-0.9, 1.55, 0]}>Pegunungan</Tag><Tag p={[0.6, -1.6, 1]}>Subduksi</Tag>
  </group>;
  return <group>{mantle}
    <Move {...m} run={(t, g) => { const d = 0.25 + ((t * 0.15 + 0.5) % 1) * 0.35; g.children.forEach((o, i) => (o.position.x = i ? d : -d)); }}>
      {[-1, 1].map((s) => <group key={s} position={[s * 0.42, 0, 0]}><Box p={[s * 1.8, -0.3, 0.05]} s={[3.6, 0.6, 1.7]} c="#4f6b7a" /><Arrow p={[s * 1.8, 0.35, 0]} dir={s as 1 | -1} /></group>)}
    </Move>
    <Box p={[0, -0.48, 0]} s={[1.3, 0.24, 1.5]} c="#3a3f45" />
    <Flow {...m} c="#ffd23f" n={8} path={(u) => [0, -2 + u * 1.7, 0.9]} />
    <Tag p={[0, 2.2, 0]}>Divergen: lempeng saling menjauh</Tag><Tag p={[0, 0.8, 0]}>Kerak baru</Tag><Tag p={[1, -1.6, 1]}>Magma naik</Tag>
  </group>;
}
/** Penampang gunung api: setengah kerucut belakang dan bidang potong di depan. */
function Volcano({ step, ...m }: { step: number; playing: boolean; speed: number }) {
  const face = useMemo(() => new Shape([new Vector2(-2.8, -2.4), new Vector2(2.8, -2.4), new Vector2(0.6, 0.4), new Vector2(-0.6, 0.4)]), []);
  return <>
    <mesh position={[0, -1, 0]}><cylinderGeometry args={[0.6, 2.8, 2.8, 32, 1, false, Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#6b5145" side={DoubleSide} /></mesh>
    <mesh><shapeGeometry args={[face]} /><meshStandardMaterial color="#a98467" /></mesh>
    <mesh position={[0, -1.9, 0.05]} scale={[1.2, 0.45, 0.2]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color="#ff6a1a" /></mesh>
    <Box p={[0, -0.55, 0.03]} s={[0.32, 2, 0.06]} c={step > 0 ? "#ff6a1a" : "#5a3a2c"} />
    {step > 0 && <Flow {...m} c="#ffe08a" n={9} path={line([0, -1.9, 0.3], [0, 0.45, 0.2])} />}
    {step === 2 && <>{[-1, 0, 1].map((s) => <Flow key={s} {...m} c="#ff4d00" n={10} path={(u) => [s * u * 2, 0.5 + u * 5 - u * u * 5, s ? 0 : u]} />)}<Flow {...m} c="#9a9a9a" path={line([0, 0.6, 0], [0.8, 3, 0])} /><Tag p={[1.6, 2.8, 0]}>Abu dan gas</Tag></>}
    <Tag p={[0, -2.85, 0.3]}>Ruang magma</Tag><Tag p={[1.5, -0.6, 0.6]}>Saluran magma</Tag>
  </>;
}

function Scene({ id, step, ...m }: { id: string; step: number; playing: boolean; speed: number }) {
  const flow = (a: V, b: V, c: string) => <Flow path={line(a, b)} c={c} {...m} />;
  if (id === "solar") return <><Planet r={0.7} c="#f5a623" /><Tag p={[0, 1.1, 0]}>Matahari</Tag><Asteroids />{["#999999", "#d9a066", "#3b82c4", "#c1440e", "#c99b6d", "#e3cc8f", "#7fd1d8", "#3f5fd1"].map((c, i) => { const R = 1.1 + i * 0.5; const size = i < 4 ? 0.13 : i < 6 ? 0.26 : 0.19;
    return <group key={c}><Ring r={R} /><Move {...m} run={(t, g) => { const a = t / (1 + i * 0.6) + i; g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); g.rotation.y = t; }}><Planet r={size} c={c} /><Tag p={[0, size + 0.25, 0]}>{["Merkurius", "Venus", "Bumi", "Mars", "Jupiter", "Saturnus", "Uranus", "Neptunus"][i]}</Tag>{i === 2 && <Move {...m} run={(t, g) => (g.rotation.y = t * 3)}><Ball p={[0.27, 0, 0]} r={0.045} c="#bbbbbb" /></Move>}{i === 5 && <Ring r={0.42} rot={[1.2, 0, 0]} />}</Move></group>; })}</>;
  if (id === "atom") return <>{Array.from({ length: 12 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 12; const q = Math.sqrt(1 - y * y); const th = i * 2.399963; return <Ball key={i} p={[Math.cos(th) * q * 0.4, y * 0.4, Math.sin(th) * q * 0.4]} r={0.23} c={i % 2 ? "#d94f4f" : "#7c8a99"} />; })}
    <Cloud R={1.5} n={450} /><Cloud R={2.8} n={900} /><Electrons {...m} R={1.5} n={2} seed={1} /><Electrons {...m} R={2.8} n={4} seed={5} />
    <Tag p={[0, -0.95, 0.6]}>{step === 2 ? "Karbon: 6 proton" : "Inti: proton (merah) + neutron (abu)"}</Tag>{step === 1 && <Tag p={[0, 3.45, 0]}>Awan elektron: 2 + 4</Tag>}</>;
  if (id === "heart") return <><Move {...m} run={(t, g) => g.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.07)}>{([[-0.6, 0.7, "#4667b8"], [0.6, 0.7, "#c8434b"], [-0.5, -0.4, "#35529c"], [0.5, -0.5, "#a9323c"]] as const).map(([x, y, c]) => <Ball key={c} p={[x, y, 0]} r={0.75} c={c} />)}</Move>
    {flow([-3, -2, 0], [-0.6, 0.7, 0.9], "#4667b8")}{flow([-0.6, 0.7, 1], [-0.5, -0.4, 1], "#4667b8")}{flow([-0.5, -0.4, 0.9], [-2.2, 2.3, 0.5], "#4667b8")}{flow([-0.5, -0.4, 0.9], [2.2, 2.3, 0.5], "#4667b8")}
    {flow([-2.2, 2.6, 0.5], [0.6, 0.7, 0.9], "#c8434b")}{flow([2.2, 2.6, 0.5], [0.6, 0.7, 0.9], "#c8434b")}{flow([0.6, 0.7, 1], [0.5, -0.5, 1], "#c8434b")}{flow([0.5, -0.5, 0.9], [3, -2, 0], "#c8434b")}
    {[-2.2, 2.2].map((x) => <group key={x}><mesh position={[x, 2.4, 0]} scale={[0.55, 0.85, 0.4]}><sphereGeometry /><meshStandardMaterial color="#e59aa6" /></mesh><Tag p={[x, 3.5, 0]}>Paru-paru</Tag></group>)}
    <Tag p={[-2.2, 0.5, 0]}>Jantung kanan</Tag><Tag p={[2.2, 0.5, 0]}>Jantung kiri</Tag><Tag p={[3, -2.4, 0]}>Ke tubuh</Tag><Tag p={[-3, -2.4, 0]}>Dari tubuh</Tag></>;
  if (id === "plant") return <><Cone p={[0, -1, 0]} r={0.2} top={0.15} h={2.4} c="#5b7f3a" />{[-1, 1].map((s) => <mesh key={s} position={[s, 0, 0]} scale={[1.1, 0.18, 0.6]} rotation={[0, 0, s * 0.3]}><sphereGeometry /><meshStandardMaterial color="#3f9b4f" /></mesh>)}<Ball p={[-2.6, 2.4, 0]} r={0.55} c="#ffc531" />{flow([-2.6, 2.4, 0], [-0.8, 0.1, 0], "#ffc531")}{flow([0, -3, 0], [0, 0, 0], "#3b9be0")}{flow([3, 0.3, 0], [1, 0, 0], "#777777")}{flow([0.8, 0.3, 0], [2.6, 2.4, 0], "#8fd8ff")}<Tag p={[3, 0, 0]}>CO₂</Tag><Tag p={[0, -3.3, 0]}>H₂O</Tag><Tag p={[2.6, 2.7, 0]}>O₂</Tag><Tag p={[0, 0.9, 0]}>Glukosa</Tag></>;
  if (id === "water") return <><Cone p={[2, -1, 0]} r={1.8} h={2.4} c="#7b8b62" /><Cone p={[-1.4, -2.4, 0]} r={2} top={2} h={0.4} c="#2f80c9" />{[-0.6, 0.2, 1].map((x) => <Ball key={x} p={[x, 2.2, 0]} r={0.65} c="#e8eef2" />)}{flow([-2.2, -2.1, 0], [-0.8, 1.7, 0], "#bfe6ff")}{flow([1, 1.7, 0], [1.8, 0.3, 0.6], "#2f80c9")}{flow([2, 0, 1], [-0.6, -2.1, 1], "#2f80c9")}<Tag p={[-2.3, 0, 0]}>Penguapan</Tag><Tag p={[0.2, 3.1, 0]}>Kondensasi</Tag><Tag p={[2.4, 1, 0]}>Hujan</Tag></>;
  if (id === "tectonic") return step === 0 ? <>{[0, 1].map((h) => <group key={h}>{([[2.4, "#5d7f4a"], [2.15, "#c4622d"], [1.4, "#f09a2a"], [0.7, "#ffe27a"]] as const).map(([r, c], i) => <group key={c}><mesh><sphereGeometry args={[r, 40, 24, h ? Math.PI : Math.PI * 1.5, Math.PI / 2]} /><meshStandardMaterial color={c} side={2} /></mesh><mesh position={[0, 0, i * 0.01]} rotation={[0, 0, h ? -Math.PI / 2 : Math.PI / 2]}><circleGeometry args={[r, 40, 0, Math.PI]} /><meshBasicMaterial color={c} side={2} /></mesh></group>)}</group>)}<Tag p={[0, 2.9, 0]}>Kerak · mantel · inti luar · inti dalam</Tag></> : <PlateSection step={step} {...m} />;
  if (id === "volcano") return <Volcano step={step} {...m} />;
  return <>{["Tumbuhan", "Belalang", "Katak", "Ular", "Elang"].map((n, i) => { const x = (i - 2) * 1.4; const y = (i - 2) * 0.9; return <group key={n}><Ball p={[x, y, 0]} r={i === step || (step === 3 && i === 4) ? 0.55 : 0.4} c={["#3f9b4f", "#a5c23a", "#2e8b74", "#b07a3c", "#7a4b32"][i]} /><Tag p={[x, y - 0.75, 0]}>{n}</Tag>{i < 4 && flow([x, y, 0], [x + 1.4, y + 0.9, 0], "#ffc531")}</group>; })}</>;
}
/** Posisi sorotan tiap tahap: x, y, z, radius, datar. */
const FOCUS: Record<string, number[][]> = {
  solar: [[0, 0, 0, 0.95, 1], [0, 0, 0, 2.75, 1], [0, 0, 0, 4.7, 1]],
  plant: [[-2.6, 2.4, 0, 0.8], [0, -1.8, 0, 1], [2.6, 2.4, 0, 0.7]],
  atom: [[0, 0, 0, 0.8], [0, 0, 0, 3.15], [0, 0, 0, 0.8]],
  water: [[-1.4, -1.8, 0, 1.2], [0.2, 2.2, 0, 1.6], [1.5, 0.8, 0, 0.9]],
  heart: [[-1.8, -0.65, 0.9, 0.6], [0, 2.4, 0, 2.95], [1.75, -1.25, 0.9, 0.6]],
  volcano: [[0, -1.9, 0.4, 1.35], [0, -0.6, 0.4, 0.7], [0, 1.8, 0, 2]],
};
function Focus({ id, step, ...m }: { id: string; step: number; playing: boolean; speed: number }) {
  const f = FOCUS[id]?.[step];
  if (!f) return null;
  const [x, y, z, r, flat] = f;
  return <group position={[x, y, z]} rotation={[flat ? Math.PI / 2 : 0, 0, 0]}><Move {...m} run={(t, g) => g.scale.setScalar(1 + Math.sin(t * 4) * 0.04)}><mesh><torusGeometry args={[r, 0.045, 8, 96]} /><meshBasicMaterial color="#e8590c" /></mesh></Move></group>;
}
function Fit() {
  const { camera, size } = useThree();
  useEffect(() => { const c = camera as PerspectiveCamera; const aspect = size.width / Math.max(size.height, 1); const scale = Math.max(1, 1.25 / aspect); c.position.set(0, 4 * scale, 11 * scale); c.lookAt(0, 0, 0); }, [camera, size]);
  return null;
}
export default function Lesson3D(p: { id: string; step: number; playing: boolean; speed: number }) {
  return <Canvas frameloop={p.playing ? "always" : "demand"} dpr={[1, 1.5]} camera={{ fov: 45, near: 0.1, far: 100 }} gl={{ antialias: true, alpha: false, powerPreference: "default" }} fallback={<div className="grid h-full place-items-center p-6 text-center text-sm text-ink-soft">Perangkat atau browser ini belum mendukung WebGL. Coba perbarui browser atau gunakan perangkat lain.</div>}><Fit /><color attach="background" args={["#f4f5ed"]} /><ambientLight intensity={1.1} /><directionalLight position={[4, 6, 5]} intensity={1.6} /><Scene {...p} /><Focus {...p} /><OrbitControls makeDefault enablePan={false} minDistance={5} maxDistance={30} enableDamping dampingFactor={0.08} /></Canvas>;
}
