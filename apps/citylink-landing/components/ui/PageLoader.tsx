import BrandLogo from "@/components/brand/BrandLogo";
import BrandName from "@/components/brand/BrandName";
import { cn } from "@/lib/utils";

type PageLoaderProps = {
  className?: string;
  label?: string;
  fullScreen?: boolean;
};

export default function PageLoader({
  className,
  label = "citylinks",
  fullScreen = true,
}: PageLoaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-5 bg-background text-foreground",
        fullScreen ? "min-h-[70vh] w-full" : "py-16",
        className
      )}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <BrandLogo size={56} priority />
      <div className="text-center">
        <BrandName className="text-sm" />
        <p className="mt-1 text-xs text-muted">Loading…</p>
      </div>
    </div>
  );
}
