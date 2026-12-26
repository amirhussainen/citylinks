"use client";

import { useRef, useMemo, useEffect, useState, type ThreeEvent } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "@/components/providers/ThemeProvider";
import {
  CITY_MARKERS,
  TRUCK_ROUTES,
  createWasteSimState,
  type CityCategoryId,
  type CityObjectId,
  type WasteBinId,
  objectMatchesCategory,
} from "@/lib/data/interactive-city";
import {
  AirSensorMarker,
  Building,
  CameraMarker,
  IntersectionMarker,
  SensorNode,
  SmartBin,
  StreetLamp,
  Tree,
  Vehicle,
  WeatherStation,
} from "@/components/3d/city-props";

type CitySceneProps = {
  variant?: "hero" | "minimal" | "404" | "interactive";
  selectedId?: CityObjectId | null;
  activeCategory?: CityCategoryId;
  /** When omitted, follows site theme (light → day, dark → night). */
  timeOfDay?: "day" | "night";
  onObjectClick?: (id: CityObjectId) => void;
};

function InteractiveMarkers({
  selectedId,
  activeCategory,
  onObjectClick,
}: {
  selectedId?: CityObjectId | null;
  activeCategory: CityCategoryId;
  onObjectClick?: (id: CityObjectId) => void;
}) {
  const wasteSim = useRef(createWasteSimState());

  return (
    <>
      {CITY_MARKERS.map((marker) => {
        const selected = selectedId === marker.id;
        const visible = objectMatchesCategory(marker.id, activeCategory);
        const dimmed = !visible;
        const onClick = (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onObjectClick?.(marker.id);
        };
        const common = {
          position: marker.position,
          selected,
          dimmed,
          status: marker.status,
          onClick,
          interactive: true as const,
        };

        switch (marker.kind) {
          case "building":
            return (
              <Building
                key={marker.id}
                {...common}
                height={marker.height ?? 2}
                color="#0e7490"
                landmark
              />
            );
          case "bin":
            return (
              <SmartBin
                key={marker.id}
                {...common}
                binId={marker.id as WasteBinId}
                wasteSim={wasteSim}
              />
            );
          case "truck": {
            const route = TRUCK_ROUTES.find((r) => r.truckId === marker.id);
            return (
              <Vehicle
                key={marker.id}
                {...common}
                animate={false}
                route={route}
                wasteSim={wasteSim}
                color={marker.id === "truck_b" ? "#ea580c" : "#15803d"}
              />
            );
          }
          case "intersection":
            return <IntersectionMarker key={marker.id} {...common} />;
          case "weather":
            return <WeatherStation key={marker.id} {...common} />;
          case "camera":
            return <CameraMarker key={marker.id} {...common} />;
          case "sensor":
            return <AirSensorMarker key={marker.id} {...common} />;
          default:
            return null;
        }
      })}
    </>
  );
}

