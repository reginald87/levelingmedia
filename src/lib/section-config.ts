export const SECTION_PAGES = [
  {
    id: "home",
    label: "Home",
    description: "The landing page \u2014 hero, teasers and calls-to-action.",
  },
  {
    id: "studio",
    label: "The Studio",
    description: "The studio story page.",
  },
  {
    id: "productions",
    label: "Productions",
    description: "The production slate page header.",
  },
  {
    id: "approach",
    label: "Approach",
    description: "The approach page header.",
  },
  {
    id: "leadership",
    label: "Leadership",
    description: "The leadership page header.",
  },
  {
    id: "contact",
    label: "Contact",
    description: "The contact page header.",
  },
  {
    id: "news",
    label: "News",
    description: "Studio announcements and the news index.",
  },
  {
    id: "videos",
    label: "Videos",
    description: "Trailers, teasers and behind-the-scenes video.",
  },
  {
    id: "partnerships",
    label: "Partnerships",
    description: "Production partnerships and business collaboration.",
  },
] as const;

export type SectionPageId = (typeof SECTION_PAGES)[number]["id"];

export const SECTION_META = [
  /* -------------------------------- HOME --------------------------------- */
  {
    key: "home.hero",
    page: "home",
    label: "Hero carousel",
    description:
      "The first carousel slide (studio ident). Heading and body accept HTML; body copy appears on the slide, while slide actions are generated automatically. Featured productions fill the remaining slides.",
  },
  {
    key: "home.studio",
    page: "home",
    label: "The Studio teaser",
    description:
      "Homepage studio introduction. Body accepts HTML paragraphs and the link to /studio.",
  },
  {
    key: "home.manifesto",
    page: "home",
    label: "Manifesto",
    description:
      "The centred creative-belief band. Body is plain text (one paragraph). Signature accepts HTML.",
  },
  {
    key: "home.productions",
    page: "home",
    label: "Productions teaser",
    description:
      "Intro copy for the homepage slate. The projects themselves are managed under Productions.",
  },
  {
    key: "home.approach",
    page: "home",
    label: "Approach teaser",
    description:
      "Intro copy for the homepage approach band. The principles are managed under Principles.",
  },
  {
    key: "home.leadership",
    page: "home",
    label: "Leadership teaser",
    description:
      "Intro copy for the homepage leadership band. The founders are managed under Founders.",
  },
  {
    key: "home.collab",
    page: "home",
    label: "Collaboration CTA",
    description:
      "The 'next story' call-to-action band. Body is plain text (one paragraph).",
  },
  {
    key: "home.news",
    page: "home",
    label: "News teaser",
    description:
      "Intro copy for the latest studio news. Articles are managed under News.",
  },

  /* ------------------------------- STUDIO -------------------------------- */
  {
    key: "studio.hero",
    page: "studio",
    label: "Studio hero",
    description: "The opening statement on the studio page. Body accepts HTML.",
  },
  {
    key: "studio.story",
    page: "studio",
    label: "Our story",
    description:
      "The studio story. Body accepts HTML paragraphs and the link to /productions.",
  },
  {
    key: "studio.belief",
    page: "studio",
    label: "Creative belief",
    description:
      "The creative-belief band. Body is plain text (one paragraph). Signature accepts HTML.",
  },
  {
    key: "studio.vision",
    page: "studio",
    label: "Vision & creative direction",
    description:
      "The studio's long-term vision and creative direction. Body accepts HTML paragraphs.",
  },

  /* ----------------------------- PRODUCTIONS ----------------------------- */
  {
    key: "productions.hero",
    page: "productions",
    label: "Productions hero",
    description: "The opening statement on the productions page. Body accepts HTML.",
  },

  /* ------------------------------- APPROACH ------------------------------ */
  {
    key: "approach.hero",
    page: "approach",
    label: "Approach hero",
    description:
      "The opening statement on the approach page. Principles are managed under Principles.",
  },

  /* ------------------------------ LEADERSHIP ----------------------------- */
  {
    key: "leadership.hero",
    page: "leadership",
    label: "Leadership hero",
    description:
      "The opening statement on the leadership page. Founders are managed under Founders.",
  },

  /* ------------------------------- CONTACT ------------------------------- */
  {
    key: "contact.hero",
    page: "contact",
    label: "Contact hero",
    description:
      "The opening statement on the contact page. The enquiry form is built in.",
  },
  {
    key: "contact.body",
    page: "contact",
    label: "Contact intro",
    description:
      "Text beside the contact form. Heading accepts HTML (<br>, <em>). Body is plain text. Note stores trust lines (one per line: Title. Detail).",
  },

  /* --------------------------------- NEWS -------------------------------- */
  {
    key: "news.hero",
    page: "news",
    label: "News hero",
    description:
      "The opening statement on the news index. Articles are managed under News.",
  },

  /* -------------------------------- VIDEOS ------------------------------- */
  {
    key: "videos.hero",
    page: "videos",
    label: "Videos hero",
    description:
      "The opening statement on the video library. Videos are managed under Videos.",
  },

  /* ----------------------------- PARTNERSHIPS ---------------------------- */
  {
    key: "partnerships.hero",
    page: "partnerships",
    label: "Partnerships hero",
    description:
      "The opening statement on the partnerships page. The enquiry form is built in.",
  },
  {
    key: "partnerships.body",
    page: "partnerships",
    label: "Partnership introduction",
    description:
      "Who the studio works with and what a partnership can look like. Body accepts HTML.",
  },
  {
    key: "partnerships.form",
    page: "partnerships",
    label: "Partnership form intro",
    description:
      "Text beside the partnership form. Heading accepts HTML (<br>, <em>). Body is plain text.",
  },
  {
    key: "news.list",
    page: "news",
    label: "News listing intro",
    description:
      "Intro copy above the news list. Heading accepts HTML (<br>, <em>). Body is plain text.",
  },
  {
    key: "videos.list",
    page: "videos",
    label: "Videos page copy",
    description:
      "Copy for the videos page/listing and coming-soon panel. Heading/body accept HTML where used; CTA label is the button text.",
  },
] as const;

export type SectionKey = (typeof SECTION_META)[number]["key"];

export const SECTION_KEYS: SectionKey[] = SECTION_META.map((s) => s.key);

export function sectionsForPage(page: SectionPageId) {
  return SECTION_META.filter((meta) => meta.page === page);
}

