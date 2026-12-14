import { prisma } from "@/lib/prisma";
import { saveFounders } from "@/lib/actions";
import { Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function FoundersPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, founders] = await Promise.all([
    searchParams,
    prisma.founder.findMany({ orderBy: [{ order: "asc" }] }),
  ]);

  const rows = [...founders, null];

  return (
    <>
      <PageHeader
        title="Founders"
        description="The studio leadership cards. The monogram is the large initials shown behind each name."
      />
      <SavedBanner show={Boolean(saved)} />

      <form action={saveFounders} encType="multipart/form-data">
        <input type="hidden" name="count" value={rows.length} />
        <div className="cms-card">
          <div className="cms-rows">
            {rows.map((founder, i) => {
              const isNew = !founder;
              return (
                <div
                  key={founder?.id ?? "new"}
                  className={`cms-row${isNew ? " is-new" : ""}`}
                >
                  <input
                    type="hidden"
                    name={`id_${i}`}
                    defaultValue={founder?.id ?? ""}
                  />
                  <div className="cms-row-head">
                    <span className="cms-row-title">
                      {founder ? founder.name : "Add a new founder"}
                    </span>
                    {founder ? (
                      <label className="cms-check cms-danger">
                        <input type="checkbox" name={`deleted_${i}`} /> Delete
                      </label>
                    ) : (
                      <span className="cms-hint">
                        Leave the name blank to skip this row.
                      </span>
                    )}
                  </div>

                  <div className="cms-row-grid">
                    <Field label="Index label">
                      <input
                        name={`indexLabel_${i}`}
                        defaultValue={founder?.indexLabel ?? ""}
                        placeholder="CO-FOUNDER / 01"
                      />
                    </Field>
                    <Field label="Name">
                      <input
                        name={`name_${i}`}
                        defaultValue={founder?.name ?? ""}
                      />
                    </Field>
                    <Field
                      label="Profile URL slug"
                      full
                      hint="Shown at /leadership/[slug]. Leave blank to generate one from the name."
                    >
                      <input
                        name={`slug_${i}`}
                        defaultValue={founder?.slug ?? ""}
                        placeholder="odion-jeffrey"
                      />
                    </Field>
                    <Field label="Role">
                      <input
                        name={`role_${i}`}
                        defaultValue={founder?.role ?? ""}
                        placeholder="CO-FOUNDER"
                      />
                    </Field>
                    <Field label="Monogram">
                      <input
                        name={`monogram_${i}`}
                        maxLength={3}
                        defaultValue={founder?.monogram ?? ""}
                        placeholder="OJ"
                      />
                    </Field>
                    <Field label="Order">
                      <input
                        type="number"
                        name={`order_${i}`}
                        defaultValue={founder?.order ?? i + 1}
                      />
                    </Field>
                    <Field
                      label="Portrait image"
                      full
                      hint="Upload a portrait, or keep/use a URL. The monogram is used when empty."
                    >
                      <input type="file" name={`imageFile_${i}`} accept="image/*" />
                      <input
                        name={`imageUrl_${i}`}
                        defaultValue={founder?.imageUrl ?? ""}
                        placeholder="/assets/founder-01.jpg"
                      />
                    </Field>
                    <Field label="Biography" full>
                      <textarea
                        name={`bio_${i}`}
                        rows={4}
                        defaultValue={founder?.bio ?? ""}
                        placeholder="A short paragraph about this founder."
                      />
                    </Field>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cms-form-actions">
            <button className="cms-btn cms-btn-primary" type="submit">
              Save founders
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
