import type { SolutionSlug } from "@/lib/data/navigation";

export const CITY_OBJECT_IDS = [
  "building",
  "bin_a",
  "bin_b",
  "bin_c",
  "truck_a",
  "truck_b",
  "intersection_a",
  "intersection_b",
  "weather",
  "camera",
  "air_sensor",
] as const;

export type CityObjectId = (typeof CITY_OBJECT_IDS)[number];

export const CITY_CATEGORY_IDS = [
  "all",
  "waste",
  "fleet",
  "traffic",
  "environment",
  "safety",
  "infrastructure",
] as const;

export type CityCategoryId = (typeof CITY_CATEGORY_IDS)[number];

export type CityStatus = "ok" | "warning" | "critical" | "active";

export type CityMarkerKind =
  | "building"
  | "bin"
  | "truck"
  | "intersection"
  | "weather"
  | "camera"
  | "sensor";

export type CityObjectMeta = {
  id: CityObjectId;
  category: Exclude<CityCategoryId, "all">;
  kind: CityMarkerKind;
  status: CityStatus;
  solutionHref: `/solutions/${SolutionSlug}` | "/platform";
  position: [number, number, number];
  /** Optional building height when kind === building */
  height?: number;
};

export const STATUS_COLORS: Record<CityStatus, string> = {
  ok: "#34d399",
  warning: "#fb923c",
  critical: "#f87171",
  active: "#22d3ee",
};

/**
 * Layout rules (interactive city):
 * - Road corridors (|x|<0.9 or |z|<0.9) stay clear of buildings
 * - Props sit in open pockets with ≥0.9 spacing from building centers
 * - Bins only on sidewalks at road ends
 */
export const CITY_OBJECTS: Record<CityObjectId, CityObjectMeta> = {
  building: {
    id: "building",
    category: "infrastructure",
    kind: "building",
    status: "ok",
    solutionHref: "/platform",
    position: [2.2, 0, -2.2],
    height: 2.1,
  },
  bin_a: {
    id: "bin_a",
    category: "waste",
    kind: "bin",
    status: "warning",
    solutionHref: "/solutions/waste-management",
    position: [-2.3, 0, -0.55],
  },
  bin_b: {
    id: "bin_b",
    category: "waste",
    kind: "bin",
    status: "critical",
    solutionHref: "/solutions/waste-management",
    position: [2.3, 0, 0.55],
  },
  bin_c: {
    id: "bin_c",
    category: "waste",
    kind: "bin",
    status: "ok",
    solutionHref: "/solutions/waste-management",
    position: [-0.55, 0, 2.3],
  },
  truck_a: {
    id: "truck_a",
    category: "fleet",
    kind: "truck",
    status: "active",
    solutionHref: "/solutions/fleet-management",
    position: [0, 0.05, 1.2],
  },
  truck_b: {
    id: "truck_b",
    category: "fleet",
    kind: "truck",
    status: "ok",
    solutionHref: "/solutions/fleet-management",
    position: [0, 0.05, -1.2],
  },
  intersection_a: {
    id: "intersection_a",
    category: "traffic",
    kind: "intersection",
    status: "warning",
    solutionHref: "/solutions/traffic-monitoring",
    position: [0.55, 0, 0.55],
  },
  intersection_b: {
    id: "intersection_b",
    category: "traffic",
    kind: "intersection",
    status: "ok",
    solutionHref: "/solutions/traffic-monitoring",
    position: [-0.55, 0, -0.55],
  },
  weather: {
    id: "weather",
    category: "environment",
    kind: "weather",
    status: "ok",
    solutionHref: "/solutions/environmental-monitoring",
    position: [-1.35, 0, -1.35],
  },
  camera: {
    id: "camera",
    category: "safety",
    kind: "camera",
    status: "critical",
    solutionHref: "/solutions/public-safety",
    position: [1.35, 0, -1.35],
  },
  air_sensor: {
    id: "air_sensor",
    category: "environment",
    kind: "sensor",
    status: "warning",
    solutionHref: "/solutions/environmental-monitoring",
    position: [-1.35, 0, 1.35],
  },
};

export const CITY_MARKERS = CITY_OBJECT_IDS.map((id) => CITY_OBJECTS[id]);

export type WasteBinId = "bin_a" | "bin_b" | "bin_c";

export type TruckWaypoint = {
  position: [number, number, number];
  /** Pause here and empty this bin */
  collectBin?: WasteBinId;
  /** Seconds to wait at this point (default 0.35; longer when collecting) */
  dwell?: number;
};

export type TruckRoute = {
  truckId: "truck_a" | "truck_b";
  speed: number;
  waypoints: TruckWaypoint[];
};

/**
 * Trucks stay on road centerlines (x=0 or z=0) and stop *beside* bins
 * at the road ends — never drive onto the sidewalk bin positions.
 */
export const TRUCK_ROUTES: TruckRoute[] = [
  {
    truckId: "truck_a",
    speed: 0.65,
    waypoints: [
      { position: [0, 0.05, 0] },
      { position: [-2.05, 0.05, 0], collectBin: "bin_a", dwell: 2.4 },
      { position: [0, 0.05, 0] },
      { position: [0, 0.05, 2.05], collectBin: "bin_c", dwell: 2.2 },
      { position: [0, 0.05, 0] },
    ],
  },
  {
    truckId: "truck_b",
    speed: 0.58,
    waypoints: [
      { position: [0, 0.05, 0] },
      { position: [2.05, 0.05, 0], collectBin: "bin_b", dwell: 2.5 },
      { position: [0, 0.05, 0] },
      { position: [0, 0.05, -2.05], dwell: 0.4 },
      { position: [0, 0.05, 0] },
    ],
  },
];

export type WasteSimState = {
  fills: Record<WasteBinId, number>;
  collecting: WasteBinId | null;
};

export function createWasteSimState(): WasteSimState {
  return {
    fills: { bin_a: 0.78, bin_b: 0.94, bin_c: 0.38 },
    collecting: null,
  };
}

export function objectMatchesCategory(
  objectId: CityObjectId,
  category: CityCategoryId
): boolean {
  if (category === "all") return true;
  return CITY_OBJECTS[objectId].category === category;
}

export type DemoTickerSnapshot = {
  activeBins: number;
  criticalAlerts: number;
  fleetOnline: number;
  avgTrafficKph: number;
  aqi: number;
};

/** Deterministic-looking demo ticker values that drift over time. */
export function getDemoTicker(nowMs = Date.now()): DemoTickerSnapshot {
  const t = Math.floor(nowMs / 4000);
  const wave = Math.sin(t / 3);
  return {
    activeBins: 118 + Math.round(((wave + 1) / 2) * 6),
    criticalAlerts: 1 + ((t + 2) % 3),
    fleetOnline: 14 + ((t + 1) % 3),
    avgTrafficKph: Math.round(28 + ((wave + 1) / 2) * 10),
    aqi: Math.round(38 + ((Math.sin(t / 5) + 1) / 2) * 18),
  };
}
