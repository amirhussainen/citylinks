"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";
import {
  CITY_CATEGORY_IDS,
  CITY_OBJECT_IDS,
  CITY_OBJECTS,
  STATUS_COLORS,
  getDemoTicker,
  type CityCategoryId,
  type CityObjectId,
  type CityStatus,
  type DemoTickerSnapshot,
  objectMatchesCategory,
} from "@/lib/data/interactive-city";

const CityScene = dynamic(() => import("@/components/3d/CityScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center bg-background">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-border border-t-accent" />
    </div>
  ),
});

const STATUS_VARIANT: Record<CityStatus, "normal" | "warning" | "critical" | "active"> = {
  ok: "normal",
  warning: "warning",
  critical: "critical",
  active: "active",
};

const inspectorBtnClass =
  "!m-0 inline-flex !h-10 !min-h-10 w-full !items-center !justify-center !rounded-lg !px-3 !py-0 text-center !text-sm !font-medium !leading-none !shadow-none";

function DetailPanel({
  title,
  fields,
  status,
  statusLabel,
  solutionHref,
  solutionLabel,
  opsLabel,
  demoLabel,
  className,
  compact = false,
}: {
  title: string;
  fields: Array<{ label: string; value: string }>;
  status: CityStatus;
  statusLabel: string;
  solutionHref: string;
  solutionLabel: string;
  opsLabel: string;
  demoLabel: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "card-surface bg-surface/95 backdrop-blur",
        compact ? "p-3" : "p-4",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <StatusBadge status={statusLabel} variant={STATUS_VARIANT[status]} />
        <span className="text-[11px] text-muted">{demoLabel}</span>
      </div>
      <h2 className="mt-2 text-sm font-semibold leading-snug text-foreground">{title}</h2>
      <dl className="mt-3 space-y-1.5">
        {fields.map((f) => (
          <div key={f.label} className="flex items-start justify-between gap-3">
            <dt className="shrink-0 text-xs text-muted">{f.label}</dt>
            <dd className="min-w-0 text-right text-xs font-medium leading-snug text-foreground">
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 grid grid-cols-1 gap-2">
        <Button variant="primary" href={solutionHref} className={inspectorBtnClass}>
          {solutionLabel}
        </Button>
        <Button variant="secondary" href="/municipality-admin/login" className={inspectorBtnClass}>
          {opsLabel}
        </Button>
      </div>
    </div>
  );
}

function LiveTicker({
  ticker,
  labels,
}: {
  ticker: DemoTickerSnapshot;
  labels: {
    bins: string;
    alerts: string;
    fleet: string;
    traffic: string;
    aqi: string;
    live: string;
  };
}) {
  const items = [
    { label: labels.bins, value: String(ticker.activeBins) },
    { label: labels.alerts, value: String(ticker.criticalAlerts) },
    { label: labels.fleet, value: String(ticker.fleetOnline) },
    { label: labels.traffic, value: `${ticker.avgTrafficKph}` },
    { label: labels.aqi, value: String(ticker.aqi) },
  ];

  return (
    <div className="flex items-center gap-3 overflow-hidden rounded-xl border border-border bg-surface/90 px-3 py-2 backdrop-blur">
      <span className="relative flex shrink-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
        {labels.live}
      </span>
      <div className="flex min-w-0 flex-1 gap-3 overflow-x-auto">
        {items.map((item) => (
          <div key={item.label} className="shrink-0 text-xs">
            <span className="text-muted">{item.label}</span>{" "}
            <span className="font-semibold text-foreground">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function InteractiveCityPage() {
  const t = useTranslations("pages.interactiveCity");
  const tc = useTranslations("pages.common");
  const { theme, setTheme } = useTheme();
  const timeOfDay: "day" | "night" = theme === "light" ? "day" : "night";
  const setTimeOfDay = (next: "day" | "night") => {
    setTheme(next === "day" ? "light" : "dark");
  };
  const [category, setCategory] = useState<CityCategoryId>("all");
  const [selectedId, setSelectedId] = useState<CityObjectId>("bin_a");
  const [panelOpen, setPanelOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [ticker, setTicker] = useState<DemoTickerSnapshot>(() => getDemoTicker());

  useEffect(() => {
    const id = window.setInterval(() => setTicker(getDemoTicker()), 4000);
    return () => window.clearInterval(id);
  }, []);

  const objects = useMemo(
    () =>
      CITY_OBJECT_IDS.map((id) => {
        const meta = CITY_OBJECTS[id];
        return {
          id,
          category: meta.category,
          status: meta.status,
          solutionHref: meta.solutionHref,
          label: t(`objects.${id}.label`),
          title: t(`objects.${id}.title`),
          fields: Object.entries(t.raw(`objects.${id}.fields`) as Record<string, string>).map(
            ([key, value]) => ({
              label: t(`fieldLabels.${key}`),
              value,
            })
          ),
        };
      }),
    [t]
  );

  const filteredObjects = useMemo(
    () => objects.filter((obj) => objectMatchesCategory(obj.id, category)),
    [objects, category]
  );

  const selected =
    filteredObjects.find((o) => o.id === selectedId) ??
    filteredObjects[0] ??
    objects[0];

  function selectObject(id: CityObjectId) {
    setSelectedId(id);
    setPanelOpen(true);
    setInspectorOpen(true);
    const meta = CITY_OBJECTS[id];
    if (category !== "all" && meta.category !== category) {
      setCategory(meta.category);
    }
  }

  function selectCategory(next: CityCategoryId) {
    setCategory(next);
    if (!objectMatchesCategory(selectedId, next)) {
      const first = CITY_OBJECT_IDS.find((id) => objectMatchesCategory(id, next));
      if (first) {
        setSelectedId(first);
        setPanelOpen(true);
      }
    }
  }

  const statusCounts = useMemo(() => {
    const base = { ok: 0, warning: 0, critical: 0, active: 0 };
    for (const obj of filteredObjects) base[obj.status] += 1;
    return base;
  }, [filteredObjects]);

  return (
    <div className="relative h-[100svh] w-full overflow-hidden bg-background">
      <div className="absolute inset-0">
        <CityScene
          variant="interactive"
          selectedId={selected.id}
          activeCategory={category}
          timeOfDay={timeOfDay}
          onObjectClick={selectObject}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/75 via-transparent to-background/55" />

      <div className="absolute inset-x-0 top-0 z-20 border-b border-border/60 bg-background/85 px-3 py-2.5 backdrop-blur-md sm:px-5">
        <div className="mx-auto flex max-w-7xl flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold sm:text-lg">{t("title")}</h1>
              <p className="truncate text-xs text-muted">{t("subtitle")}</p>
            </div>
            <div className="pointer-events-auto flex shrink-0 items-center gap-2">
              <div className="hidden rounded-lg border border-border bg-surface/90 p-0.5 sm:flex">
                <button
                  type="button"
                  onClick={() => setTimeOfDay("day")}
                  className={cn(
                    "rounded-md px-2.5 py-1.5 text-xs font-medium",
                    timeOfDay === "day" ? "bg-accent/15 text-accent" : "text-muted"
                  )}
                >
                  {t("dayMode")}
                </button>
                <button
                  type="button"
                  onClick={() => setTimeOfDay("night")}
                  className={cn(
                    "rounded-md px-2.5 py-1.5 text-xs font-medium",
                    timeOfDay === "night" ? "bg-accent/15 text-accent" : "text-muted"
                  )}
                >
                  {t("nightMode")}
                </button>
              </div>
              <Button variant="ghost" size="sm" href="/">
                {tc("exit")}
              </Button>
            </div>
          </div>
          <div className="pointer-events-auto">
            <LiveTicker
              ticker={ticker}
              labels={{
                bins: t("ticker.bins"),
                alerts: t("ticker.alerts"),
                fleet: t("ticker.fleet"),
                traffic: t("ticker.traffic"),
                aqi: t("ticker.aqi"),
                live: t("ticker.live"),
              }}
            />
          </div>
        </div>
      </div>

      <div className="absolute start-3 top-[7.5rem] z-20 hidden w-44 flex-col gap-1.5 md:flex lg:start-5 lg:w-48">
        <div className="mb-1 flex rounded-lg border border-border bg-surface/90 p-0.5 sm:hidden md:flex xl:hidden">
          <button
            type="button"
            onClick={() => setTimeOfDay("day")}
            className={cn(
              "flex-1 rounded-md px-2 py-1.5 text-xs",
              timeOfDay === "day" ? "bg-accent/15 text-accent" : "text-muted"
            )}
          >
            {t("dayMode")}
          </button>
          <button
            type="button"
            onClick={() => setTimeOfDay("night")}
            className={cn(
              "flex-1 rounded-md px-2 py-1.5 text-xs",
              timeOfDay === "night" ? "bg-accent/15 text-accent" : "text-muted"
            )}
          >
            {t("nightMode")}
          </button>
        </div>
        {CITY_CATEGORY_IDS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => selectCategory(cat)}
            className={cn(
              "min-h-[40px] rounded-lg border px-3 py-2 text-start text-sm transition-colors",
              category === cat
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-border bg-surface/90 text-muted hover:text-foreground"
            )}
          >
            {t(`categories.${cat}`)}
          </button>
        ))}
      </div>

      <div className="absolute inset-x-0 top-[7.25rem] z-20 flex gap-2 overflow-x-auto px-3 pb-1 md:hidden">
        <button
          type="button"
          onClick={() => setTimeOfDay(timeOfDay === "day" ? "night" : "day")}
          className="shrink-0 rounded-full border border-border bg-surface/95 px-3 py-2 text-xs font-medium text-foreground"
        >
          {timeOfDay === "day" ? t("nightMode") : t("dayMode")}
        </button>
        {CITY_CATEGORY_IDS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => selectCategory(cat)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-2 text-xs font-medium",
              category === cat
                ? "border-accent bg-accent/10 text-accent"
                : "border-border bg-surface/95 text-muted"
            )}
          >
            {t(`categories.${cat}`)}
          </button>
        ))}
      </div>

      <div className="absolute end-3 top-[7.5rem] z-20 hidden w-64 flex-col gap-2 lg:end-4 lg:flex xl:w-72">
        <div className="card-surface overflow-hidden bg-surface/90 backdrop-blur">
          <button
            type="button"
            onClick={() => setInspectorOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-start"
            aria-expanded={inspectorOpen}
          >
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">
                {t("exploreObjects")}
              </span>
              <span className="mt-0.5 flex items-center gap-2 truncate text-sm font-medium text-foreground">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: STATUS_COLORS[selected.status] }}
                />
                {selected.label}
              </span>
            </span>
            <span className="text-muted">{inspectorOpen ? "▴" : "▾"}</span>
          </button>

          <AnimatePresence initial={false}>
            {inspectorOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden border-t border-border"
              >
                <div className="max-h-[28vh] space-y-1 overflow-y-auto p-2">
                  {filteredObjects.map((obj) => (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => selectObject(obj.id)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start text-xs transition-colors",
                        selected.id === obj.id
                          ? "bg-accent/10 text-foreground"
                          : "text-muted hover:bg-surface-elevated hover:text-foreground"
                      )}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[obj.status] }}
                      />
                      <span className="min-w-0 flex-1 truncate">{obj.label}</span>
                    </button>
                  ))}
                  {filteredObjects.length === 0 && (
                    <p className="px-2 py-1 text-xs text-muted">{t("emptyCategory")}</p>
                  )}
                </div>

                <div className="border-t border-border p-2">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selected.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <DetailPanel
                        compact
                        title={selected.title}
                        fields={selected.fields}
                        status={selected.status}
                        statusLabel={t(`statuses.${selected.status}`)}
                        solutionHref={selected.solutionHref}
                        solutionLabel={t("ctaSolution")}
                        opsLabel={t("ctaOps")}
                        demoLabel={tc("demoData")}
                        className="border-0 bg-transparent p-1 shadow-none"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="absolute bottom-4 start-4 z-20 hidden max-w-[13.5rem] rounded-xl border border-border bg-surface/85 p-2.5 text-[11px] backdrop-blur md:block">
        <p className="mb-1.5 font-semibold text-foreground">{t("legendTitle")}</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {(["ok", "warning", "critical", "active"] as CityStatus[]).map((status) => (
            <span key={status} className="inline-flex items-center gap-1.5 text-muted">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: STATUS_COLORS[status] }}
              />
              {t(`statuses.${status}`)}
              <span className="text-foreground">{statusCounts[status]}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="absolute bottom-28 start-3 end-3 z-20 flex gap-2 overflow-x-auto lg:hidden">
        {filteredObjects.map((obj) => (
          <button
            key={obj.id}
            type="button"
            onClick={() => selectObject(obj.id)}
            className={cn(
              "flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs",
              selected.id === obj.id
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-border bg-surface/95 text-foreground"
            )}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: STATUS_COLORS[obj.status] }}
            />
            {obj.label}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {panelOpen && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed inset-x-0 bottom-0 z-30 max-h-[55vh] overflow-y-auto rounded-t-2xl border border-border bg-surface p-5 shadow-2xl lg:hidden"
          >
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="absolute end-3 top-3 flex h-10 w-10 items-center justify-center rounded-lg text-muted"
              aria-label={t("closePanel")}
            >
              ✕
            </button>
            <DetailPanel
              compact
              title={selected.title}
              fields={selected.fields}
              status={selected.status}
              statusLabel={t(`statuses.${selected.status}`)}
              solutionHref={selected.solutionHref}
              solutionLabel={t("ctaSolution")}
              opsLabel={t("ctaOps")}
              demoLabel={tc("demoData")}
              className="border-0 bg-transparent p-0 pt-2 shadow-none"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!panelOpen && (
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className="fixed inset-x-4 bottom-4 z-30 min-h-[48px] rounded-xl border border-accent/30 bg-accent/15 text-sm font-medium text-accent backdrop-blur lg:hidden"
        >
          {t("openPanel")} — {selected.label}
        </button>
      )}
    </div>
  );
}
