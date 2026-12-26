import { setRequestLocale } from "next-intl/server";
import {
  Hero,
  Introduction,
  UrbanChallenges,
  SolutionDiagram,
  Features,
  HowItWorks,
  Stats,
  CTA,
} from "@/sections";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LocalizedHome({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <Introduction />
      <UrbanChallenges />
      <SolutionDiagram />
      <Features />
      <HowItWorks />
      <Stats />
      <CTA />
    </>
  );
}
