import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Privacy Policy — LEVELING MEDIA",
  description: "How LEVELING MEDIA handles enquiries and website information.",
};

export default async function PrivacyPage() {
  const content = await getContent();
  if (!content) return null;
  const { settings, sections } = content;
  return (
    <>
      <PageHero section={sections["contact.hero"]} fallbackKicker="PRIVACY" logoUrl={settings.logoUrl} logoAlt={settings.logoAlt} />
      <section className="section-pad legal-page">
        <div className="legal-inner" data-reveal>
          <p className="eyebrow"><span className="eyebrow-line" /> PRIVACY</p>
          <h2>Privacy <em>policy.</em></h2>
          <p>This starter policy explains how LEVELING MEDIA handles information submitted through this website. Review with legal counsel before launch.</p>
          <h3>Information you provide</h3>
          <p>When you submit an enquiry, we collect the details you provide (name, email, enquiry type, subject, message) so the studio can review and respond.</p>
          <h3>How we use information</h3>
          <p>We use enquiry information to respond to business, partnership, distribution, press, and general requests. Enquiries are stored in the studio CMS. If email notifications are configured, enquiry details may be sent to the studio notification inbox.</p>
          <h3>What we do not do</h3>
          <p>We do not sell personal information. We do not use enquiry submissions for unrelated marketing without consent.</p>
          <h3>Retention and security</h3>
          <p>Enquiries are retained as needed for studio communications and record-keeping. Reasonable technical measures are used, but no website transmission is guaranteed to be fully secure.</p>
          <h3>Contact</h3>
          <p>For privacy questions, contact the studio using the official email address published on the Contact page.</p>
        </div>
      </section>
    </>
  );
}
