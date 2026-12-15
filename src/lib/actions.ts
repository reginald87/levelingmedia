"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession, getSession, requireSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { SECTION_KEYS, type SectionKey } from "@/lib/section-config";
import { saveUploadedFile, saveUploadedFiles } from "@/lib/uploads";
import {
  ARTICLE_CATEGORIES,
  PRODUCTION_STATUSES,
  enquiryTypeLabel,
  isArticleCategory,
  isEnquiryType,
  isProductionStatus,
  isVideoKind,
} from "@/lib/studio";

function text(fd: FormData, name: string): string {
  return String(fd.get(name) ?? "").trim();
}

function checked(fd: FormData, name: string): boolean {
  return fd.get(name) !== null;
}

function int(fd: FormData, name: string, fallback = 0): number {
  const value = Number.parseInt(String(fd.get(name) ?? ""), 10);
  return Number.isFinite(value) ? value : fallback;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function uniqueProjectSlug(base: string, currentId?: string): Promise<string> {
  const clean = slugify(base) || `project-${Date.now()}`;
  let slug = clean;
  let suffix = 2;

  for (;;) {
    const existing = await prisma.project.findUnique({ where: { slug } });
    if (!existing || existing.id === currentId) return slug;
    slug = `${clean}-${suffix++}`;
  }
}

async function uniqueFounderSlug(base: string, currentId?: string): Promise<string> {
  const clean = slugify(base) || `founder-${Date.now()}`;
  let slug = clean;
  let suffix = 2;

  for (;;) {
    const existing = await prisma.founder.findUnique({ where: { slug } });
    if (!existing || existing.id === currentId) return slug;
    slug = `${clean}-${suffix++}`;
  }
}

async function uniqueArticleSlug(base: string, currentId?: string): Promise<string> {
  const clean = slugify(base) || `article-${Date.now()}`;
  let slug = clean;
  let suffix = 2;

  for (;;) {
    const existing = await prisma.article.findUnique({ where: { slug } });
    if (!existing || existing.id === currentId) return slug;
    slug = `${clean}-${suffix++}`;
  }
}

async function uniqueVideoSlug(base: string, currentId?: string): Promise<string> {
  const clean = slugify(base) || `video-${Date.now()}`;
  let slug = clean;
  let suffix = 2;

  for (;;) {
    const existing = await prisma.video.findUnique({ where: { slug } });
    if (!existing || existing.id === currentId) return slug;
    slug = `${clean}-${suffix++}`;
  }
}

function optionalDate(fd: FormData, name: string): Date | undefined {
  const value = text(fd, name);
  if (!value) return undefined;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

async function requireAdmin() {
  const session = await requireSession().catch(() => null);
  if (!session || (session.role !== "ADMIN" && session.role !== "EDITOR")) redirect("/admin/login");
  return session;
}

async function requireOwnerAdmin() {
  const session = await requireAdmin();
  if (session.role !== "ADMIN") redirect("/admin?error=forbidden");
  return session;
}

async function audit(session: { id: string; name: string; email: string } | null, action: string, entity: string, summary: string, entityId?: string | null, meta?: unknown) {
  await logAudit(prisma as any, {
    actorId: session?.id,
    actorName: session?.name,
    actorEmail: session?.email,
    action,
    entity,
    entityId,
    summary,
    meta,
  });
}

function safeUrl(value: string): string {
  const v = value.trim();
  if (!v) return "";
  if (v.startsWith("/")) return v;
  if (v.toLowerCase().startsWith("mailto:")) return v;
  try {
    const url = new URL(v);
    if (url.protocol === "https:" || url.protocol === "http:") return v;
  } catch {
    return "";
  }
  return "";
}

const contactHits = new Map<string, { count: number; resetAt: number }>();

function checkContactRateLimit(key: string) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const max = 5;
  const entry = contactHits.get(key);
  if (!entry || entry.resetAt < now) {
    contactHits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
}

/* -------------------------------------------------------------------------- */
/* Auth                                                                        */
/* -------------------------------------------------------------------------- */

export async function login(formData: FormData) {
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) redirect("/admin/login?error=missing");

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;

  if (!user || !valid) redirect("/admin/login?error=invalid");

  await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  await audit({ id: user.id, name: user.name, email: user.email }, "login", "user", `Signed in`, user.id);

  redirect("/admin");
}

export async function logout() {
  const session = await getSession();
  if (session) await audit(session, "logout", "user", "Signed out", session.id);
  await destroySession();
  redirect("/admin/login");
}

export async function changePassword(formData: FormData) {
  const session = await requireAdmin();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    redirect("/admin/account?error=missing");
  }
  if (newPassword.length < 8) redirect("/admin/account?error=short");
  if (newPassword !== confirmPassword) redirect("/admin/account?error=match");
  if (newPassword === currentPassword) redirect("/admin/account?error=same");

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    redirect("/admin/account?error=current");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 12) },
  });
  await audit(session, "update", "user", "Changed own password", user.id);

  revalidatePath("/admin/account");
  redirect("/admin/account?saved=1");
}

