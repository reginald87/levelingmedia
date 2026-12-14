import { prisma } from "@/lib/prisma";
import { saveArticles } from "@/lib/actions";
import { ARTICLE_CATEGORIES } from "@/lib/studio";
import { Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

function dateValue(value: Date | null | undefined) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export default async function NewsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, articles, projects] = await Promise.all([
    searchParams,
    prisma.article.findMany({ orderBy: [{ publishedAt: "desc" }] }),
    prisma.project.findMany({
      orderBy: [{ order: "asc" }],
      select: { id: true, title: true },
    }),
  ]);

  const rows = [...articles, null];

  return (
    <>
      <PageHeader
        title="News"
        description="Studio announcements, production updates, casting, partnerships and behind-the-scenes news. Publish and edit without touching code."
      />
      <SavedBanner show={Boolean(saved)} />

      <form action={saveArticles} encType="multipart/form-data">
        <input type="hidden" name="count" value={rows.length} />
        <div className="cms-card">
          <div className="cms-rows">
            {rows.map((article, i) => {
              const isNew = !article;
              return (
                <div
                  key={article?.id ?? "new"}
                  className={`cms-row${isNew ? " is-new" : ""}`}
                >
                  <input
                    type="hidden"
                    name={`id_${i}`}
                    defaultValue={article?.id ?? ""}
                  />
                  <div className="cms-row-head">
                    <span className="cms-row-title">
                      {article ? article.title : "Add a new announcement"}
                    </span>
                    {article ? (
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
                        defaultValue={article?.slug ?? ""}
                        placeholder="studio-announcement"
                      />
                    </Field>
                    <Field label="Category">
                      <select
                        name={`category_${i}`}
                        defaultValue={article?.category ?? ARTICLE_CATEGORIES[0]}
                      >
                        {ARTICLE_CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Title" full>
                      <input
                        name={`title_${i}`}
                        defaultValue={article?.title ?? ""}
                      />
                    </Field>
                    <Field label="Published date">
                      <input
                        type="date"
                        name={`publishedAt_${i}`}
                        defaultValue={dateValue(article?.publishedAt)}
                      />
                    </Field>
                    <Field label="Related production">
                      <select
                        name={`projectId_${i}`}
                        defaultValue={article?.projectId ?? ""}
                      >
                        <option value="">No related production</option>
                        {projects.map((project) => (
                          <option key={project.id} value={project.id}>
                            {project.title}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field
                      label="Cover image"
                      full
                      hint="Upload an official image, or keep/use a URL."
                    >
                      <input type="file" name={`coverImageFile_${i}`} accept="image/*" />
                      <input
                        name={`coverImageUrl_${i}`}
                        defaultValue={article?.coverImageUrl ?? ""}
                        placeholder="/assets/... or https://..."
                      />
                    </Field>
                    <Field label="Excerpt" full>
                      <textarea
                        name={`excerpt_${i}`}
                        rows={2}
                        defaultValue={article?.excerpt ?? ""}
                      />
                    </Field>
                    <Field
                      label="Body"
                      full
                      hint="Separate paragraphs with a blank line."
                    >
                      <textarea
                        name={`body_${i}`}
                        rows={7}
                        defaultValue={article?.body ?? ""}
                      />
                    </Field>
                    <div className="cms-field">
                      <span className="cms-label">Visibility</span>
                      <label className="cms-check">
                        <input
                          type="checkbox"
                          name={`published_${i}`}
                          defaultChecked={article ? article.published : true}
                        />
                        Published
                      </label>
                      <label className="cms-check">
                        <input
                          type="checkbox"
                          name={`featured_${i}`}
                          defaultChecked={article ? article.featured : false}
                        />
                        Featured
                      </label>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cms-form-actions">
            <button className="cms-btn cms-btn-primary" type="submit">
              Save news
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
