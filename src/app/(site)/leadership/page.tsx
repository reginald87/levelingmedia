import { getContent } from "@/lib/content";
import {
  Collab,
  Leadership,
  PageHero,
} from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";

export default async function LeadershipPage() {
  const content = await getContent();
  if (!content) return null;

  const { settings, sections, founders } = content;
  const mark =
    `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() ||
    "LM";

  return (
    <>
      <PageHero
        section={sections["leadership.hero"]}
        fallbackKicker="STUDIO LEADERSHIP"
        logoUrl={settings.logoUrl}
        logoAlt={settings.logoAlt}
      />
      <Leadership
        section={sections["home.leadership"]}
        founders={founders}
        showCta={false}
      />
      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
