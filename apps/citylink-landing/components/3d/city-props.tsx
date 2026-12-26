"use client";

import { useRef, type MutableRefObject, type ThreeEvent } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  STATUS_COLORS,
  type CityStatus,
  type TruckRoute,
  type WasteBinId,
  type WasteSimState,
} from "@/lib/data/interactive-city";

type InteractProps = {
  selected?: boolean;
  dimmed?: boolean;
  status?: CityStatus;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  interactive?: boolean;
};

function useDim(dimmed?: boolean) {
  return {
    transparent: !!dimmed,
    opacity: dimmed ? 0.18 : 1,
  };
}

export function interactiveHandlers(
  interactive: boolean | undefined,
  onClick?: (e: ThreeEvent<MouseEvent>) => void
) {
  if (!interactive) return {};
  return {
    onClick,
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      document.body.style.cursor = "auto";
    },
  };
}

function HighlightRing({ visible, color = "#22d3ee" }: { visible: boolean; color?: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.z = state.clock.elapsedTime * 0.8;
    const s = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.06;
    ref.current.scale.setScalar(s);
  });
  if (!visible) return null;
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
      <ringGeometry args={[0.38, 0.5, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} side={THREE.DoubleSide} />
    </mesh>
  );
}


/** Street dumpster — lid, wheels, fill gauge (status / live collection) */
export function SmartBin({
  position,
  selected,
  dimmed,
  status = "ok",
  onClick,
  interactive,
  binId,
  wasteSim,
}: InteractProps & {
  position: [number, number, number];
  binId?: WasteBinId;
  wasteSim?: MutableRefObject<WasteSimState>;
}) {
  const accent = STATUS_COLORS[status];
  const dim = useDim(dimmed);
  const body = selected ? accent : "#0f766e";
  const fallbackFill =
    status === "critical" ? 0.92 : status === "warning" ? 0.72 : status === "active" ? 0.45 : 0.35;

  const fillMesh = useRef<THREE.Mesh>(null);
  const lid = useRef<THREE.Mesh>(null);
  const pulse = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const fill =
      binId && wasteSim ? Math.max(0.08, Math.min(1, wasteSim.current.fills[binId])) : fallbackFill;
    const collecting = !!(binId && wasteSim && wasteSim.current.collecting === binId);

    if (fillMesh.current) {
      const h = Math.max(0.06, fill * 0.28);
      fillMesh.current.scale.y = h / 0.28;
      fillMesh.current.position.y = 0.18 + fill * 0.14;
      const mat = fillMesh.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = collecting ? 0.95 : selected ? 0.7 : 0.4;
    }
    if (lid.current) {
      lid.current.rotation.x = collecting ? -1.05 : -0.35;
    }
    if (pulse.current) {
      pulse.current.visible = collecting;
      if (collecting) {
        const s = 1 + Math.sin(performance.now() * 0.012) * 0.25;
        pulse.current.scale.setScalar(s);
      }
    }
  });

  return (
    <group position={position} {...interactiveHandlers(interactive, onClick)}>
      <HighlightRing visible={!!selected} color={accent} />

      {/* base / feet */}
      <mesh position={[-0.12, 0.04, 0.1]}>
        <boxGeometry args={[0.06, 0.08, 0.06]} />
        <meshStandardMaterial color="#1e293b" {...dim} />
      </mesh>
      <mesh position={[0.12, 0.04, 0.1]}>
        <boxGeometry args={[0.06, 0.08, 0.06]} />
        <meshStandardMaterial color="#1e293b" {...dim} />
      </mesh>
      <mesh position={[-0.12, 0.04, -0.1]}>
        <boxGeometry args={[0.06, 0.08, 0.06]} />
        <meshStandardMaterial color="#1e293b" {...dim} />
      </mesh>
      <mesh position={[0.12, 0.04, -0.1]}>
        <boxGeometry args={[0.06, 0.08, 0.06]} />
        <meshStandardMaterial color="#1e293b" {...dim} />
      </mesh>

      {/* dumpster body */}
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[0.38, 0.42, 0.3]} />
        <meshStandardMaterial color={body} metalness={0.35} roughness={0.45} {...dim} />
      </mesh>

      {/* front panel / hatch */}
      <mesh position={[0, 0.3, 0.16]}>
        <boxGeometry args={[0.32, 0.28, 0.02]} />
        <meshStandardMaterial color="#115e59" metalness={0.4} roughness={0.4} {...dim} />
      </mesh>

      {/* fill level window */}
      <mesh ref={fillMesh} position={[0, 0.18 + fallbackFill * 0.14, 0.175]}>
        <boxGeometry args={[0.2, 0.28, 0.015]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={selected ? 0.7 : 0.4}
          {...dim}
        />
      </mesh>

      {/* lid (opens wider while collecting) */}
      <mesh ref={lid} position={[0, 0.58, -0.02]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[0.4, 0.04, 0.34]} />
        <meshStandardMaterial color="#134e4a" metalness={0.5} roughness={0.35} {...dim} />
      </mesh>
      {/* lid hinge bar */}
      <mesh position={[0, 0.54, -0.14]}>
        <boxGeometry args={[0.42, 0.03, 0.04]} />
        <meshStandardMaterial color="#0f172a" {...dim} />
      </mesh>

      {/* collection pulse */}
      <mesh ref={pulse} position={[0, 0.85, 0]} visible={false}>
        <sphereGeometry args={[0.08, 10, 10]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.75} />
      </mesh>

      {/* side wheels */}
      <mesh position={[-0.2, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.05, 12]} />
        <meshStandardMaterial color="#111827" {...dim} />
      </mesh>
      <mesh position={[0.2, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.05, 12]} />
        <meshStandardMaterial color="#111827" {...dim} />
      </mesh>
    </group>
  );
}

