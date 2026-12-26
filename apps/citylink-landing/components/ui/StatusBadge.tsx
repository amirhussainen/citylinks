import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  status: string;
  variant?: "normal" | "warning" | "critical" | "active" | "idle" | "demo";
  className?: string;
};

const VARIANTS = {
  normal: "border-mint/30 bg-mint/10 text-mint",
  warning: "border-system-traffic/30 bg-system-traffic/10 text-system-traffic",
  critical: "border-system-safety/30 bg-system-safety/10 text-system-safety",
  active: "border-accent/30 bg-accent/10 text-accent",
  idle: "border-border bg-surface text-muted",
  demo: "border-brand-400/30 bg-brand-400/10 text-brand-400",
};

export default function StatusBadge({ status, variant = "normal", className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        VARIANTS[variant],
        className
      )}
    >
      {status}
    </span>
  );
}
