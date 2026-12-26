import { cn } from "@/lib/utils";

type BrandNameProps = {
  className?: string;
};

/** Display wordmark matching the official logo: citylinks */
export default function BrandName({ className }: BrandNameProps) {
  return (
    <span className={cn("font-bold tracking-tight text-foreground", className)}>
      city<span className="text-accent">links</span>
    </span>
  );
}
