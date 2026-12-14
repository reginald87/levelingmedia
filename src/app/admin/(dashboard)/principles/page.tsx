import { prisma } from "@/lib/prisma";
import { savePrinciples } from "@/lib/actions";
import { Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function PrinciplesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, principles] = await Promise.all([
    searchParams,
    prisma.principle.findMany({ orderBy: [{ order: "asc" }] }),
  ]);

  const rows = [...principles, null];

  return (
    <>
      <PageHeader
        title="Principles"
        description="The numbered principles shown in the 'Our Approach' section."
      />
      <SavedBanner show={Boolean(saved)} />

      <form action={savePrinciples}>
        <input type="hidden" name="count" value={rows.length} />
        <div className="cms-card">
          <div className="cms-rows">
            {rows.map((principle, i) => {
              const isNew = !principle;
              return (
                <div
                  key={principle?.id ?? "new"}
                  className={`cms-row${isNew ? " is-new" : ""}`}
                >
                  <input
                    type="hidden"
                    name={`id_${i}`}
                    defaultValue={principle?.id ?? ""}
                  />
                  <div className="cms-row-head">
                    <span className="cms-row-title">
                      {principle ? principle.title : "Add a new principle"}
                    </span>
                    {principle ? (
                      <label className="cms-check cms-danger">
                        <input type="checkbox" name={`deleted_${i}`} /> Delete
                      </label>
                    ) : (
                      <span className="cms-hint">
                        Leave the title blank to skip this row.
                      </span>
                    )}
                  </div>

                  <div className="cms-row-grid">
                    <Field label="Number">
                      <input
                        name={`number_${i}`}
                        defaultValue={principle?.number ?? ""}
                        placeholder="01"
                      />
                    </Field>
                    <Field label="Title">
                      <input
                        name={`title_${i}`}
                        defaultValue={principle?.title ?? ""}
                      />
                    </Field>
                    <Field label="Order">
                      <input
                        type="number"
                        name={`order_${i}`}
                        defaultValue={principle?.order ?? i + 1}
                      />
                    </Field>
                    <Field label="Body" full>
                      <textarea
                        name={`body_${i}`}
                        rows={2}
                        defaultValue={principle?.body ?? ""}
                      />
                    </Field>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cms-form-actions">
            <button className="cms-btn cms-btn-primary" type="submit">
              Save principles
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
