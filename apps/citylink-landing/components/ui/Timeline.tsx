"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Milestone = {
  year: string;
  title: string;
  description: string;
  status: "current" | "next" | "future" | "research";
};

const STATUS_STYLES = {
  current: "border-accent bg-accent/10 text-accent",
  next: "border-mint bg-mint/10 text-mint",
  future: "border-border bg-surface text-muted",
  research: "border-system-fleet bg-system-fleet/10 text-system-fleet",
};

type TimelineProps = {
  milestones: Milestone[];
  statusLabels?: Record<Milestone["status"], string>;
  className?: string;
};

const DEFAULT_STATUS_LABELS = {
  current: "Current",
  next: "Next",
  future: "Future",
  research: "Research Direction",
};

export default function Timeline({ milestones, statusLabels, className }: TimelineProps) {
  const labels = statusLabels ?? DEFAULT_STATUS_LABELS;
  return (
    <div className={cn("relative", className)}>
      <div className="absolute start-4 top-0 bottom-0 w-px bg-border md:start-1/2" aria-hidden />
      <div className="space-y-10">
        {milestones.map((m, i) => (
          <motion.div
            key={m.title}
            initial={{ opacity: 0, x: i % 2 === 0 ? -16 : 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className={cn(
              "relative flex flex-col gap-4 md:w-1/2",
              i % 2 === 0 ? "md:pe-12 md:ms-0 md:me-auto md:text-end" : "md:ps-12 md:ms-auto md:me-0"
            )}
          >
            <div
              className={cn(
                "absolute top-2 h-3 w-3 rounded-full border-2 border-accent bg-background md:start-auto",
                i % 2 === 0 ? "start-2.5 md:-end-1.5" : "start-2.5 md:-start-1.5"
              )}
            />
            <span className="ps-10 font-mono text-sm text-accent md:ps-0">{m.year}</span>
            <div className="ms-10 rounded-xl border border-border bg-surface-elevated p-5 md:ms-0">
              <span
                className={cn(
                  "inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                  STATUS_STYLES[m.status]
                )}
              >
                {labels[m.status]}
              </span>
              <h3 className="mt-2 font-semibold">{m.title}</h3>
              <p className="mt-1 text-sm text-muted">{m.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
