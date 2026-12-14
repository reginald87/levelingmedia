import { prisma } from "@/lib/prisma";
import { saveNavigation } from "@/lib/actions";
import { Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NavigationPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, links] = await Promise.all([
    searchParams,
    prisma.navLink.findMany({ orderBy: [{ order: "asc" }] }),
  ]);

  const rows = [...links, null];

  return (
    <>
      <PageHeader
        title="Navigation"
        description="The links in the site header. The call-to-action link is styled as the gold button."
      />
      <SavedBanner show={Boolean(saved)} />

      <form action={saveNavigation}>
        <input type="hidden" name="count" value={rows.length} />
        <div className="cms-card">
          <div className="cms-rows">
            {rows.map((link, i) => {
              const isNew = !link;
              return (
                <div
                  key={link?.id ?? "new"}
                  className={`cms-row${isNew ? " is-new" : ""}`}
                >
                  <input
                    type="hidden"
                    name={`id_${i}`}
                    defaultValue={link?.id ?? ""}
                  />
                  <div className="cms-row-head">
                    <span className="cms-row-title">
                      {link ? link.label : "Add a new link"}
                    </span>
                    {link ? (
                      <label className="cms-check cms-danger">
                        <input type="checkbox" name={`deleted_${i}`} /> Delete
                      </label>
                    ) : (
                      <span className="cms-hint">
                        Leave the label blank to skip this row.
                      </span>
                    )}
                  </div>

                  <div className="cms-row-grid">
                    <Field label="Label">
                      <input
                        name={`label_${i}`}
                        defaultValue={link?.label ?? ""}
                      />
                    </Field>
                    <Field label="Href">
                      <input
                        name={`href_${i}`}
                        defaultValue={link?.href ?? ""}
                        placeholder="#studio"
                      />
                    </Field>
                    <Field label="Order">
                      <input
                        type="number"
                        name={`order_${i}`}
                        defaultValue={link?.order ?? i + 1}
                      />
                    </Field>
                    <div className="cms-field">
                      <span className="cms-label">Style</span>
                      <label className="cms-check">
                        <input
                          type="checkbox"
                          name={`isCta_${i}`}
                          defaultChecked={link ? link.isCta : false}
                        />
                        Call-to-action button
                      </label>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cms-form-actions">
            <button className="cms-btn cms-btn-primary" type="submit">
              Save navigation
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