function CitySceneContent({
  variant,
  selectedId,
  activeCategory = "all",
  timeOfDay = "night",
  onObjectClick,
}: {
  variant: CitySceneProps["variant"];
  selectedId?: CityObjectId | null;
  activeCategory?: CityCategoryId;
  timeOfDay?: "day" | "night";
  onObjectClick?: (id: CityObjectId) => void;
}) {
  const interactive = variant === "interactive";
  const isMinimal = variant === "minimal" || variant === "404";
  const isDay = timeOfDay === "day";

  const buildings = useMemo(
    () =>
      isMinimal
        ? [
            { pos: [-0.8, 0, -0.5] as [number, number, number], h: 1.2, c: "#1e293b" },
            { pos: [0.6, 0, -0.4] as [number, number, number], h: 1.6, c: "#334155" },
            { pos: [-0.3, 0, 0.6] as [number, number, number], h: 0.9, c: "#1e293b" },
          ]
        : interactive
          ? [
              // Deep corners only — leave open pockets for props (~±1.35)
              { pos: [-2.3, 0, -2.3] as [number, number, number], h: 1.5, c: isDay ? "#64748b" : "#1e293b" },
              { pos: [-2.3, 0, 2.3] as [number, number, number], h: 1.35, c: isDay ? "#78716c" : "#334155" },
              { pos: [2.3, 0, 2.3] as [number, number, number], h: 1.55, c: isDay ? "#0f766e" : "#164e63" },
              { pos: [2.2, 0, -2.2] as [number, number, number], h: 2.1, c: "#0e7490", skipInteractive: true },
            ]
          : [
              { pos: [-1.4, 0, -0.8] as [number, number, number], h: 1.4, c: isDay ? "#334155" : "#1e293b" },
              { pos: [-0.6, 0, -1.0] as [number, number, number], h: 1.9, c: isDay ? "#475569" : "#334155" },
              { pos: [0.3, 0, -0.9] as [number, number, number], h: 1.2, c: isDay ? "#334155" : "#1e293b" },
              { pos: [1.2, 0, -0.7] as [number, number, number], h: 2.1, c: "#0e7490", skipInteractive: true },
              { pos: [-1.3, 0, 0.2] as [number, number, number], h: 0.9, c: isDay ? "#475569" : "#334155" },
              { pos: [1.1, 0, 0.3] as [number, number, number], h: 1.5, c: "#164e63" },
              { pos: [-0.5, 0, 1.0] as [number, number, number], h: 1.1, c: isDay ? "#334155" : "#1e293b" },
              { pos: [0.5, 0, 0.9] as [number, number, number], h: 1.7, c: "#0e7490" },
            ],
    [isMinimal, isDay, interactive]
  );

  const bins: [number, number, number][] = useMemo(
    () => (isMinimal ? [[0.2, 0, 0.3]] : [[-0.9, 0, 0.5], [0.2, 0, -0.2], [0.9, 0, 0.7], [-0.2, 0, 1.1]]),
    [isMinimal]
  );

  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!interactive && groupRef.current && variant !== "404") {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.15;
    }
  });

  const ground = isDay ? "#f5e6c8" : "#0f172a";
  const road = isDay ? "#94a3b8" : "#1e293b";
  const sidewalk = isDay ? "#fef3c7" : "#334155";
  const lane = isDay ? "#fffbeb" : "#94a3b8";

  const city = (
    <group ref={groupRef} rotation={[0, Math.PI / 5, 0]}>
      {/* plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[isMinimal ? 1.8 : interactive ? 3.6 : 2.9, 48]} />
        <meshStandardMaterial color={ground} roughness={0.95} />
      </mesh>

      {/* sidewalks */}
      {!isMinimal && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
            <planeGeometry args={[interactive ? 4.6 : 3.4, 0.55]} />
            <meshStandardMaterial color={sidewalk} roughness={0.9} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.012, 0]}>
            <planeGeometry args={[interactive ? 4.6 : 3.4, 0.55]} />
            <meshStandardMaterial color={sidewalk} roughness={0.9} />
          </mesh>
        </>
      )}

      {/* roads */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[isMinimal ? 2 : interactive ? 4.6 : 3.4, 0.32]} />
        <meshStandardMaterial color={road} roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.02, 0]}>
        <planeGeometry args={[isMinimal ? 2 : interactive ? 4.6 : 3.4, 0.32]} />
        <meshStandardMaterial color={road} roughness={0.92} />
      </mesh>

      {/* lane dashes */}
      {!isMinimal &&
        (interactive ? [-1.8, -0.9, 0.9, 1.8] : [-1.2, -0.6, 0.6, 1.2]).map((x) => (
          <mesh key={`hx-${x}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.025, 0]}>
            <planeGeometry args={[0.28, 0.04]} />
            <meshBasicMaterial color={lane} transparent opacity={0.55} />
          </mesh>
        ))}
      {!isMinimal &&
        (interactive ? [-1.8, -0.9, 0.9, 1.8] : [-1.2, -0.6, 0.6, 1.2]).map((z) => (
          <mesh key={`hz-${z}`} rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.025, z]}>
            <planeGeometry args={[0.28, 0.04]} />
            <meshBasicMaterial color={lane} transparent opacity={0.55} />
          </mesh>
        ))}

      {buildings.map((b, i) => {
        if (interactive && "skipInteractive" in b && b.skipInteractive) return null;
        return (
          <Building
            key={i}
            position={b.pos}
            height={b.h}
            color={b.c}
            dimmed={interactive && activeCategory !== "all" && activeCategory !== "infrastructure"}
          />
        );
      })}

      {!isMinimal && (
        <>
          <StreetLamp position={interactive ? [1.35, 0, 1.35] : [-1.6, 0, 1.2]} lit={!isDay} />
          <StreetLamp position={interactive ? [-2.0, 0, 1.0] : [1.5, 0, -1.3]} lit={!isDay} />
          <StreetLamp position={interactive ? [2.0, 0, -1.0] : [-1.5, 0, -1.4]} lit={!isDay} />
          {!interactive && (
            <>
              <Tree position={[-1.7, 0, 0.6]} />
              <Tree position={[1.6, 0, 1.1]} />
              <Tree position={[1.7, 0, -0.2]} />
            </>
          )}
        </>
      )}

      {interactive ? (
        <InteractiveMarkers
          selectedId={selectedId}
          activeCategory={activeCategory}
          onObjectClick={onObjectClick}
        />
      ) : (
        <>
          {bins.map((pos, i) => (
            <SmartBin key={`bin-${i}`} position={pos} />
          ))}
          {!isMinimal && (
            <>
              {bins.map((pos, i) => (
                <SensorNode key={`s-${i}`} position={[pos[0], 0.85, pos[2]]} />
              ))}
              <Vehicle position={[0, 0.05, 0.2]} />
              <WeatherStation position={[-0.6, 0, -0.3]} />
              <IntersectionMarker position={[0.7, 0, -0.15]} />
              <CameraMarker position={[-1.0, 0, -0.55]} />
            </>
          )}
        </>
      )}
    </group>
  );

  return (
    <>
      {interactive ? (
        <color attach="background" args={[isDay ? "#7dd3fc" : "#020617"]} />
      ) : null}
      <ambientLight intensity={isDay ? 0.7 : 0.42} color={isDay ? "#fef9c3" : "#ffffff"} />
      {isDay ? (
        <>
          <hemisphereLight args={["#fef08a", "#86efac", 0.65]} />
          <directionalLight position={[6, 10, 4]} intensity={1.55} color="#facc15" />
          <directionalLight position={[-4, 5, -3]} intensity={0.35} color="#fdba74" />
          {/* sun disc */}
          <mesh position={[5.2, 6.2, 3.2]}>
            <sphereGeometry args={[0.55, 20, 20]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>
          <mesh position={[5.2, 6.2, 3.2]}>
            <sphereGeometry args={[0.9, 20, 20]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.35} depthWrite={false} />
          </mesh>
        </>
      ) : (
        <>
          <directionalLight position={[4, 8, 4]} intensity={0.95} color="#e2e8f0" />
          <directionalLight position={[-3, 3, -2]} intensity={0.4} color="#22d3ee" />
        </>
      )}
      {interactive ? (
        <>
          {city}
          <OrbitControls
            makeDefault
            enablePan={false}
            minDistance={3.2}
            maxDistance={9}
            minPolarAngle={0.55}
            maxPolarAngle={1.35}
            target={[0, 0.35, 0]}
          />
        </>
      ) : (
        <Float speed={variant === "404" ? 0.5 : 1.1} rotationIntensity={0.05} floatIntensity={0.08}>
          {city}
        </Float>
      )}
    </>
  );
}

export default function CityScene({
  variant = "hero",
  selectedId = null,
  activeCategory = "all",
  timeOfDay: timeOfDayProp,
  onObjectClick,
}: CitySceneProps) {
  const { theme } = useTheme();
  const timeOfDay = timeOfDayProp ?? (theme === "light" ? "day" : "night");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const interactive = variant === "interactive";

  useEffect(() => {
    setMounted(true);
    setIsMobile(window.innerWidth < 768);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      document.body.style.cursor = "auto";
    };
  }, []);

  if (!mounted || (reducedMotion && !interactive)) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-surface-elevated" aria-hidden>
        <div className="grid grid-cols-4 gap-2 opacity-40">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="w-8 rounded bg-brand-600/30"
              style={{ height: `${24 + (i % 3) * 12}px` }}
            />
          ))}
        </div>
      </div>
    );
  }

  const dpr: [number, number] = isMobile ? [1, 1] : [1, 1.5];

  return (
    <div className="absolute inset-0 touch-none">
      <Canvas
        camera={{
          position: interactive
            ? isMobile
              ? [4.2, 3.4, 4.2]
              : [5.2, 4.0, 5.2]
            : isMobile
              ? [3.0, 2.4, 3.0]
              : [3.6, 2.8, 3.6],
          fov: isMobile ? 48 : 40,
        }}
        dpr={dpr}
        gl={{ antialias: !isMobile, alpha: true }}
        style={{ background: "transparent" }}
      >
        <CitySceneContent
          variant={variant}
          selectedId={selectedId}
          activeCategory={activeCategory}
          timeOfDay={timeOfDay}
          onObjectClick={onObjectClick}
        />
      </Canvas>
    </div>
  );
}