/* -------------------------------------------------------------------------- */
/* Settings                                                                    */
/* -------------------------------------------------------------------------- */

export async function saveSettings(formData: FormData) {
  const session = await requireAdmin();
  let logoUpload: string | null = null;
  let introUpload: string | null = null;
  try {
    logoUpload = await saveUploadedFile(formData.get("logoFile"), "branding");
    introUpload = await saveUploadedFile(formData.get("introVideoFile"), "videos");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed.";
    redirect(`/admin/settings?error=${encodeURIComponent(message)}`);
  }

  const data: any = {
    siteName: text(formData, "siteName"),
    siteNameAccent: text(formData, "siteNameAccent"),
    tagline: text(formData, "tagline"),
    metaTitle: text(formData, "metaTitle"),
    metaDescription: text(formData, "metaDescription"),
    themeColor: text(formData, "themeColor") || "#070707",
    logoUrl: logoUpload || safeUrl(text(formData, "logoUrl")),
    logoAlt: text(formData, "logoAlt"),
    introTagline: text(formData, "introTagline"),
    introVideoUrl: introUpload || safeUrl(text(formData, "introVideoUrl")),
    introAutoDismissMs: Math.min(
      60000,
      Math.max(0, int(formData, "introAutoDismissMs", 13000)),
    ),
    footerTagline: text(formData, "footerTagline"),
    footerRights: text(formData, "footerRights"),
    footerNote: text(formData, "footerNote"),
    backToTopLabel: text(formData, "backToTopLabel"),
    notificationEmail: text(formData, "notificationEmail"),
  };

  try {
    await prisma.siteSettings.upsert({
      where: { id: "singleton" },
      create: { id: "singleton", ...data },
      update: data,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save settings.";
    redirect(`/admin/settings?error=${encodeURIComponent(message.slice(0, 180))}`);
  }
  await audit(session, "update", "settings", "Updated site settings");
  revalidatePath("/");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

/* -------------------------------------------------------------------------- */
/* Users                                                                       */
/* -------------------------------------------------------------------------- */

export async function createUser(formData: FormData) {
  const session = await requireOwnerAdmin();
  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const role = text(formData, "role") === "EDITOR" ? "EDITOR" : "ADMIN";
  const password = String(formData.get("password") ?? "");
  if (!name || !email || password.length < 8) redirect("/admin/users?error=" + encodeURIComponent("Name, email and password (8+ chars) are required."));
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) redirect("/admin/users?error=" + encodeURIComponent("A user with that email already exists."));
  const user = await prisma.user.create({ data: { name, email, role, passwordHash: await bcrypt.hash(password, 12) } });
  await audit(session, "create", "user", `Created user ${email}`, user.id, { role });
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function updateUser(formData: FormData) {
  const session = await requireOwnerAdmin();
  const id = text(formData, "id");
  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const role = text(formData, "role") === "EDITOR" ? "EDITOR" : "ADMIN";
  const password = String(formData.get("password") ?? "");
  if (!id || !name || !email) redirect("/admin/users?error=" + encodeURIComponent("Name and email are required."));
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) redirect("/admin/users?error=" + encodeURIComponent("User not found."));
  if (existing.id === session.id && role !== "ADMIN") redirect("/admin/users?error=" + encodeURIComponent("You cannot demote your own admin account."));
  const conflict = await prisma.user.findUnique({ where: { email } });
  if (conflict && conflict.id !== id) redirect("/admin/users?error=" + encodeURIComponent("Another user already uses that email."));
  const data: any = { name, email, role };
  if (password) {
    if (password.length < 8) redirect("/admin/users?error=" + encodeURIComponent("New password must be at least 8 characters."));
    data.passwordHash = await bcrypt.hash(password, 12);
  }
  await prisma.user.update({ where: { id }, data });
  await audit(session, "update", "user", `Updated user ${email}`, id, { role, passwordChanged: Boolean(password) });
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function deleteUser(formData: FormData) {
  const session = await requireOwnerAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/users");
  if (id === session.id) redirect("/admin/users?error=" + encodeURIComponent("You cannot delete your own account."));
  const count = await prisma.user.count();
  if (count <= 1) redirect("/admin/users?error=" + encodeURIComponent("At least one user account is required."));
  const target = await prisma.user.findUnique({ where: { id } });
  await prisma.user.delete({ where: { id } }).catch(() => undefined);
  await audit(session, "delete", "user", `Deleted user ${target?.email || id}`, id);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

/* -------------------------------------------------------------------------- */
/* Sections                                                                    */
/* -------------------------------------------------------------------------- */

export async function saveSection(formData: FormData) {
  const session = await requireAdmin();
  const key = text(formData, "key");
  if (!SECTION_KEYS.includes(key as SectionKey)) redirect("/admin/sections");

  const data: any = {
    kicker: text(formData, "kicker"),
    eyebrow: text(formData, "eyebrow"),
    heading: text(formData, "heading"),
    body: String(formData.get("body") ?? "").trim(),
    note: String(formData.get("note") ?? "").trim(),
    extra: String(formData.get("extra") ?? "").trim(),
    ctaLabel: text(formData, "ctaLabel"),
    ctaHref: text(formData, "ctaHref"),
  };

  await prisma.section.upsert({
    where: { key },
    create: { key, ...data },
    update: data,
  });
  await audit(session, "update", "section", `Saved section ${key}`, key);

  revalidatePath("/");
  revalidatePath("/admin/sections");
  redirect(`/admin/sections?saved=${encodeURIComponent(key)}`);
}

/* -------------------------------------------------------------------------- */
/* Navigation                                                                  */
/* -------------------------------------------------------------------------- */

export async function saveNavigation(formData: FormData) {
  const session = await requireAdmin();
  const count = int(formData, "count");

  for (let i = 0; i < count; i++) {
    const id = text(formData, `id_${i}`);
    const deleted = checked(formData, `deleted_${i}`);

    if (deleted && id) {
      await prisma.navLink.delete({ where: { id } }).catch(() => undefined);
      continue;
    }

    const label = text(formData, `label_${i}`);
    const href = text(formData, `href_${i}`);

    if (!id && !label) continue;

    const data: any = {
      label: label || "Untitled link",
      href: safeUrl(href),
      isCta: checked(formData, `isCta_${i}`),
      order: int(formData, `order_${i}`, i + 1),
    };

    if (id) {
      await prisma.navLink.update({ where: { id }, data }).catch(() => undefined);
    } else {
      await prisma.navLink.create({ data });
    }
  }

  await audit(session, "update", "navigation", "Updated navigation links");
  await audit(session, "update", "navigation", "Updated navigation links");
  revalidatePath("/");
  revalidatePath("/admin/navigation");
  redirect("/admin/navigation?saved=1");
}

/* -------------------------------------------------------------------------- */
/* Projects                                                                    */
/* -------------------------------------------------------------------------- */

export async function saveProjects(formData: FormData) {
  const session = await requireAdmin();
  const count = int(formData, "count");

  for (let i = 0; i < count; i++) {
    const id = text(formData, `id_${i}`);
    const deleted = checked(formData, `deleted_${i}`);

    if (deleted && id) {
      await prisma.project.delete({ where: { id } }).catch(() => undefined);
      continue;
    }

    const title = text(formData, `title_${i}`);
    if (!id && !title) continue;

    const requestedSlug = text(formData, `slug_${i}`);
    const slug = await uniqueProjectSlug(
      requestedSlug || title || `project-${i + 1}`,
      id || undefined,
    );

    const requestedStatus = text(formData, `status_${i}`).toUpperCase();
    const status = isProductionStatus(requestedStatus)
      ? requestedStatus
      : PRODUCTION_STATUSES[0];

    const heroUpload = await saveUploadedFile(formData.get(`heroImageFile_${i}`), "projects");
    const posterUpload = await saveUploadedFile(formData.get(`posterImageFile_${i}`), "projects");
    const galleryText = String(formData.get(`gallery_${i}`) ?? "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [url, ...rest] = line.split("|");
        const clean = safeUrl((url || "").trim());
        if (!clean) return "";
        const alt = rest.join("|").trim();
        return alt ? `${clean} | ${alt}` : clean;
      })
      .filter(Boolean)
      .join("\n");
    const galleryUploads = await saveUploadedFiles(formData, `galleryFiles_${i}`, "projects");
    const gallery = [galleryText, ...galleryUploads.map((url) => `${url} | `)].filter(Boolean).join("\n");

    const data: any = {
      slug,
      code: text(formData, `code_${i}`),
      title: title || "Untitled project",
      type: text(formData, `type_${i}`),
      detail: String(formData.get(`detail_${i}`) ?? "").trim(),
      status,
      tagline: text(formData, `tagline_${i}`),
      logline: String(formData.get(`logline_${i}`) ?? "").trim(),
      synopsis: String(formData.get(`synopsis_${i}`) ?? "").trim(),
      releaseWindow: text(formData, `releaseWindow_${i}`),
      director: text(formData, `director_${i}`),
      writer: text(formData, `writer_${i}`),
      producers: text(formData, `producers_${i}`),
      castList: String(formData.get(`castList_${i}`) ?? "").trim(),
      keyCrew: String(formData.get(`keyCrew_${i}`) ?? "").trim(),
      gallery,
      heroImageUrl: heroUpload || safeUrl(text(formData, `heroImageUrl_${i}`)),
      posterImageUrl: posterUpload || safeUrl(text(formData, `posterImageUrl_${i}`)),
      artLetter: text(formData, `artLetter_${i}`),
      theme: text(formData, `theme_${i}`) || "gold",
      accent: text(formData, `accent_${i}`),
      featured: checked(formData, `featured_${i}`),
      published: checked(formData, `published_${i}`),
      order: int(formData, `order_${i}`, i + 1),
    };

    if (id) {
      await prisma.project.update({ where: { id }, data }).catch(() => undefined);
    } else {
      await prisma.project.create({ data });
    }
  }

  await audit(session, "update", "project", "Updated productions");
  revalidatePath("/");
  revalidatePath("/productions");
  revalidatePath("/admin/projects");
  redirect("/admin/projects?saved=1");
}

/* -------------------------------------------------------------------------- */
/* News                                                                        */
/* -------------------------------------------------------------------------- */

export async function saveArticles(formData: FormData) {
  const session = await requireAdmin();
  const count = int(formData, "count");

  for (let i = 0; i < count; i++) {
    const id = text(formData, `id_${i}`);
    const deleted = checked(formData, `deleted_${i}`);

    if (deleted && id) {
      await prisma.article.delete({ where: { id } }).catch(() => undefined);
      continue;
    }

    const title = text(formData, `title_${i}`);
    if (!id && !title) continue;

    const slug = await uniqueArticleSlug(
      text(formData, `slug_${i}`) || title || "article",
      id || undefined,
    );

    const requestedCategory = text(formData, `category_${i}`).toUpperCase();
    const category = isArticleCategory(requestedCategory)
      ? requestedCategory
      : ARTICLE_CATEGORIES[0];

    const projectId = text(formData, `projectId_${i}`) || null;
    const publishedAt = optionalDate(formData, `publishedAt_${i}`);

    const coverUpload = await saveUploadedFile(formData.get(`coverImageFile_${i}`), "news");

    const data: any = {
      slug,
      title: title || "Untitled announcement",
      excerpt: String(formData.get(`excerpt_${i}`) ?? "").trim(),
      body: String(formData.get(`body_${i}`) ?? "").trim(),
      category,
      coverImageUrl: coverUpload || safeUrl(text(formData, `coverImageUrl_${i}`)),
      projectId,
      featured: checked(formData, `featured_${i}`),
      published: checked(formData, `published_${i}`),
      ...(publishedAt ? { publishedAt } : {}),
    };

    if (id) {
      await prisma.article.update({ where: { id }, data }).catch(() => undefined);
    } else {
      await prisma.article.create({ data });
    }
  }

  revalidatePath("/");
  revalidatePath("/news");
  revalidatePath("/productions");
  revalidatePath("/admin/news");
  redirect("/admin/news?saved=1");
}

/* -------------------------------------------------------------------------- */
/* Videos                                                                      */
/* -------------------------------------------------------------------------- */

export async function saveVideos(formData: FormData) {
  const session = await requireAdmin();
  const count = int(formData, "count");

  for (let i = 0; i < count; i++) {
    const id = text(formData, `id_${i}`);
    const deleted = checked(formData, `deleted_${i}`);

    if (deleted && id) {
      await prisma.video.delete({ where: { id } }).catch(() => undefined);
      continue;
    }

    const title = text(formData, `title_${i}`);
    if (!id && !title) continue;

    const slug = await uniqueVideoSlug(
      text(formData, `slug_${i}`) || title || "video",
      id || undefined,
    );

    const requestedKind = text(formData, `kind_${i}`).toUpperCase();
    const kind = isVideoKind(requestedKind) ? requestedKind : "TRAILER";
    const projectId = text(formData, `projectId_${i}`) || null;
    const releasedAt = optionalDate(formData, `releasedAt_${i}`);

    const videoUpload = await saveUploadedFile(formData.get(`videoFile_${i}`), "videos");
    const thumbnailUpload = await saveUploadedFile(formData.get(`thumbnailFile_${i}`), "videos");

    const data: any = {
      slug,
      title: title || "Untitled video",
      kind,
      description: String(formData.get(`description_${i}`) ?? "").trim(),
      videoUrl: videoUpload || safeUrl(text(formData, `videoUrl_${i}`)),
      embedUrl: safeUrl(text(formData, `embedUrl_${i}`)),
      thumbnailUrl: thumbnailUpload || safeUrl(text(formData, `thumbnailUrl_${i}`)),
      duration: text(formData, `duration_${i}`),
      projectId,
      featured: checked(formData, `featured_${i}`),
      published: checked(formData, `published_${i}`),
      order: int(formData, `order_${i}`, i + 1),
      ...(releasedAt ? { releasedAt } : {}),
    };

    if (id) {
      await prisma.video.update({ where: { id }, data }).catch(() => undefined);
    } else {
      await prisma.video.create({ data });
    }
  }

  revalidatePath("/");
  revalidatePath("/videos");
  revalidatePath("/productions");
  revalidatePath("/admin/videos");
  redirect("/admin/videos?saved=1");
}

/* -------------------------------------------------------------------------- */
/* Principles                                                                  */
/* -------------------------------------------------------------------------- */

export async function savePrinciples(formData: FormData) {
  const session = await requireAdmin();
  const count = int(formData, "count");

  for (let i = 0; i < count; i++) {
    const id = text(formData, `id_${i}`);
    const deleted = checked(formData, `deleted_${i}`);

    if (deleted && id) {
      await prisma.principle.delete({ where: { id } }).catch(() => undefined);
      continue;
    }

    const title = text(formData, `title_${i}`);
    if (!id && !title) continue;

    const data: any = {
      number: text(formData, `number_${i}`),
      title: title || "Untitled principle",
      body: String(formData.get(`body_${i}`) ?? "").trim(),
      order: int(formData, `order_${i}`, i + 1),
    };

    if (id) {
      await prisma.principle.update({ where: { id }, data }).catch(() => undefined);
    } else {
      await prisma.principle.create({ data });
    }
  }

  await audit(session, "update", "principle", "Updated principles");
  revalidatePath("/");
  revalidatePath("/admin/principles");
  redirect("/admin/principles?saved=1");
}

/* -------------------------------------------------------------------------- */
/* Founders                                                                    */
/* -------------------------------------------------------------------------- */

export async function saveFounders(formData: FormData) {
  const session = await requireAdmin();
  const count = int(formData, "count");

  for (let i = 0; i < count; i++) {
    const id = text(formData, `id_${i}`);
    const deleted = checked(formData, `deleted_${i}`);

    if (deleted && id) {
      await prisma.founder.delete({ where: { id } }).catch(() => undefined);
      continue;
    }

    const name = text(formData, `name_${i}`);
    if (!id && !name) continue;

    const slug = await uniqueFounderSlug(
      text(formData, `slug_${i}`) || name || "founder",
      id || undefined,
    );

    const imageUpload = await saveUploadedFile(formData.get(`imageFile_${i}`), "founders");

    const data: any = {
      slug,
      indexLabel: text(formData, `indexLabel_${i}`),
      name: name || "Untitled founder",
      role: text(formData, `role_${i}`),
      monogram: text(formData, `monogram_${i}`),
      bio: String(formData.get(`bio_${i}`) ?? "").trim(),
      imageUrl: imageUpload || safeUrl(text(formData, `imageUrl_${i}`)),
      order: int(formData, `order_${i}`, i + 1),
    };

    if (id) {
      await prisma.founder.update({ where: { id }, data }).catch(() => undefined);
    } else {
      await prisma.founder.create({ data });
    }
  }

  await audit(session, "update", "founder", "Updated founders");
  revalidatePath("/");
  revalidatePath("/leadership");
  revalidatePath("/admin/founders");
  redirect("/admin/founders?saved=1");
}

/* -------------------------------------------------------------------------- */
/* Contact details                                                             */
/* -------------------------------------------------------------------------- */

export async function saveContactDetails(formData: FormData) {
  const session = await requireAdmin();
  const count = int(formData, "count");

  for (let i = 0; i < count; i++) {
    const id = text(formData, `id_${i}`);
    const deleted = checked(formData, `deleted_${i}`);

    if (deleted && id) {
      await prisma.contactDetail
        .delete({ where: { id } })
        .catch(() => undefined);
      continue;
    }

    const label = text(formData, `label_${i}`);
    if (!id && !label) continue;

    const data: any = {
      label: label || "Untitled",
      value: text(formData, `value_${i}`),
      href: safeUrl(text(formData, `href_${i}`)),
      order: int(formData, `order_${i}`, i + 1),
    };

    if (id) {
      await prisma.contactDetail
        .update({ where: { id }, data })
        .catch(() => undefined);
    } else {
      await prisma.contactDetail.create({ data });
    }
  }

  await audit(session, "update", "contactDetail", "Updated contact details");
  revalidatePath("/");
  revalidatePath("/admin/contact");
  redirect("/admin/contact?saved=1");
}

/* -------------------------------------------------------------------------- */
/* Contact form                                                                */
/* -------------------------------------------------------------------------- */

export type ContactState = {
  status: "idle" | "success" | "error";
  message: string;
};

async function notifyEnquiry(input: {
  name: string;
  email: string;
  enquiryType: string;
  subject: string;
  message: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "singleton" },
  });
  const to =
    settings?.notificationEmail?.trim() ||
    process.env.CONTACT_NOTIFICATION_EMAIL ||
    "";
  if (!to) return;

  const from =
    process.env.CONTACT_FROM_EMAIL ||
    "LEVELING MEDIA <onboarding@resend.dev>";
  const typeLabel = enquiryTypeLabel(input.enquiryType);

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: input.email,
        subject: `[${typeLabel}] ${input.subject || "New studio enquiry"}`,
        text: [
          `New enquiry from the LEVELING MEDIA website`,
          ``,
          `Type: ${typeLabel}`,
          `Name: ${input.name}`,
          `Email: ${input.email}`,
          `Subject: ${input.subject || "No subject"}`,
          ``,
          input.message,
        ].join("\n"),
      }),
    });
  } catch {
    // The enquiry is already stored in the CMS inbox. Email delivery is optional.
  }
}

