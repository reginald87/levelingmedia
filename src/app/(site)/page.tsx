import { getContent } from "@/lib/content";
import { HomeSections } from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await getContent();
  if (!content) return null;

  return <HomeSections content={content} />;
}
