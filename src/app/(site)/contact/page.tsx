import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/site/SiteSections";
import { ContactForm } from "@/components/site/ContactForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Contact — LEVELING MEDIA",
  description: "Business enquiries, production partnerships, distribution, media and press contact for LEVELING MEDIA.",
};

export default async function ContactPage() {
  const content = await getContent();
  if (!content) return null;
  const { settings, sections, contactDetails } = content;
  return (
    <>
      <PageHero section={sections["contact.hero"]} fallbackKicker="CONTACT" logoUrl={settings.logoUrl} logoAlt={settings.logoAlt} />
      <section className="contact-enquiry section-pad" id="enquiry">
        <div className="contact-enquiry-inner">
          <div className="contact-enquiry-head">
            <p className="eyebrow" data-reveal><span className="eyebrow-line" /> START A CONVERSATION</p>
            <h2 data-reveal>Tell us about<br /><em>your story.</em></h2>
            <p data-reveal>Share a little about your project, your role and what you would like to build with LEVELING MEDIA. Every enquiry is reviewed by the studio.</p>
            <div className="contact-trust" data-reveal>
              <p><strong>Business & partnerships.</strong> Production companies, financiers, distributors and creative partners.</p>
              <p><strong>Press & media.</strong> Interview requests, festival/market enquiries and official announcements.</p>
              <p><strong>Response.</strong> We read every message and respond when there is a clear fit.</p>
            </div>
            {contactDetails.length > 0 ? (
              <ul className="contact-details" data-reveal>
                {contactDetails.map((detail) => (
                  <li key={detail.id}><span>{detail.label}</span>{detail.href ? <a href={detail.href}>{detail.value}</a> : <strong>{detail.value}</strong>}</li>
                ))}
              </ul>
            ) : null}
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
