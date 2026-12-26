"use client";

import { motion } from "framer-motion";
import Button from "./Button";
import Section from "./Section";
import { cn } from "@/lib/utils";

type CTASectionProps = {
  title: string;
  description?: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  className?: string;
};

export default function CTASection({
  title,
  description,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  className,
}: CTASectionProps) {
  return (
    <Section className={cn("relative overflow-hidden", className)}>
      <div className="glow-orb top-0 start-1/2 h-64 w-64 -translate-x-1/2 bg-brand-400/15" />
      <div className="relative rounded-2xl border border-border bg-surface-elevated p-10 md:p-16">
        <div className="absolute inset-0 grid-bg opacity-30 rounded-2xl" />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-2xl text-center"
        >
          <h2 className="text-heading font-bold">{title}</h2>
          {description && <p className="mt-4 text-lg text-muted">{description}</p>}
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button variant="primary" size="lg" href={primaryHref}>
              {primaryLabel}
            </Button>
            {secondaryLabel && secondaryHref && (
              <Button variant="secondary" size="lg" href={secondaryHref}>
                {secondaryLabel}
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </Section>
  );
}
