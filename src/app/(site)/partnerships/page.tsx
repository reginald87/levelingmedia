import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import {
  PageHero,
  Statement,
} from "@/components/site/SiteSections";
import { ContactForm } from "@/components/site/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partnerships \u2014 LEVELING MEDIA",
  description:
    "Production partnerships, distribution enquiries and business collaboration with LEVELING MEDIA.",
};

export default async function PartnershipsPage() {
  const content = await getContent();
  if (!content) return null;

  const { settings, sections, contactDetails } = content;

  return (
    <>
      <PageHero
        section={sections["partnerships.hero"]}
        fallbackKicker="PARTNERSHIPS"
        logoUrl={settings.logoUrl}
        logoAlt={settings.logoAlt}
      />

      {sections["partnerships.body"] ? (
        <Statement section={sections["partnerships.body"]} id="collaboration" />
      ) : null}

      <section className="contact-enquiry section-pad" id="enquiry">
        <div className="contact-enquiry-inner">
          <div className="contact-enquiry-head">
            <p className="eyebrow" data-reveal>
              <span className="eyebrow-line" /> PARTNER WITH THE STUDIO
            </p>
            <h2 data-reveal>
              Build the next
              <br />
              <em>story with us.</em>
            </h2>
            <p data-reveal>
              Tell us about your company, your role in the industry and the
              kind of partnership you have in mind. This form is routed to the
              studio&rsquo;s production partnerships team.
            </p>

            {contactDetails.length > 0 ? (
              <ul className="contact-details" data-reveal>
                {contactDetails.map((detail) => (
                  <li key={detail.id}>
                    <span>{detail.label}</span>
                    {detail.href ? (
                      <a href={detail.href}>{detail.value}</a>
                    ) : (
                      <strong>{detail.value}</strong>
                    )}
                  </li>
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
