export function resolveBrandLogo(url?: string | null): string {
  const value = (url || "").trim();
  if (!value) return "/assets/leveling-media-master-logo-transparent.png";
  if (/leveling-media-master-logo(?:-cropped)?\.(png|jpg|jpeg|webp)$/i.test(value)) {
    return "/assets/leveling-media-master-logo-transparent.png";
  }
  return value;
}
