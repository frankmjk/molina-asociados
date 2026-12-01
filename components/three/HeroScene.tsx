"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type SceneProps = {
  /** Escala de densidad: 1 en escritorio, menor en móvil. */
  density: number;
  light: boolean;
  reduced: boolean;
  interactive: boolean;
};

const GOLD = new THREE.Color("#CA9A56");
const CHAMPAGNE = new THREE.Color("#DFBA7D");
const BRONZE = new THREE.Color("#9A7032");

/** Pequeño generador pseudoaleatorio determinista: misma escena en cada carga. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function useScrollProgress() {
  const p = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      p.current = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return p;
}

/** Núcleo: icosaedro metálico facetado + aristas doradas + un octaedro interior en contrarrotación. */
function Core({ light }: { light: boolean }) {
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.LineSegments>(null);

  const { solid, edges, innerEdges } = useMemo(() => {
    const solid = new THREE.IcosahedronGeometry(1.25, 0);
    const edges = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.32, 1), 1);
    const innerEdges = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.62, 0));
    return { solid, edges, innerEdges };
  }, []);

  useEffect(() => () => [solid, edges, innerEdges].forEach((g) => g.dispose()), [solid, edges, innerEdges]);

  useFrame((_, dt) => {
    if (outer.current) outer.current.rotation.y += dt * 0.12;
    if (inner.current) {
      inner.current.rotation.y -= dt * 0.35;
      inner.current.rotation.x += dt * 0.18;
    }
  });

  return (
    <group ref={outer}>
      <mesh geometry={solid}>
        <meshStandardMaterial
          color={light ? "#f1e2c6" : "#3a2c1a"}
          metalness={0.55}
          roughness={0.38}
          flatShading
          transparent
          opacity={light ? 0.4 : 0.92}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={light ? BRONZE : GOLD} transparent opacity={light ? 0.7 : 0.75} />
      </lineSegments>
      <lineSegments ref={inner} geometry={innerEdges}>
        <lineBasicMaterial color={CHAMPAGNE} transparent opacity={0.9} />
      </lineSegments>
    </group>
  );
}

/** Anillos de partículas doradas (órbitas) + polvo disperso. */
function Particles({ density, light }: { density: number; light: boolean }) {
  const ref = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const rand = mulberry32(7);
    const ringCount = Math.round(1600 * density);
    const dustCount = Math.round(500 * density);
    const total = ringCount + dustCount;
    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const c = new THREE.Color();

    for (let i = 0; i < ringCount; i++) {
      // Dos órbitas inclinadas, con dispersión gaussiana aproximada alrededor del radio
      const ring = i % 2;
      const angle = rand() * Math.PI * 2;
      const radius = (ring ? 2.45 : 3.05) + (rand() + rand() + rand() - 1.5) * 0.22;
      const y = (rand() - 0.5) * 0.12;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const tilt = ring ? 0.42 : -0.28;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
      positions[i * 3 + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
      c.copy(light ? BRONZE : GOLD).lerp(light ? GOLD : CHAMPAGNE, rand());
      c.toArray(colors, i * 3);
    }
    for (let i = ringCount; i < total; i++) {
      // Polvo en una cáscara esférica amplia
      const u = rand() * 2 - 1;
      const t = rand() * Math.PI * 2;
      const r = 3.4 + rand() * 2.6;
      const s = Math.sqrt(1 - u * u);
      positions[i * 3] = r * s * Math.cos(t);
      positions[i * 3 + 1] = r * u * 0.7;
      positions[i * 3 + 2] = r * s * Math.sin(t);
      c.copy(light ? BRONZE : GOLD).multiplyScalar(0.75 + rand() * 0.25);
      c.toArray(colors, i * 3);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, [density, light]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y -= dt * 0.04;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={light ? 0.03 : 0.026}
        sizeAttenuation
        vertexColors
        transparent
        opacity={light ? 0.75 : 0.9}
        depthWrite={false}
        blending={light ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Grupo raíz: reacciona al cursor (PC) y al scroll (todos) con amortiguación. */
function Rig({ children, interactive }: { children: React.ReactNode; interactive: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const scroll = useScrollProgress();

  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const px = interactive ? state.pointer.x : 0;
    const py = interactive ? state.pointer.y : 0;
    const s = scroll.current;
    const d = THREE.MathUtils.damp;
    g.rotation.x = d(g.rotation.x, 0.28 - py * 0.22 + s * 0.6, 3, dt);
    g.rotation.z = d(g.rotation.z, px * -0.08, 3, dt);
    g.position.x = d(g.position.x, px * 0.25, 2.5, dt);
    g.position.y = d(g.position.y, py * 0.15 + s * 0.9, 2.5, dt);
    const scale = 1 - s * 0.18;
    g.scale.setScalar(d(g.scale.x, scale, 3, dt));
  });

  return <group ref={ref}>{children}</group>;
}

export default function HeroScene({ density, light, reduced, interactive }: SceneProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [dpr, setDpr] = useState<number>(Math.min(density < 1 ? 1.5 : 2, typeof window !== "undefined" ? window.devicePixelRatio : 1));

  // Se pausa por completo cuando el hero sale de pantalla o la pestaña está oculta
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    const onVis = () => setVisible(!document.hidden && el.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div
      ref={wrap}
      className="pointer-events-none absolute inset-0 transition-opacity duration-[1200ms] ease-out"
      style={{ opacity: ready ? 1 : 0 }}
    >
      <Canvas
        dpr={dpr}
        frameloop={reduced ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0, 8.2], fov: 38 }}
        gl={{ antialias: density >= 1, alpha: true, powerPreference: "high-performance" }}
        onCreated={() => setReady(true)}
        // Nunca intercepta clics: los eventos del cursor se leen desde <body>
        eventSource={document.body}
        eventPrefix="client"
        style={{ pointerEvents: "none" }}
        aria-hidden
      >
        {/* Si el equipo no sostiene los fps, baja la resolución en lugar de tartamudear */}
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <ambientLight intensity={light ? 0.9 : 0.35} />
        <directionalLight position={[4, 5, 6]} intensity={light ? 1.4 : 2.2} color="#DFBA7D" />
        <pointLight position={[-5, -2, 3]} intensity={18} color="#CA9A56" distance={14} />
        <Rig interactive={interactive}>
          <Core light={light} />
          <Particles density={density} light={light} />
        </Rig>
      </Canvas>
    </div>
  );
}