/** Waste collection truck — cab + hopper + wheels; optional road route + bin pickup */
export function Vehicle({
  position,
  color = "#4c1d95",
  selected,
  dimmed,
  status = "active",
  onClick,
  interactive,
  animate = true,
  route,
  wasteSim,
}: InteractProps & {
  position: [number, number, number];
  color?: string;
  animate?: boolean;
  route?: TruckRoute;
  wasteSim?: MutableRefObject<WasteSimState>;
}) {
  const ref = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group>(null);
  const loadGlow = useRef<THREE.Mesh>(null);
  const accent = STATUS_COLORS[status];
  const dim = useDim(dimmed);
  const body = selected ? accent : color;

  const nav = useRef({
    // Offset start so the two trucks are not stacked at the crossroads
    index: route?.truckId === "truck_b" ? 3 : 0,
    dwellLeft: 0,
    collecting: false as boolean,
    collectBin: null as WasteBinId | null,
    initialized: false,
  });

  useFrame((state, delta) => {
    if (!ref.current) return;

    // Hero / simple idle motion
    if (!route) {
      if (animate) {
        ref.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * 0.5) * 0.3;
      }
      return;
    }

    const wp = route.waypoints;
    if (!wp.length) return;
    const n = nav.current;
    if (!n.initialized) {
      const startWp = wp[n.index] ?? wp[0];
      ref.current.position.set(...startWp.position);
      n.initialized = true;
    }
    const target = wp[n.index];
    const dt = Math.min(delta, 0.05);

    // One truck owns slow refill so levels rise between pickups
    if (wasteSim && route.truckId === "truck_a") {
      (["bin_a", "bin_b", "bin_c"] as WasteBinId[]).forEach((id) => {
        if (wasteSim.current.collecting === id) return;
        wasteSim.current.fills[id] = Math.min(0.96, wasteSim.current.fills[id] + dt * 0.02);
      });
    }

    if (n.dwellLeft > 0) {
      n.dwellLeft -= dt;
      if (n.collecting && n.collectBin && wasteSim) {
        wasteSim.current.collecting = n.collectBin;
        wasteSim.current.fills[n.collectBin] = Math.max(
          0.1,
          wasteSim.current.fills[n.collectBin] - dt * 0.4
        );
      }
      if (loadGlow.current) {
        const mat = loadGlow.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.6 + Math.sin(state.clock.elapsedTime * 8) * 0.4;
      }
      if (n.dwellLeft <= 0) {
        if (n.collectBin && wasteSim) {
          wasteSim.current.fills[n.collectBin] = 0.12;
          if (wasteSim.current.collecting === n.collectBin) {
            wasteSim.current.collecting = null;
          }
        }
        n.collecting = false;
        n.collectBin = null;
        n.index = (n.index + 1) % wp.length;
      }
      return;
    }

    const [tx, ty, tz] = target.position;
    const pos = ref.current.position;
    const dx = tx - pos.x;
    const dz = tz - pos.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.06) {
      pos.set(tx, ty, tz);
      if (target.collectBin) {
        n.collecting = true;
        n.collectBin = target.collectBin;
        n.dwellLeft = target.dwell ?? 2.2;
        if (wasteSim) wasteSim.current.collecting = target.collectBin;
      } else if (target.dwell) {
        n.dwellLeft = target.dwell;
      } else {
        n.index = (n.index + 1) % wp.length;
      }
      return;
    }

    const step = route.speed * dt;
    const ux = dx / dist;
    const uz = dz / dist;
    pos.x += ux * Math.min(step, dist);
    pos.z += uz * Math.min(step, dist);
    pos.y = ty;
    // Cab faces local -X
    ref.current.rotation.y = Math.atan2(uz, -ux);

    if (wheels.current) {
      // Axle is local Z — spin around it
      wheels.current.children.forEach((w) => {
        w.rotation.z -= step * 5.5;
      });
    }
    if (loadGlow.current) {
      const mat = loadGlow.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = selected ? 0.8 : 0.45;
    }
  });

  const start = route?.waypoints[0]?.position ?? position;
  const hopper = selected ? body : "#334155";
  const paint = body;

  return (
    <group ref={ref} position={start} {...interactiveHandlers(interactive, onClick)}>
      <HighlightRing visible={!!selected} color={accent} />

      {/* undercarriage / frame */}
      <mesh position={[0.02, 0.07, 0]}>
        <boxGeometry args={[0.86, 0.06, 0.3]} />
        <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.45} {...dim} />
      </mesh>
      {/* fuel tank */}
      <mesh position={[0.05, 0.14, -0.17]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.18, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} {...dim} />
      </mesh>

      {/* front bumper */}
      <mesh position={[-0.44, 0.12, 0]}>
        <boxGeometry args={[0.08, 0.1, 0.34]} />
        <meshStandardMaterial color="#111827" metalness={0.4} roughness={0.5} {...dim} />
      </mesh>
      {/* grille */}
      <mesh position={[-0.42, 0.24, 0]}>
        <boxGeometry args={[0.04, 0.12, 0.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.25} {...dim} />
      </mesh>
      {/* headlights */}
      <mesh position={[-0.45, 0.2, 0.12]}>
        <boxGeometry args={[0.04, 0.05, 0.06]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fde68a"
          emissiveIntensity={0.55}
          {...dim}
        />
      </mesh>
      <mesh position={[-0.45, 0.2, -0.12]}>
        <boxGeometry args={[0.04, 0.05, 0.06]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fde68a"
          emissiveIntensity={0.55}
          {...dim}
        />
      </mesh>

      {/* cab lower */}
      <mesh position={[-0.24, 0.26, 0]}>
        <boxGeometry args={[0.32, 0.22, 0.34]} />
        <meshStandardMaterial color={paint} metalness={0.35} roughness={0.4} {...dim} />
      </mesh>
      {/* cab upper / roof */}
      <mesh position={[-0.22, 0.44, 0]}>
        <boxGeometry args={[0.28, 0.16, 0.32]} />
        <meshStandardMaterial color={paint} metalness={0.3} roughness={0.42} {...dim} />
      </mesh>
      {/* windshield (angled look via thin box) */}
      <mesh position={[-0.38, 0.4, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.03, 0.18, 0.28]} />
        <meshStandardMaterial
          color="#bae6fd"
          metalness={0.85}
          roughness={0.08}
          emissive="#38bdf8"
          emissiveIntensity={0.12}
          {...dim}
        />
      </mesh>
      {/* side windows */}
      <mesh position={[-0.22, 0.42, 0.17]}>
        <boxGeometry args={[0.18, 0.1, 0.02]} />
        <meshStandardMaterial color="#7dd3fc" metalness={0.7} roughness={0.12} {...dim} />
      </mesh>
      <mesh position={[-0.22, 0.42, -0.17]}>
        <boxGeometry args={[0.18, 0.1, 0.02]} />
        <meshStandardMaterial color="#7dd3fc" metalness={0.7} roughness={0.12} {...dim} />
      </mesh>
      {/* door seam */}
      <mesh position={[-0.18, 0.28, 0.175]}>
        <boxGeometry args={[0.02, 0.18, 0.01]} />
        <meshStandardMaterial color="#0f172a" {...dim} />
      </mesh>
      {/* mirrors */}
      <mesh position={[-0.34, 0.4, 0.22]}>
        <boxGeometry args={[0.06, 0.05, 0.03]} />
        <meshStandardMaterial color="#1e293b" {...dim} />
      </mesh>
      <mesh position={[-0.34, 0.4, -0.22]}>
        <boxGeometry args={[0.06, 0.05, 0.03]} />
        <meshStandardMaterial color="#1e293b" {...dim} />
      </mesh>
      {/* amber roof beacon */}
      <mesh ref={loadGlow} position={[-0.22, 0.56, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 0.06, 10]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={selected ? 0.9 : 0.55}
          {...dim}
        />
      </mesh>

      {/* hopper body */}
      <mesh position={[0.22, 0.34, 0]}>
        <boxGeometry args={[0.5, 0.38, 0.36]} />
        <meshStandardMaterial color={hopper} metalness={0.45} roughness={0.4} {...dim} />
      </mesh>
      {/* hopper top lid panels */}
      <mesh position={[0.1, 0.56, 0]}>
        <boxGeometry args={[0.22, 0.04, 0.34]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} {...dim} />
      </mesh>
      <mesh position={[0.34, 0.56, 0]}>
        <boxGeometry args={[0.22, 0.04, 0.34]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} {...dim} />
      </mesh>
      {/* side reflective stripe */}
      <mesh position={[0.22, 0.28, 0.185]}>
        <boxGeometry args={[0.42, 0.05, 0.015]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive={accent}
          emissiveIntensity={0.25}
          {...dim}
        />
      </mesh>
      <mesh position={[0.22, 0.28, -0.185]}>
        <boxGeometry args={[0.42, 0.05, 0.015]} />
        <meshStandardMaterial color="#f8fafc" {...dim} />
      </mesh>
      {/* rear loader / packer */}
      <mesh position={[0.5, 0.32, 0]}>
        <boxGeometry args={[0.1, 0.34, 0.34]} />
        <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} {...dim} />
      </mesh>
      {/* hydraulic arms */}
      <mesh position={[0.42, 0.5, 0.14]} rotation={[0, 0, 0.4]}>
        <boxGeometry args={[0.22, 0.035, 0.035]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.55} roughness={0.35} {...dim} />
      </mesh>
      <mesh position={[0.42, 0.5, -0.14]} rotation={[0, 0, 0.4]}>
        <boxGeometry args={[0.22, 0.035, 0.035]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.55} roughness={0.35} {...dim} />
      </mesh>
      {/* taillights */}
      <mesh position={[0.56, 0.22, 0.12]}>
        <boxGeometry args={[0.03, 0.06, 0.06]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} {...dim} />
      </mesh>
      <mesh position={[0.56, 0.22, -0.12]}>
        <boxGeometry args={[0.03, 0.06, 0.06]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} {...dim} />
      </mesh>
      {/* exhaust stack */}
      <mesh position={[0.02, 0.55, -0.14]}>
        <cylinderGeometry args={[0.02, 0.025, 0.35, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.3} {...dim} />
      </mesh>

      {/* wheels — axle along Z (left/right), standing on the road */}
      <group ref={wheels}>
        {(
          [
            [-0.26, 0.095, 0.19],
            [-0.26, 0.095, -0.19],
            [0.3, 0.095, 0.19],
            [0.3, 0.095, -0.19],
          ] as [number, number, number][]
        ).map((p, i) => {
          const outward = p[2] > 0 ? 1 : -1;
          return (
            <group key={i} position={p}>
              {/* rubber tire (cylinder axis = Z via rotateX) */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.1, 0.1, 0.08, 18]} />
                <meshStandardMaterial color="#0a0a0a" roughness={0.95} metalness={0.05} {...dim} />
              </mesh>
              {/* tire sidewall bulge */}
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, outward * 0.01]}>
                <cylinderGeometry args={[0.105, 0.09, 0.02, 18]} />
                <meshStandardMaterial color="#171717" roughness={0.9} {...dim} />
              </mesh>
              {/* rim */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.058, 0.058, 0.085, 14]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} {...dim} />
              </mesh>
              {/* hub */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.09, 10]} />
                <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} {...dim} />
              </mesh>
              {/* outer rim face */}
              <mesh position={[0, 0, outward * 0.042]}>
                <circleGeometry args={[0.055, 14]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.65} roughness={0.3} {...dim} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/** HQ / landmark building with windows + roof dish */
export function Building({
  position,
  height,
  color,
  selected,
  dimmed,
  status = "ok",
  onClick,
  interactive,
  landmark = false,
}: InteractProps & {
  position: [number, number, number];
  height: number;
  color: string;
  landmark?: boolean;
}) {
  const accent = STATUS_COLORS[status];
  const dim = useDim(dimmed);
  const w = landmark ? 0.7 : 0.55;
  const d = landmark ? 0.65 : 0.55;
  const bodyColor = selected ? accent : color;

  const floors = Math.max(2, Math.floor(height / 0.35));

  return (
    <group position={position} {...interactiveHandlers(interactive, onClick)}>
      <HighlightRing visible={!!selected} color={accent} />

      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[w, height, d]} />
        <meshStandardMaterial
          color={bodyColor}
          metalness={0.25}
          roughness={0.55}
          emissive={selected ? accent : "#000000"}
          emissiveIntensity={selected ? 0.25 : 0}
          {...dim}
        />
      </mesh>

      {/* window grid */}
      {Array.from({ length: floors }).map((_, fi) => {
        const y = 0.22 + fi * (height / floors);
        return (
          <group key={fi}>
            {[-0.16, 0.16].map((x) => (
              <mesh key={`${fi}-${x}`} position={[x, y, d / 2 + 0.01]}>
                <boxGeometry args={[0.12, 0.12, 0.02]} />
                <meshStandardMaterial
                  color="#bae6fd"
                  emissive="#38bdf8"
                  emissiveIntensity={landmark || selected ? 0.35 : 0.12}
                  {...dim}
                />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* entrance canopy for landmark */}
      {landmark && (
        <>
          <mesh position={[0, 0.18, d / 2 + 0.08]}>
            <boxGeometry args={[0.35, 0.04, 0.16]} />
            <meshStandardMaterial color="#0f172a" {...dim} />
          </mesh>
          <mesh position={[0, 0.1, d / 2 + 0.01]}>
            <boxGeometry args={[0.18, 0.2, 0.02]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={0.4}
              {...dim}
            />
          </mesh>
          {/* roof dish */}
          <mesh position={[0.15, height + 0.08, 0]} rotation={[0.4, 0.3, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.02, 16]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.2} {...dim} />
          </mesh>
          <mesh position={[0.15, height + 0.02, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.12, 6]} />
            <meshStandardMaterial color="#64748b" {...dim} />
          </mesh>
          {/* antenna */}
          <mesh position={[-0.18, height + 0.2, 0]}>
            <cylinderGeometry args={[0.015, 0.02, 0.4, 6]} />
            <meshStandardMaterial color="#94a3b8" {...dim} />
          </mesh>
          <mesh position={[-0.18, height + 0.42, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={0.6}
              {...dim}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Traffic signal with red / amber / green lamps */
export function IntersectionMarker({
  position,
  selected,
  dimmed,
  status = "ok",
  onClick,
  interactive,
}: InteractProps & { position: [number, number, number] }) {
  const accent = STATUS_COLORS[status];
  const dim = useDim(dimmed);
  const lightsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!lightsRef.current) return;
    const t = Math.floor(state.clock.elapsedTime * 1.2) % 3;
    lightsRef.current.children.forEach((child, i) => {
      const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      const on = status === "critical" ? i === 0 : status === "warning" ? i === 1 : i === t;
      mat.emissiveIntensity = on ? (selected ? 1.2 : 0.9) : 0.05;
    });
  });

  return (
    <group position={position} {...interactiveHandlers(interactive, onClick)}>
      <HighlightRing visible={!!selected} color={accent} />

      {/* base */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.08, 8]} />
        <meshStandardMaterial color="#334155" {...dim} />
      </mesh>
      {/* pole */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.035, 0.04, 1.0, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} {...dim} />
      </mesh>
      {/* arm */}
      <mesh position={[0.18, 1.05, 0]}>
        <boxGeometry args={[0.36, 0.04, 0.04]} />
        <meshStandardMaterial color="#334155" {...dim} />
      </mesh>
      {/* signal housing */}
      <mesh position={[0.32, 0.95, 0]}>
        <boxGeometry args={[0.14, 0.42, 0.12]} />
        <meshStandardMaterial color="#0f172a" {...dim} />
      </mesh>
      {/* lamps */}
      <group ref={lightsRef}>
        <mesh position={[0.32, 1.08, 0.07]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.9} {...dim} />
        </mesh>
        <mesh position={[0.32, 0.95, 0.07]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.05} {...dim} />
        </mesh>
        <mesh position={[0.32, 0.82, 0.07]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.05} {...dim} />
        </mesh>
      </group>
      {/* crosswalk hint */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.28]}>
        <planeGeometry args={[0.35, 0.08]} />
        <meshBasicMaterial color="#f8fafc" transparent opacity={dimmed ? 0.1 : 0.55} />
      </mesh>
    </group>
  );
}

/** Weather station — mast, anemometer, solar panel, rain gauge */
export function WeatherStation({
  position,
  selected,
  dimmed,
  status = "ok",
  onClick,
  interactive,
}: InteractProps & { position: [number, number, number] }) {
  const accent = STATUS_COLORS[status];
  const dim = useDim(dimmed);
  const cups = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (cups.current) cups.current.rotation.y = state.clock.elapsedTime * 2.2;
  });

  return (
    <group position={position} {...interactiveHandlers(interactive, onClick)}>
      <HighlightRing visible={!!selected} color={accent} />

      {/* concrete pad */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.16, 0.18, 0.06, 8]} />
        <meshStandardMaterial color="#94a3b8" {...dim} />
      </mesh>
      {/* mast */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 1.0, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} {...dim} />
      </mesh>

      {/* instrument box */}
      <mesh position={[0.12, 0.45, 0]}>
        <boxGeometry args={[0.14, 0.18, 0.1]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.2} roughness={0.5} {...dim} />
      </mesh>
      <mesh position={[0.12, 0.45, 0.055]}>
        <boxGeometry args={[0.08, 0.06, 0.02]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={selected ? 0.7 : 0.35}
          {...dim}
        />
      </mesh>

      {/* solar panel */}
      <mesh position={[-0.14, 0.55, 0]} rotation={[0.5, 0.4, 0]}>
        <boxGeometry args={[0.22, 0.02, 0.16]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.5} roughness={0.25} {...dim} />
      </mesh>
      <mesh position={[-0.14, 0.56, 0]} rotation={[0.5, 0.4, 0]}>
        <boxGeometry args={[0.18, 0.005, 0.12]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.2} {...dim} />
      </mesh>

      {/* rain gauge */}
      <mesh position={[0.16, 0.2, 0.12]}>
        <cylinderGeometry args={[0.05, 0.04, 0.22, 10]} />
        <meshStandardMaterial color="#cbd5e1" transparent opacity={dimmed ? 0.18 : 0.75} />
      </mesh>

      {/* anemometer */}
      <group ref={cups} position={[0, 1.1, 0]}>
        <mesh>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.4}
            {...dim}
          />
        </mesh>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a, i) => (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.01, 0.01, 0.22, 6]} />
              <meshStandardMaterial color="#94a3b8" {...dim} />
            </mesh>
            <mesh position={[0.26, 0, 0]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#f8fafc" {...dim} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/** CCTV on pole — housing, lens, IR blink */
export function CameraMarker({
  position,
  selected,
  dimmed,
  status = "critical",
  onClick,
  interactive,
}: InteractProps & { position: [number, number, number] }) {
  const accent = STATUS_COLORS[status];
  const dim = useDim(dimmed);
  const blink = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!blink.current) return;
    const mat = blink.current.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = 0.2 + (Math.sin(state.clock.elapsedTime * 5) + 1) * 0.5;
  });

  return (
    <group position={position} {...interactiveHandlers(interactive, onClick)}>
      <HighlightRing visible={!!selected} color={accent} />

      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.08, 8]} />
        <meshStandardMaterial color="#334155" {...dim} />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.035, 0.04, 1.2, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.35} {...dim} />
      </mesh>

      {/* mount arm */}
      <mesh position={[0.14, 1.2, 0]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.28, 0.04, 0.04]} />
        <meshStandardMaterial color="#1e293b" {...dim} />
      </mesh>

      {/* camera body */}
      <mesh position={[0.28, 1.12, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.28, 0.14, 0.14]} />
        <meshStandardMaterial color="#0f172a" metalness={0.4} roughness={0.4} {...dim} />
      </mesh>
      {/* lens hood */}
      <mesh position={[0.42, 1.08, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.06, 0.07, 0.1, 12]} />
        <meshStandardMaterial color="#111827" {...dim} />
      </mesh>
      {/* lens glass */}
      <mesh position={[0.48, 1.06, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 0.03, 16]} />
        <meshStandardMaterial
          color="#67e8f9"
          emissive="#22d3ee"
          emissiveIntensity={0.45}
          metalness={0.8}
          roughness={0.1}
          {...dim}
        />
      </mesh>
      {/* IR / status LED */}
      <mesh ref={blink} position={[0.22, 1.2, 0.08]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.6} {...dim} />
      </mesh>
    </group>
  );
}

/** Air-quality IoT node — vented box + antenna */
export function AirSensorMarker({
  position,
  selected,
  dimmed,
  status = "warning",
  onClick,
  interactive,
}: InteractProps & { position: [number, number, number] }) {
  const accent = STATUS_COLORS[status];
  const dim = useDim(dimmed);
  const pulse = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!pulse.current) return;
    const s = 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.12;
    pulse.current.scale.setScalar(s);
  });

  return (
    <group position={position} {...interactiveHandlers(interactive, onClick)}>
      <HighlightRing visible={!!selected} color={accent} />

      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.08, 8]} />
        <meshStandardMaterial color="#64748b" {...dim} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.03, 0.035, 0.55, 8]} />
        <meshStandardMaterial color="#475569" {...dim} />
      </mesh>

      {/* sensor enclosure */}
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[0.28, 0.32, 0.2]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.15} roughness={0.55} {...dim} />
      </mesh>
      {/* vents */}
      {[-0.06, 0, 0.06].map((y, i) => (
        <mesh key={i} position={[0, 0.68 + y, 0.105]}>
          <boxGeometry args={[0.18, 0.025, 0.02]} />
          <meshStandardMaterial color="#334155" {...dim} />
        </mesh>
      ))}
      {/* status face */}
      <mesh ref={pulse} position={[0, 0.78, 0.11]}>
        <circleGeometry args={[0.05, 16]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={selected ? 0.9 : 0.5}
          {...dim}
        />
      </mesh>

      {/* antenna */}
      <mesh position={[0.08, 0.98, 0]}>
        <cylinderGeometry args={[0.01, 0.012, 0.28, 6]} />
        <meshStandardMaterial color="#94a3b8" {...dim} />
      </mesh>
      <mesh position={[0.08, 1.14, 0]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.5} {...dim} />
      </mesh>
    </group>
  );
}

export function SensorNode({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2.5) * 0.2);
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.05, 8, 8]} />
      <meshBasicMaterial color="#22d3ee" transparent opacity={0.9} />
    </mesh>
  );
}

/** Ambient street props for city context */
export function StreetLamp({ position, lit = true }: { position: [number, number, number]; lit?: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 1.1, 6]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0.12, 1.05, 0]} rotation={[0, 0, -0.6]}>
        <boxGeometry args={[0.25, 0.03, 0.03]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0.22, 0.98, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fbbf24"
          emissiveIntensity={lit ? 0.7 : 0.05}
        />
      </mesh>
    </group>
  );
}

export function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.4, 6]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <coneGeometry args={[0.22, 0.45, 7]} />
        <meshStandardMaterial color="#15803d" />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <coneGeometry args={[0.16, 0.32, 7]} />
        <meshStandardMaterial color="#16a34a" />
      </mesh>
    </group>
  );
}