export async function submitContact(
  _previous: ContactState | undefined,
  formData: FormData,
): Promise<ContactState> {
  const honeypot = String(formData.get("company") ?? "").trim();
  if (honeypot) {
    return { status: "success", message: "Thank you \u2014 your message is on its way." };
  }

  const name = text(formData, "name").slice(0, 120);
  const email = text(formData, "email").toLowerCase().slice(0, 160);
  const requestedType = text(formData, "enquiryType");
  const enquiryType = isEnquiryType(requestedType) ? requestedType : "GENERAL";
  const subject = (text(formData, "subject") || enquiryTypeLabel(enquiryType)).slice(0, 160);
  const message = String(formData.get("message") ?? "").trim().slice(0, 5000);
  const ip = (await import("next/headers")).headers().then((h) => h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown").catch(() => "unknown");

  if (!checkContactRateLimit(`${await ip}:${email || "anon"}`)) {
    return { status: "error", message: "Too many enquiries were sent from this connection. Please try again later." };
  }

  if (!name || !email || !message) {
    return { status: "error", message: "Please add your name, email and a message." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "That email address doesn\u2019t look right." };
  }

  if (message.length < 10) {
    return { status: "error", message: "Please share a little more detail." };
  }

  const created = await prisma.contactSubmission.create({
    data: { name, email, enquiryType, subject, message },
  });
  await logAudit(prisma as any, { action: "create", entity: "contactSubmission", entityId: created.id, summary: `New enquiry: ${subject || enquiryTypeLabel(enquiryType)}`, meta: { email, enquiryType } });

  await notifyEnquiry({ name, email, enquiryType, subject, message });

  revalidatePath("/admin/inbox");

  return {
    status: "success",
    message:
      "Thank you \u2014 your message has reached the studio. We\u2019ll be in touch.",
  };
}

/* -------------------------------------------------------------------------- */
/* Inbox                                                                       */
/* -------------------------------------------------------------------------- */

export async function setSubmissionStatus(formData: FormData) {
  const session = await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status") || "NEW";
  if (!id) redirect("/admin/inbox");

  await prisma.contactSubmission
    .update({ where: { id }, data: { status } })
    .catch(() => undefined);
  await audit(session, "update", "contactSubmission", `Set enquiry status to ${status}`, id, { status });

  revalidatePath("/admin/inbox");
  redirect("/admin/inbox");
}

export async function deleteSubmission(formData: FormData) {
  const session = await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/inbox");

  await prisma.contactSubmission.delete({ where: { id } }).catch(() => undefined);
  await audit(session, "delete", "contactSubmission", "Deleted enquiry", id);
  revalidatePath("/admin/inbox");
  redirect("/admin/inbox");
}











