import { cn } from "@/lib/utils";
import Container from "./Container";

type SectionProps = {
  children: React.ReactNode;
  id?: string;
  className?: string;
  alt?: boolean;
  containerClassName?: string;
};

/** @deprecated use `alt` prop */
type SectionPropsLegacy = SectionProps & { light?: boolean };

export default function Section({
  children,
  id,
  className,
  alt,
  light,
  containerClassName,
}: SectionPropsLegacy) {
  const isAlt = alt ?? light;
  return (
    <section
      id={id}
      className={cn(
        "py-20 md:py-28",
        isAlt ? "section-alt" : "bg-background text-foreground",
        className
      )}
    >
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
