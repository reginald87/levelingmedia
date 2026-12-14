import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Terms — LEVELING MEDIA",
  description: "Website terms for LEVELING MEDIA.",
};

export default async function TermsPage() {
  const content = await getContent();
  if (!content) return null;
  const { settings, sections } = content;
  return (
    <>
      <PageHero section={sections["contact.hero"]} fallbackKicker="TERMS" logoUrl={settings.logoUrl} logoAlt={settings.logoAlt} />
      <section className="section-pad legal-page">
        <div className="legal-inner" data-reveal>
          <p className="eyebrow"><span className="eyebrow-line" /> TERMS</p>
          <h2>Website <em>terms.</em></h2>
          <p>These starter terms govern use of this website. Review with legal counsel before launch.</p>
          <h3>Studio information</h3>
          <p>Content on this website is provided for general information about LEVELING MEDIA and its projects. Project details, schedules, and availability may change without notice.</p>
          <h3>No unsolicited confidential materials</h3>
          <p>Do not submit confidential or proprietary materials through the public enquiry form unless requested by the studio. Submission of an enquiry does not create a partnership, representation, or production agreement.</p>
          <h3>Intellectual property</h3>
          <p>All site content, branding, artwork, video, and text are owned by or licensed to LEVELING MEDIA unless otherwise stated. No content may be copied, distributed, or used without prior written permission.</p>
          <h3>External links</h3>
          <p>Links to third-party services are provided for convenience. LEVELING MEDIA is not responsible for third-party content or practices.</p>
          <h3>Contact</h3>
          <p>For rights, press, or legal enquiries, use the official studio contact details.</p>
        </div>
      </section>
    </>
  );
}
