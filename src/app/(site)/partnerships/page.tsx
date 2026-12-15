import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { PageHero, Statement } from "@/components/site/SiteSections";
import { ContactForm } from "@/components/site/ContactForm";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const name = content?.settings ? `${content.settings.siteName} ${content.settings.siteNameAccent}`.trim() : "LEVELING MEDIA";
  return {
    title: `Partnerships — ${name}`,
    description: content?.sections["partnerships.hero"]?.body?.replace(/<[^>]+>/g, "").slice(0, 160) || `Partnerships with ${name}.`,
  };
}

export default async function PartnershipsPage() {
  const content = await getContent();
  if (!content) return null;
  const { settings, sections, contactDetails } = content;
  const form = sections["partnerships.form"];
  return (
    <>
      <PageHero section={sections["partnerships.hero"]} fallbackKicker="PARTNERSHIPS" logoUrl={settings.logoUrl} logoAlt={settings.logoAlt} />
      {sections["partnerships.body"] ? <Statement section={sections["partnerships.body"]} id="collaboration" /> : null}
      <section className="contact-enquiry section-pad" id="enquiry">
        <div className="contact-enquiry-inner">
          <div className="contact-enquiry-head">
            {form?.eyebrow ? <p className="eyebrow" data-reveal><span className="eyebrow-line" /> {form.eyebrow}</p> : null}
            <h2 data-reveal dangerouslySetInnerHTML={{ __html: form?.heading || "Build the next<br /><em>story with us.</em>" }} />
            {form?.body ? <p data-reveal>{form.body}</p> : null}
            {contactDetails.length > 0 ? (
              <ul className="contact-details" data-reveal>
                {contactDetails.map((detail) => (
                  <li key={detail.id}><span>{detail.label}</span>{detail.href ? <a href={detail.href}>{detail.value}</a> : <strong>{detail.value}</strong>}</li>
                ))}
              </ul>
            ) : null}
          </div>
          <ContactForm defaultType="PRODUCTION_PARTNERSHIP" />
        </div>
      </section>
    </>
  );
}
