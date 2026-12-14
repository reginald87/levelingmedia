import { prisma } from "@/lib/prisma";
import { saveVideos } from "@/lib/actions";
import { VIDEO_KINDS } from "@/lib/studio";
import { Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

function dateValue(value: Date | null | undefined) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export default async function VideosAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, videos, projects] = await Promise.all([
    searchParams,
    prisma.video.findMany({ orderBy: [{ order: "asc" }, { releasedAt: "desc" }] }),
    prisma.project.findMany({
      orderBy: [{ order: "asc" }],
      select: { id: true, title: true },
    }),
  ]);

  const rows = [...videos, null];

  return (
    <>
      <PageHeader
        title="Videos"
        description="Official trailers, teasers, announcements and behind-the-scenes videos. Leave the library empty until official assets are ready."
      />
      <SavedBanner show={Boolean(saved)} />

      <form action={saveVideos} encType="multipart/form-data">
        <input type="hidden" name="count" value={rows.length} />
        <div className="cms-card">
          <div className="cms-rows">
            {rows.map((video, i) => {
              const isNew = !video;
              return (
                <div
                  key={video?.id ?? "new"}
                  className={`cms-row${isNew ? " is-new" : ""}`}
                >
                  <input
                    type="hidden"
                    name={`id_${i}`}
                    defaultValue={video?.id ?? ""}
                  />
                  <div className="cms-row-head">
                    <span className="cms-row-title">
                      {video ? video.title : "Add a new video"}
                    </span>
                    {video ? (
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
                        defaultValue={video?.slug ?? ""}
                        placeholder="trance-official-trailer"
                      />
                    </Field>
                    <Field label="Kind">
                      <select
                        name={`kind_${i}`}
                        defaultValue={video?.kind ?? VIDEO_KINDS[0].value}
                      >
                        {VIDEO_KINDS.map((kind) => (
                          <option key={kind.value} value={kind.value}>
                            {kind.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Title" full>
                      <input
                        name={`title_${i}`}
                        defaultValue={video?.title ?? ""}
                      />
                    </Field>
                    <Field label="Related production">
                      <select
                        name={`projectId_${i}`}
                        defaultValue={video?.projectId ?? ""}
                      >
                        <option value="">No related production</option>
                        {projects.map((project) => (
                          <option key={project.id} value={project.id}>
                            {project.title}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Release date">
                      <input
                        type="date"
                        name={`releasedAt_${i}`}
                        defaultValue={dateValue(video?.releasedAt)}
                      />
                    </Field>
                    <Field label="Duration">
                      <input
                        name={`duration_${i}`}
                        defaultValue={video?.duration ?? ""}
                        placeholder="01:24"
                      />
                    </Field>
                    <Field label="Order">
                      <input
                        type="number"
                        name={`order_${i}`}
                        defaultValue={video?.order ?? i + 1}
                      />
                    </Field>
                    <Field
                      label="Video file / URL"
                      full
                      hint="Upload a video file, or use a direct URL. For YouTube/Vimeo, prefer Embed URL."
                    >
                      <input type="file" name={`videoFile_${i}`} accept="video/mp4,video/webm,video/*" />
                      <input
                        name={`videoUrl_${i}`}
                        defaultValue={video?.videoUrl ?? ""}
                        placeholder="/assets/... or https://..."
                      />
                    </Field>
                    <Field
                      label="Embed URL"
                      full
                      hint="Optional iframe embed URL (YouTube/Vimeo embed)."
                    >
                      <input
                        name={`embedUrl_${i}`}
                        defaultValue={video?.embedUrl ?? ""}
                        placeholder="https://www.youtube.com/embed/..."
                      />
                    </Field>
                    <Field
                      label="Thumbnail image"
                      full
                      hint="Upload a poster image, or keep/use a URL."
                    >
                      <input type="file" name={`thumbnailFile_${i}`} accept="image/*" />
                      <input
                        name={`thumbnailUrl_${i}`}
                        defaultValue={video?.thumbnailUrl ?? ""}
                        placeholder="/assets/... or https://..."
                      />
                    </Field>
                    <Field label="Description" full>
                      <textarea
                        name={`description_${i}`}
                        rows={3}
                        defaultValue={video?.description ?? ""}
                      />
                    </Field>
                    <div className="cms-field">
                      <span className="cms-label">Visibility</span>
                      <label className="cms-check">
                        <input
                          type="checkbox"
                          name={`published_${i}`}
                          defaultChecked={video ? video.published : true}
                        />
                        Published
                      </label>
                      <label className="cms-check">
                        <input
                          type="checkbox"
                          name={`featured_${i}`}
                          defaultChecked={video ? video.featured : false}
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
              Save videos
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
