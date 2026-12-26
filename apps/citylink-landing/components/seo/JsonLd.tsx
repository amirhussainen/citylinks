import { getSiteUrl } from "@/lib/site";

export default function JsonLd() {
  const baseUrl = getSiteUrl();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "citylinks",
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    description:
      "Smart city platform helping municipalities manage smart bins, IoT sensors, maps, and urban operations.",
    sameAs: [
      "https://linkedin.com/company/citylinks",
      "https://twitter.com/citylinks",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: "info@citylinks.ir",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
