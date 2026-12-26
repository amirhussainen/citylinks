"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Step = {
  title: string;
  description: string;
};

type DataFlowProps = {
  steps: Step[];
  className?: string;
};

export default function DataFlow({ steps, className }: DataFlowProps) {
  return (
    <div className={cn("grid gap-6 md:grid-cols-2 lg:grid-cols-4", className)}>
      {steps.map((step, i) => (
        <motion.div
          key={step.title}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1 }}
          className="relative rounded-xl border border-border bg-surface-elevated p-6"
        >
          <span className="font-mono text-xs font-bold text-accent">0{i + 1}</span>
          <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
          {i < steps.length - 1 && (
            <div className="absolute -end-3 top-1/2 hidden h-px w-6 bg-accent/30 lg:block" aria-hidden />
          )}
        </motion.div>
      ))}
    </div>
  );
}
