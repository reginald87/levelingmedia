import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const SAFE_NAME = /[^a-zA-Z0-9._-]+/g;
const ALLOWED_FOLDERS = new Set(["branding", "projects", "news", "videos", "founders"]);
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const VIDEO_EXT = new Set([".mp4", ".webm", ".mov", ".m4v"]);
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_VIDEO_BYTES = 250 * 1024 * 1024;
const MAX_GALLERY_FILES = 20;

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".m4v": "video/x-m4v",
};

type StorageConfig = {
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  endpoint?: string;
  forcePathStyle: boolean;
};

let cachedClient: S3Client | null = null;
let cachedClientKey = "";

function storageConfig(): StorageConfig | null {
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!bucket || !accessKeyId || !secretAccessKey) return null;

  const endpoint = process.env.S3_ENDPOINT || undefined;
  return {
    bucket,
    region: process.env.S3_REGION || "auto",
    accessKeyId,
    secretAccessKey,
    endpoint,
    forcePathStyle:
      process.env.S3_FORCE_PATH_STYLE === "true" || Boolean(endpoint),
  };
}

function getClient(config: StorageConfig): S3Client {
  const key = `${config.region}|${config.endpoint ?? ""}|${config.accessKeyId}|${config.forcePathStyle}`;
  if (!cachedClient || cachedClientKey !== key) {
    cachedClient = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      forcePathStyle: config.forcePathStyle,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
    cachedClientKey = key;
  }
  return cachedClient;
}

function publicUrl(config: StorageConfig, key: string): string {
  const base = process.env.S3_PUBLIC_BASE_URL;
  if (base) return `${base.replace(/\/+$/, "")}/${key}`;
  if (config.endpoint) {
    return `${config.endpoint.replace(/\/+$/, "")}/${config.bucket}/${key}`;
  }
  return `https://${config.bucket}.s3.${config.region}.amazonaws.com/${key}`;
}

function extFromName(name: string) {
  const ext = path.extname(name).toLowerCase();
  return ext && ext.length <= 10 ? ext : "";
}

function baseName(name: string) {
  const base = path.basename(name, path.extname(name));
  const clean = base.replace(SAFE_NAME, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return clean || "file";
}

function contentTypeFor(ext: string, declared?: string) {
  const type = (declared || "").toLowerCase();
  if (type.startsWith("image/") || type.startsWith("video/")) return type;
  return CONTENT_TYPES[ext] || "application/octet-stream";
}

function assertAllowed(file: File, ext: string) {
  const type = (file.type || "").toLowerCase();
  const isImage = IMAGE_EXT.has(ext);
  const isVideo = VIDEO_EXT.has(ext);
  if (!isImage && !isVideo) {
    throw new Error("Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, AVIF, MP4, WEBM, MOV.");
  }
  if (isImage && type && !type.startsWith("image/")) {
    throw new Error("Invalid image upload.");
  }
  if (isVideo && type && !type.startsWith("video/")) {
    throw new Error("Invalid video upload.");
  }
  if (isImage && file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image is too large (max 12MB).");
  }
  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    throw new Error("Video is too large (max 250MB).");
  }
}

export async function saveUploadedFile(
  value: FormDataEntryValue | null,
  folder: string,
): Promise<string | null> {
  if (!(value instanceof File)) return null;
  if (!value.size || !value.name || value.name === "undefined") return null;
  if (!ALLOWED_FOLDERS.has(folder)) throw new Error("Invalid upload destination.");

  const ext = extFromName(value.name);
  assertAllowed(value, ext);

  const bytes = Buffer.from(await value.arrayBuffer());
  if (!bytes.length) return null;

  const name = `${Date.now()}-${randomUUID().slice(0, 8)}-${baseName(value.name)}${ext}`;

  const config = storageConfig();
  if (config) {
    const key = `${folder}/${name}`;
    await getClient(config).send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: key,
        Body: bytes,
        ContentType: contentTypeFor(ext, value.type),
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return publicUrl(config, key);
  }

  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);

  return `/uploads/${folder}/${name}`;
}

export async function saveUploadedFiles(
  formData: FormData,
  key: string,
  folder: string,
): Promise<string[]> {
  const values = formData.getAll(key).slice(0, MAX_GALLERY_FILES);
  const urls: string[] = [];
  for (const value of values) {
    const url = await saveUploadedFile(value, folder);
    if (url) urls.push(url);
  }
  return urls;
}
