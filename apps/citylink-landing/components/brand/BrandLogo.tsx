import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  size?: number;
  className?: string;
  priority?: boolean;
};

/** Official citylinks circular mark (`public/logo.png`). */
export default function BrandLogo({ size = 36, className, priority = false }: BrandLogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="citylinks"
      width={500}
      height={500}
      priority={priority}
      sizes={`${size}px`}
      style={{ width: size, height: size }}
      className={cn("shrink-0 rounded-full object-cover", className)}
    />
  );
}
