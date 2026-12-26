import Badge from "./Badge";
import { cn } from "@/lib/utils";

type PageHeroProps = {
  badge?: string;
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
};

export default function PageHero({
  badge,
  title,
  description,
  className,
  children,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-36 md:pb-24 hero-gradient",
        className
      )}
    >
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="glow-orb -top-20 start-1/4 hidden h-72 w-72 bg-brand-400/10 sm:block" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {badge && <Badge className="mb-4">{badge}</Badge>}
        <h1 className="text-display max-w-4xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">
            {description}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
