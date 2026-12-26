"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Layer = {
  label: string;
  items?: string[];
};

type ArchitectureDiagramProps = {
  layers: Layer[];
  className?: string;
  vertical?: boolean;
};

export default function ArchitectureDiagram({
  layers,
  className,
  vertical = true,
}: ArchitectureDiagramProps) {
  return (
    <div
      className={cn(
        "flex gap-4",
        vertical ? "flex-col items-stretch" : "flex-row flex-wrap items-center justify-center",
        className
      )}
    >
      {layers.map((layer, i) => (
        <div key={layer.label} className="flex flex-col items-center gap-3">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="w-full rounded-xl border border-border bg-surface-elevated p-4 md:p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">{layer.label}</p>
            {layer.items && (
              <div className="mt-3 flex flex-wrap gap-2">
                {layer.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-muted"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
          {i < layers.length - 1 && vertical && (
            <svg width="24" height="24" viewBox="0 0 24 24" className="text-accent/60" aria-hidden>
              <path
                d="M12 5v14M7 14l5 5 5-5"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}
