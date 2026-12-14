import { prisma } from "@/lib/prisma";
import { saveContactDetails } from "@/lib/actions";
import { Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, details] = await Promise.all([
    searchParams,
    prisma.contactDetail.findMany({ orderBy: [{ order: "asc" }] }),
  ]);

  const rows = [...details, null];

  return (
    <>
      <PageHeader
        title="Contact details"
        description="Structured contact information shown beneath the contact copy. Add an email, phone, address or social link."
      />
      <SavedBanner show={Boolean(saved)} />

      <form action={saveContactDetails}>
        <input type="hidden" name="count" value={rows.length} />
        <div className="cms-card">
          <div className="cms-rows">
            {rows.map((detail, i) => {
              const isNew = !detail;
              return (
                <div
                  key={detail?.id ?? "new"}
                  className={`cms-row${isNew ? " is-new" : ""}`}
                >
                  <input
                    type="hidden"
                    name={`id_${i}`}
                    defaultValue={detail?.id ?? ""}
                  />
                  <div className="cms-row-head">
                    <span className="cms-row-title">
                      {detail ? detail.label : "Add a new contact detail"}
                    </span>
                    {detail ? (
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
                        defaultValue={detail?.label ?? ""}
                        placeholder="General enquiries"
                      />
                    </Field>
                    <Field label="Value">
                      <input
                        name={`value_${i}`}
                        defaultValue={detail?.value ?? ""}
                        placeholder="hello@levelingmedia.com"
                      />
                    </Field>
                    <Field label="Href" hint="Optional — e.g. mailto: or https://">
                      <input
                        name={`href_${i}`}
                        defaultValue={detail?.href ?? ""}
                        placeholder="mailto:hello@levelingmedia.com"
                      />
                    </Field>
                    <Field label="Order">
                      <input
                        type="number"
                        name={`order_${i}`}
                        defaultValue={detail?.order ?? i + 1}
                      />
                    </Field>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cms-form-actions">
            <button className="cms-btn cms-btn-primary" type="submit">
              Save contact details
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
