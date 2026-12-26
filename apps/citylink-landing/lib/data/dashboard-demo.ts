export const DEMO_CITY = {
  name: "Demo City",
  status: "Operational",
  connectedDevices: 847,
  activeAlerts: 3,
  fleetActive: 24,
  wasteBinsMonitored: 312,
};

export const DEMO_ALERTS = [
  { id: 1, type: "Waste", message: "Bin #WB-042 at 78% capacity", time: "2 min ago", severity: "medium" },
  { id: 2, type: "Traffic", message: "Congestion on Main St & 5th Ave", time: "8 min ago", severity: "low" },
  { id: 3, type: "Environment", message: "Air quality index elevated in District 3", time: "15 min ago", severity: "medium" },
];

export const DEMO_FLEET = [
  { id: "FL-001", type: "Waste Truck", status: "Active", route: "Route A-12", fuel: 72 },
  { id: "FL-002", type: "Maintenance", status: "Idle", route: "—", fuel: 89 },
  { id: "FL-003", type: "Waste Truck", status: "Active", route: "Route B-07", fuel: 45 },
  { id: "FL-004", type: "Inspection", status: "Active", route: "Route C-03", fuel: 61 },
];

export const DEMO_BINS = [
  { id: "WB-042", location: "Park Ave & 3rd", capacity: 78, status: "Warning" },
  { id: "WB-018", location: "Central Plaza", capacity: 34, status: "Normal" },
  { id: "WB-091", location: "Harbor District", capacity: 92, status: "Critical" },
  { id: "WB-055", location: "North Station", capacity: 12, status: "Normal" },
];

export const DEMO_ENVIRONMENT = {
  temperature: 18,
  humidity: 62,
  airQuality: 42,
  noise: 58,
  floodStatus: "Normal",
};

export const DEMO_TRAFFIC = {
  congestionLevel: "Moderate",
  activeEvents: 2,
  avgSpeed: 32,
  hotspots: ["Main St", "Harbor Bridge", "Central Loop"],
};

export const MAP_LAYERS = [
  { id: "waste", label: "Waste", color: "#34d399" },
  { id: "vehicles", label: "Vehicles", color: "#a78bfa" },
  { id: "traffic", label: "Traffic", color: "#fb923c" },
  { id: "environment", label: "Environment", color: "#22d3ee" },
  { id: "safety", label: "Safety", color: "#f87171" },
  { id: "sensors", label: "Sensors", color: "#60a5fa" },
] as const;
