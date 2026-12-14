import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { Collab, PageHero } from "@/components/site/SiteSections";
import { ProductionsBrowser } from "@/components/site/ProductionsBrowser";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Productions — LEVELING MEDIA",
  description: "The LEVELING MEDIA production slate: original film and television projects in development and production.",
};

export default async function ProductionsPage() {
  const content = await getContent();
  if (!content) return null;
  const { settings, sections, projects } = content;
  const mark = `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() || "LM";
  return (
    <>
      <PageHero section={sections["productions.hero"]} fallbackKicker="PRODUCTIONS" logoUrl={settings.logoUrl} logoAlt={settings.logoAlt} />
      <ProductionsBrowser projects={projects} />
      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
