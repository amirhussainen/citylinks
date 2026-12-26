import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interactive City",
  description: "Explore citylinks visually with an interactive 3D city demo.",
};

export default function ImmersiveLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
