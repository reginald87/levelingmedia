export const ENQUIRY_TYPES = [
  { value: "BUSINESS", label: "Business enquiries" },
  { value: "PRODUCTION_PARTNERSHIP", label: "Production partnerships" },
  { value: "DISTRIBUTION", label: "Distribution enquiries" },
  { value: "MEDIA_PRESS", label: "Media and press" },
  { value: "GENERAL", label: "General enquiries" },
] as const;

export type EnquiryTypeValue = (typeof ENQUIRY_TYPES)[number]["value"];

export function isEnquiryType(value: string): value is EnquiryTypeValue {
  return ENQUIRY_TYPES.some((type) => type.value === value);
}

export function enquiryTypeLabel(value: string): string {
  return ENQUIRY_TYPES.find((type) => type.value === value)?.label ?? "General enquiries";
}

export const PRODUCTION_STATUSES = [
  "UPCOMING PRODUCTION",
  "IN PRODUCTION",
  "POST-PRODUCTION",
  "COMPLETED",
] as const;

export type ProductionStatus = (typeof PRODUCTION_STATUSES)[number];

export function isProductionStatus(value: string): value is ProductionStatus {
  return PRODUCTION_STATUSES.includes(value as ProductionStatus);
}

export const VIDEO_KINDS = [
  { value: "TRAILER", label: "Official trailer" },
  { value: "TEASER", label: "Teaser" },
  { value: "BEHIND_THE_SCENES", label: "Behind the scenes" },
  { value: "ANNOUNCEMENT", label: "Production announcement" },
  { value: "STUDIO", label: "Studio feature" },
  { value: "PROMOTIONAL", label: "Promotional" },
  { value: "OTHER", label: "Other" },
] as const;

export type VideoKind = (typeof VIDEO_KINDS)[number]["value"];

export function isVideoKind(value: string): value is VideoKind {
  return VIDEO_KINDS.some((kind) => kind.value === value);
}

export function videoKindLabel(value: string): string {
  return VIDEO_KINDS.find((kind) => kind.value === value)?.label ?? "Video";
}

export const ARTICLE_CATEGORIES = [
  "STUDIO NEWS",
  "PRODUCTION",
  "CASTING",
  "PARTNERSHIPS",
  "INDUSTRY",
  "BEHIND THE SCENES",
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export function isArticleCategory(value: string): value is ArticleCategory {
  return ARTICLE_CATEGORIES.includes(value as ArticleCategory);
}
