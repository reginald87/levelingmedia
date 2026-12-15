import { prisma } from "@/lib/prisma";
import { saveSettings } from "@/lib/actions";
import { ErrorBanner, Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [{ saved, error }, settings] = await Promise.all([
    searchParams,
    prisma.siteSettings.findUnique({ where: { id: "singleton" } }),
  ]);

  return (
    <>
      <PageHeader
        title="Site settings"
        description="Brand identity, SEO metadata, the opening ident and the footer."
      />
      <SavedBanner show={Boolean(saved)} />
      <ErrorBanner message={error} />

      <form action={saveSettings} encType="multipart/form-data">
        <div className="cms-card">
          <h2>Brand &amp; identity</h2>
          <p className="cms-card-desc">
            The studio name and logo used across the site, intro and footer.
          </p>
          <div className="cms-grid">
            <Field label="Site name">
              <input
                name="siteName"
                defaultValue={settings?.siteName ?? ""}
                required
              />
            </Field>
            <Field label="Accent word">
              <input
                name="siteNameAccent"
                defaultValue={settings?.siteNameAccent ?? ""}
              />
            </Field>
            <Field label="Tagline">
              <input name="tagline" defaultValue={settings?.tagline ?? ""} />
            </Field>
            <Field
              label="Logo image"
              full
              hint="Upload a logo file, or keep/use a URL. Uploaded files are saved to /uploads/branding."
            >
              <input type="file" name="logoFile" accept="image/*" />
              <input name="logoUrl" defaultValue={settings?.logoUrl ?? ""} placeholder="/assets/leveling-media-master-logo-cropped.png" />
            </Field>
            <Field label="Logo alt text" full>
              <input name="logoAlt" defaultValue={settings?.logoAlt ?? ""} />
            </Field>
            <Field label="Theme colour">
              <input
                name="themeColor"
                defaultValue={settings?.themeColor ?? "#070707"}
              />
            </Field>
          </div>
        </div>

        <div className="cms-card">
          <h2>SEO</h2>
          <p className="cms-card-desc">
            Used for the browser tab and search engine listings.
          </p>
          <div className="cms-grid">
            <Field label="Meta title" full>
              <input
                name="metaTitle"
                defaultValue={settings?.metaTitle ?? ""}
              />
            </Field>
            <Field label="Meta description" full>
              <textarea
                name="metaDescription"
                rows={3}
                defaultValue={settings?.metaDescription ?? ""}
              />
            </Field>
          </div>
        </div>

        <div className="cms-card">
          <h2>Opening ident</h2>
          <p className="cms-card-desc">
            The cinematic loading screen shown before the homepage.
          </p>
          <div className="cms-grid">
            <Field label="Intro tagline">
              <input
                name="introTagline"
                defaultValue={settings?.introTagline ?? ""}
              />
            </Field>
            <Field
              label="Intro video"
              full
              hint="Upload an MP4/WebM file or use a URL. Plays muted behind the opening ident."
            >
              <input type="file" name="introVideoFile" accept="video/mp4,video/webm,video/*" />
              <input
                name="introVideoUrl"
                defaultValue={settings?.introVideoUrl ?? ""}
                placeholder="/assets/Intro.mp4"
              />
            </Field>
            <Field
              label="Auto-dismiss (ms)"
              hint="How long the ident stays before the homepage appears (0 - 60000)."
            >
              <input
                type="number"
                name="introAutoDismissMs"
                min={0}
                max={60000}
                step={100}
                defaultValue={settings?.introAutoDismissMs ?? 13000}
              />
            </Field>
          </div>
        </div>

        <div className="cms-card">
          <h2>Enquiries</h2>
          <p className="cms-card-desc">
            Every enquiry is stored in the CMS inbox. Add a notification address
            to receive enquiry emails when Resend is configured
            (<code>RESEND_API_KEY</code>).
          </p>
          <div className="cms-grid">
            <Field
              label="Notification email"
              full
              hint="Private studio email address for enquiry notifications. Leave blank to store enquiries in the CMS only."
            >
              <input
                type="email"
                name="notificationEmail"
                defaultValue={settings?.notificationEmail ?? ""}
                placeholder="studio@levelingmedia.com"
              />
            </Field>
          </div>
        </div>

        <div className="cms-card">
          <h2>Footer</h2>
          <p className="cms-card-desc">
            Use <code>{"{year}"}</code> in the rights line to insert the current
            year automatically.
          </p>
          <div className="cms-grid">
            <Field label="Footer tagline" full>
              <input
                name="footerTagline"
                defaultValue={settings?.footerTagline ?? ""}
              />
            </Field>
            <Field label="Rights line" full>
              <input
                name="footerRights"
                defaultValue={settings?.footerRights ?? ""}
              />
            </Field>
            <Field label="Footer note" hint="Small line shown at the bottom of the footer.">
              <input
                name="footerNote"
                defaultValue={(settings as any)?.footerNote ?? "Independent film & television studio."}
              />
            </Field>
            <Field label="Back-to-top label">
              <input
                name="backToTopLabel"
                defaultValue={settings?.backToTopLabel ?? ""}
              />
            </Field>
          </div>
        </div>

        <div className="cms-form-actions">
          <button className="cms-btn cms-btn-primary" type="submit">
            Save settings
          </button>
        </div>
      </form>
    </>
  );
}


