"use client";

import StatusBadge from "@/components/ui/StatusBadge";
import { DEMO_CITY, DEMO_ALERTS, DEMO_FLEET, DEMO_BINS, DEMO_ENVIRONMENT, DEMO_TRAFFIC, MAP_LAYERS } from "@/lib/data/dashboard-demo";
import type { DashboardSection } from "@/lib/data/navigation";
import { useTranslations } from "next-intl";

type DashboardContentProps = {
  section: DashboardSection;
};

function MetricTile({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="card-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-accent">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

function DemoMap({ activeLayers, label }: { activeLayers: string[]; label: string }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-surface topo-bg">
      <div className="absolute inset-0 grid-bg opacity-20" />
      {MAP_LAYERS.filter((l) => activeLayers.includes(l.id)).map((layer, i) => (
        <div key={layer.id} className="absolute rounded-full animate-sensor-pulse" style={{ backgroundColor: layer.color, width: 8, height: 8, top: `${20 + i * 12}%`, left: `${15 + i * 14}%`, opacity: 0.8 }} />
      ))}
      <div className="absolute bottom-3 start-3 rounded-lg border border-border bg-surface/90 px-3 py-1.5 text-xs text-muted">{label}</div>
    </div>
  );
}

export default function DashboardContent({ section }: DashboardContentProps) {
  const t = useTranslations("pages.dashboard");
  const tc = useTranslations("pages.common");

  if (section === "overview") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold">{t("cityOverview")}</h2>
          <StatusBadge status={tc("demoData")} variant="demo" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricTile label={t("cityStatus")} value={DEMO_CITY.status} />
          <MetricTile label={t("connectedDevices")} value={DEMO_CITY.connectedDevices} />
          <MetricTile label={t("activeAlerts")} value={DEMO_CITY.activeAlerts} />
          <MetricTile label={t("fleetActive")} value={DEMO_CITY.fleetActive} />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-3 text-sm font-semibold">{t("recentAlerts")}</h3>
            <div className="space-y-2">
              {DEMO_ALERTS.map((a) => (
                <div key={a.id} className="card-surface p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{a.type}</span>
                    <span className="text-xs text-muted">{a.time}</span>
                  </div>
                  <p className="mt-1 text-muted">{a.message}</p>
                </div>
              ))}
            </div>
          </div>
          <DemoMap activeLayers={["waste", "traffic", "environment"]} label={t("demoMap")} />
        </div>
      </div>
    );
  }

  if (section === "city-map") {
    return (
      <div>
        <h2 className="mb-4 text-xl font-semibold">{t("cityMap")}</h2>
        <DemoMap activeLayers={MAP_LAYERS.map((l) => l.id)} label={t("demoMap")} />
        <div className="mt-4 flex flex-wrap gap-2">
          {MAP_LAYERS.map((l) => (
            <span key={l.id} className="flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: l.color }} />
              {l.label}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (section === "waste") {
    return (
      <div>
        <h2 className="mb-4 text-xl font-semibold">{t("wasteManagement")}</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            {DEMO_BINS.map((b) => (
              <div key={b.id} className="flex items-center justify-between card-surface p-3 text-sm">
                <div><p className="font-medium">{b.id}</p><p className="text-xs text-muted">{b.location}</p></div>
                <div className="text-end">
                  <p className="font-mono text-accent">{b.capacity}%</p>
                  <StatusBadge status={b.status} variant={b.status === "Critical" ? "critical" : b.status === "Warning" ? "warning" : "normal"} />
                </div>
              </div>
            ))}
          </div>
          <DemoMap activeLayers={["waste", "vehicles"]} label={t("demoMap")} />
        </div>
      </div>
    );
  }

  if (section === "fleet") {
    return (
      <div>
        <h2 className="mb-4 text-xl font-semibold">{t("fleet")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-start text-muted">
                <th className="pb-3 pe-4">ID</th><th className="pb-3 pe-4">Type</th><th className="pb-3 pe-4">Status</th><th className="pb-3 pe-4">Route</th><th className="pb-3">Fuel</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_FLEET.map((v) => (
                <tr key={v.id} className="border-b border-border/50">
                  <td className="py-3 pe-4 font-mono">{v.id}</td>
                  <td className="py-3 pe-4">{v.type}</td>
                  <td className="py-3 pe-4"><StatusBadge status={v.status} variant={v.status === "Active" ? "active" : "idle"} /></td>
                  <td className="py-3 pe-4 text-muted">{v.route}</td>
                  <td className="py-3">{v.fuel}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === "traffic") {
    return (
      <div>
        <h2 className="mb-4 text-xl font-semibold">{t("traffic")}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricTile label={t("congestion")} value={DEMO_TRAFFIC.congestionLevel} />
          <MetricTile label={t("activeEvents")} value={DEMO_TRAFFIC.activeEvents} />
          <MetricTile label={t("avgSpeed")} value={`${DEMO_TRAFFIC.avgSpeed} km/h`} />
        </div>
        <div className="mt-4"><DemoMap activeLayers={["traffic"]} label={t("demoMap")} /></div>
      </div>
    );
  }

  if (section === "environment") {
    return (
      <div>
        <h2 className="mb-4 text-xl font-semibold">{t("environment")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <MetricTile label={t("temperature")} value={`${DEMO_ENVIRONMENT.temperature}°C`} />
          <MetricTile label={t("humidity")} value={`${DEMO_ENVIRONMENT.humidity}%`} />
          <MetricTile label={t("airQuality")} value={DEMO_ENVIRONMENT.airQuality} sub="AQI" />
          <MetricTile label={t("noise")} value={`${DEMO_ENVIRONMENT.noise} dB`} />
          <MetricTile label={t("flood")} value={DEMO_ENVIRONMENT.floodStatus} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold capitalize">{t(section === "public-safety" ? "publicSafety" : section === "citizen-services" ? "citizenServices" : section)}</h2>
      <div className="card-surface-dashed p-12 text-center text-muted">
        {t(`placeholders.${section}`)}
      </div>
    </div>
  );
}
