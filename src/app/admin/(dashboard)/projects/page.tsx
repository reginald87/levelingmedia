import { prisma } from "@/lib/prisma";
import { saveProjects } from "@/lib/actions";
import { PRODUCTION_STATUSES } from "@/lib/studio";
import { Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, projects] = await Promise.all([
    searchParams,
    prisma.project.findMany({ orderBy: [{ order: "asc" }] }),
  ]);

  const rows = [...projects, null];
  const themes = ["gold", "trance", "dome", "fallax"];

  return (
    <>
      <PageHeader
        title="Productions"
        description="The studio slate shown across the site. Each project has a detail page at /productions/[slug]. Featured projects populate the home carousel; the hero image (or first gallery image) becomes the slide backdrop. Reorder with the order field; untick Visible to hide a project."
      />
      <SavedBanner show={Boolean(saved)} />

      <form action={saveProjects} encType="multipart/form-data">
        <input type="hidden" name="count" value={rows.length} />
        <div className="cms-card">
          <div className="cms-rows">
            {rows.map((project, i) => {
              const isNew = !project;
              return (
                <div
                  key={project?.id ?? "new"}
                  className={`cms-row${isNew ? " is-new" : ""}`}
                >
                  <input
                    type="hidden"
                    name={`id_${i}`}
                    defaultValue={project?.id ?? ""}
                  />
                  <div className="cms-row-head">
                    <span className="cms-row-title">
                      {project ? (
                        <>
                          {project.title}{" "}
                          <span>/ {project.code || "no code"}</span>
                        </>
                      ) : (
                        "Add a new production"
                      )}
                    </span>
                    {project ? (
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
                    <Field
                      label="URL slug"
                      hint="Leave blank to generate from the title."
                    >
                      <input
                        name={`slug_${i}`}
                        defaultValue={project?.slug ?? ""}
                        placeholder="trance"
                      />
                    </Field>
                    <Field label="Code">
                      <input
                        name={`code_${i}`}
                        defaultValue={project?.code ?? ""}
                        placeholder="LM / 004"
                      />
                    </Field>
                    <Field label="Title">
                      <input
                        name={`title_${i}`}
                        defaultValue={project?.title ?? ""}
                      />
                    </Field>
                    <Field label="Type / genre">
                      <input
                        name={`type_${i}`}
                        defaultValue={project?.type ?? ""}
                        placeholder="HORROR \u00b7 DRAMA"
                      />
                    </Field>
                    <Field label="Status">
                      <select
                        name={`status_${i}`}
                        defaultValue={project?.status ?? PRODUCTION_STATUSES[0]}
                      >
                        {PRODUCTION_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Release window">
                      <input
                        name={`releaseWindow_${i}`}
                        defaultValue={project?.releaseWindow ?? ""}
                        placeholder="IN DEVELOPMENT \u00b7 2027"
                      />
                    </Field>
                    <Field label="Art letter">
                      <input
                        name={`artLetter_${i}`}
                        maxLength={2}
                        defaultValue={project?.artLetter ?? ""}
                      />
                    </Field>
                    <Field label="Accent colour" hint="Optional hex, e.g. #c9a24a">
                      <input
                        name={`accent_${i}`}
                        defaultValue={project?.accent ?? ""}
                        placeholder="#c9a24a"
                      />
                    </Field>
                    <Field label="Theme">
                      <select
                        name={`theme_${i}`}
                        defaultValue={project?.theme ?? "gold"}
                      >
                        {themes.map((theme) => (
                          <option key={theme} value={theme}>
                            {theme.charAt(0).toUpperCase() + theme.slice(1)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Order">
                      <input
                        type="number"
                        name={`order_${i}`}
                        defaultValue={project?.order ?? i + 1}
                      />
                    </Field>
                    <div className="cms-field">
                      <span className="cms-label">Visibility</span>
                      <label className="cms-check">
                        <input
                          type="checkbox"
                          name={`published_${i}`}
                          defaultChecked={project ? project.published : true}
                        />
                        Visible on site
                      </label>
                      <label className="cms-check">
                        <input
                          type="checkbox"
                          name={`featured_${i}`}
                          defaultChecked={project ? project.featured : true}
                        />
                        Featured on home
                      </label>
                    </div>
                    <Field
                      label="Hero / carousel image"
                      full
                      hint="Upload a hero image, or keep/use a URL. Used on the home carousel and project hero."
                    >
                      <input type="file" name={`heroImageFile_${i}`} accept="image/*" />
                      <input
                        name={`heroImageUrl_${i}`}
                        defaultValue={project?.heroImageUrl ?? ""}
                        placeholder="/assets/... or https://..."
                      />
                    </Field>
                    <Field
                      label="Poster / official artwork"
                      full
                      hint="Upload a poster or keep/use a URL. Portrait artwork is best."
                    >
                      <input type="file" name={`posterImageFile_${i}`} accept="image/*" />
                      <input
                        name={`posterImageUrl_${i}`}
                        defaultValue={project?.posterImageUrl ?? ""}
                        placeholder="/assets/... or https://..."
                      />
                    </Field>
                    <Field label="Tagline" full>
                      <input
                        name={`tagline_${i}`}
                        defaultValue={project?.tagline ?? ""}
                        placeholder="One cinematic line."
                      />
                    </Field>
                    <Field label="Logline" full hint="The short pitch on the detail page.">
                      <textarea
                        name={`logline_${i}`}
                        rows={2}
                        defaultValue={project?.logline ?? ""}
                      />
                    </Field>
                    <Field
                      label="Synopsis"
                      full
                      hint="Separate paragraphs with a blank line."
                    >
                      <textarea
                        name={`synopsis_${i}`}
                        rows={5}
                        defaultValue={project?.synopsis ?? ""}
                      />
                    </Field>
                    <Field label="Slate detail" full>
                      <textarea
                        name={`detail_${i}`}
                        rows={2}
                        defaultValue={project?.detail ?? ""}
                      />
                    </Field>
                    <Field label="Director">
                      <input
                        name={`director_${i}`}
                        defaultValue={project?.director ?? ""}
                      />
                    </Field>
                    <Field label="Writer">
                      <input
                        name={`writer_${i}`}
                        defaultValue={project?.writer ?? ""}
                      />
                    </Field>
                    <Field label="Producers">
                      <input
                        name={`producers_${i}`}
                        defaultValue={project?.producers ?? ""}
                      />
                    </Field>
                    <Field
                      label="Cast"
                      full
                      hint="Optional. Add confirmed cast only; one name per line or separated by commas."
                    >
                      <textarea
                        name={`castList_${i}`}
                        rows={3}
                        defaultValue={project?.castList ?? ""}
                      />
                    </Field>
                    <Field
                      label="Key crew"
                      full
                      hint="Optional. Additional confirmed crew; one credit per line."
                    >
                      <textarea
                        name={`keyCrew_${i}`}
                        rows={3}
                        defaultValue={project?.keyCrew ?? ""}
                      />
                    </Field>
                    <Field
                      label="Gallery"
                      full
                      hint="Upload one or more images, and/or keep URL lines (url | alt text). Uploads are appended automatically."
                    >
                      <input type="file" name={`galleryFiles_${i}`} accept="image/*" multiple />
                      <textarea
                        name={`gallery_${i}`}
                        rows={3}
                        defaultValue={project?.gallery ?? ""}
                        placeholder="/assets/still-1.jpg | A still from the film"
                      />
                    </Field>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cms-form-actions">
            <button className="cms-btn cms-btn-primary" type="submit">
              Save productions
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
