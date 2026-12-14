import { prisma } from "@/lib/prisma";
import { saveSection } from "@/lib/actions";
import { SECTION_PAGES, sectionsForPage } from "@/lib/section-config";
import { Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function SectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, sections] = await Promise.all([
    searchParams,
    prisma.section.findMany(),
  ]);

  const byKey = new Map(sections.map((section) => [section.key, section]));

  return (
    <>
      <PageHeader
        title="Page content"
        description="Edit the copy and calls-to-action for every page. Grouped by route; changes publish immediately."
      />
      <SavedBanner show={Boolean(saved)} />

      {SECTION_PAGES.map((page) => {
        const metas = sectionsForPage(page.id);
        if (metas.length === 0) return null;

        return (
          <section key={page.id} className="cms-page-group">
            <div className="cms-page-group-head">
              <h2>{page.label}</h2>
              <p>{page.description}</p>
            </div>

            {metas.map((meta) => {
              const section = byKey.get(meta.key);
              return (
                <form key={meta.key} action={saveSection} className="cms-card">
                  <input type="hidden" name="key" value={meta.key} />
                  <div className="cms-section-head">
                    <h2>{meta.label}</h2>
                    <p className="cms-card-desc">{meta.description}</p>
                  </div>

                  <div className="cms-grid">
                    <Field label="Kicker (top label)">
                      <input
                        name="kicker"
                        defaultValue={section?.kicker ?? ""}
                      />
                    </Field>
                    <Field label="Eyebrow">
                      <input
                        name="eyebrow"
                        defaultValue={section?.eyebrow ?? ""}
                      />
                    </Field>
                    <Field label="CTA label">
                      <input
                        name="ctaLabel"
                        defaultValue={section?.ctaLabel ?? ""}
                      />
                    </Field>
                    <Field label="CTA href">
                      <input
                        name="ctaHref"
                        defaultValue={section?.ctaHref ?? ""}
                      />
                    </Field>
                    <Field
                      label="Heading (HTML)"
                      full
                      hint="Use <br> for line breaks and <em>...</em> for the gold emphasis."
                    >
                      <textarea
                        name="heading"
                        rows={3}
                        defaultValue={section?.heading ?? ""}
                      />
                    </Field>
                    <Field
                      label="Body"
                      full
                      hint="Hero, Studio, Story and Contact accept HTML paragraphs. Manifesto, Belief and Collaboration use plain text."
                    >
                      <textarea
                        name="body"
                        rows={6}
                        defaultValue={section?.body ?? ""}
                      />
                    </Field>
                    <Field label="Note" full>
                      <textarea
                        name="note"
                        rows={2}
                        defaultValue={section?.note ?? ""}
                      />
                    </Field>
                    <Field
                      label="Extra / signature (HTML)"
                      full
                      hint="Hero uses this for the index. Manifesto uses it for the signature line."
                    >
                      <textarea
                        name="extra"
                        rows={2}
                        defaultValue={section?.extra ?? ""}
                      />
                    </Field>
                  </div>

                  <div className="cms-form-actions">
                    <button className="cms-btn cms-btn-primary" type="submit">
                      Save {meta.label}
                    </button>
                  </div>
                </form>
              );
            })}
          </section>
        );
      })}
    </>
  );
}
