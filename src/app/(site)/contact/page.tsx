import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/site/SiteSections";
import { ContactForm } from "@/components/site/ContactForm";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const s = content?.settings;
  const name = s ? `${s.siteName} ${s.siteNameAccent}`.trim() : "LEVELING MEDIA";
  return {
    title: `Contact - ${name}`,
    description: content?.sections["contact.hero"]?.body?.replace(/<[^>]+>/g, "").slice(0, 160) || `Contact ${name}.`,
  };
}

export default async function ContactPage() {
  const content = await getContent();
  if (!content) return null;
  const { settings, sections, contactDetails } = content;
  const body = sections["contact.body"];
  const trustLines = (body?.note || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return (
    <>
      <PageHero section={sections["contact.hero"]} fallbackKicker="CONTACT" logoUrl={settings.logoUrl} logoAlt={settings.logoAlt} />
      <section className="contact-enquiry section-pad" id="enquiry">
        <div className="contact-enquiry-inner">
          <div className="contact-enquiry-head">
            {body?.eyebrow ? <p className="eyebrow" data-reveal><span className="eyebrow-line" /> {body.eyebrow}</p> : null}
            <h2 data-reveal dangerouslySetInnerHTML={{ __html: body?.heading || "Tell us about<br /><em>your story.</em>" }} />
            {body?.body ? <p data-reveal>{body.body}</p> : null}
            {trustLines.length ? (
              <div className="contact-trust" data-reveal>
                {trustLines.map((line) => {
                  const [head, ...rest] = line.split(".");
                  const tail = rest.join(".").trim();
                  return <p key={line}><strong>{head.trim()}{tail ? "." : ""}</strong>{tail ? ` ${tail}` : ""}</p>;
                })}
              </div>
            ) : null}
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
