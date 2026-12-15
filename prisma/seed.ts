import bcrypt from "bcryptjs";
import { createPrismaClient } from "../src/lib/create-prisma";

try {
  process.loadEnvFile();
} catch {
  /* .env is optional: env vars may be provided by the platform */
}

const prisma = createPrismaClient();

const SECTION_DEFAULTS = [
  /* ------------------------------- HOME ---------------------------------- */
  {
    key: "home.hero",
    kicker: "",
    eyebrow: "AN INDEPENDENT FILM & TELEVISION STUDIO",
    heading: "Every script<br>deserves to<br><em>come alive.</em>",
    body:
      '<p class="hero-copy">We are LEVELING MEDIA. We bring stories from the written page to the screen through imagination, craft and cinematic ambition.</p>' +
      '<div class="hero-actions"><a class="button button-gold" href="/studio">Discover the studio <span>\u2197</span></a><a class="text-link" href="/productions">Explore our productions <span>\u2193</span></a></div>',
    note: "FROM THE PAGE TO THE SCREEN.",
    extra: "01 <i></i> 06",
    ctaLabel: "",
    ctaHref: "",
    order: 1,
  },
  {
    key: "home.studio",
    kicker: "01 / THE STUDIO",
    eyebrow: "",
    heading: "We bring<br>every script<br><em>to life.</em>",
    body:
      '<p class="lead">LEVELING MEDIA is an independent film and television studio with a simple ambition: to bring life to every script we touch.</p>' +
      "<p>We believe a script is more than words on a page. It is the beginning of a world, an emotion, an experience waiting to be shared. Our purpose is to recognise that possibility and transform it into compelling screen stories.</p>" +
      '<a class="under-link" href="/studio">Enter the studio <span>\u2197</span></a>',
    note: "",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 2,
  },
  {
    key: "home.manifesto",
    kicker: "",
    eyebrow: "OUR CREATIVE BELIEF",
    heading: "A script is the beginning.<br><em>The screen is where it lives.</em>",
    body:
      "We bring imagination, discipline and cinematic craft together to turn written stories into experiences audiences can feel, remember and share.",
    note: "",
    extra: 'LEVELING MEDIA <span>\u2014 WE BRING STORIES TO LIFE.</span>',
    ctaLabel: "",
    ctaHref: "",
    order: 3,
  },
  {
    key: "home.productions",
    kicker: "02 / UPCOMING PRODUCTIONS",
    eyebrow: "THE LEVELING MEDIA SLATE",
    heading: "Stories taking<br><em>shape.</em>",
    body:
      "Meet the upcoming projects currently on our studio slate. Further production details and announcements will be shared as each project develops.",
    note:
      "Project titles and genres are announced by LEVELING MEDIA. Artwork and further details will be revealed in due course.",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 4,
  },
  {
    key: "home.approach",
    kicker: "03 / OUR APPROACH",
    eyebrow: "",
    heading: "From the written<br><em>word to the screen.</em>",
    body:
      "Every story has its own identity. Our role is to protect its vision and give it the production craft it deserves.",
    note: "",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 5,
  },
  {
    key: "home.leadership",
    kicker: "04 / STUDIO LEADERSHIP",
    eyebrow: "",
    heading: "Independent vision.<br><em>Shared leadership.</em>",
    body:
      "LEVELING MEDIA is led by its co-founders, united by a commitment to bringing distinctive stories to life.",
    note: "",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 6,
  },
  {
    key: "home.collab",
    kicker: "",
    eyebrow: "05 / THE NEXT FRAME",
    heading: "Let's bring the<br>next story <em>to life.</em>",
    body:
      "We welcome conversations with filmmakers, writers, creative talent, production partners and studios who share a belief in ambitious storytelling.",
    note: "",
    extra: "",
    ctaLabel: "Start a conversation",
    ctaHref: "/contact",
    order: 7,
  },

  /* ------------------------------ STUDIO --------------------------------- */
  {
    key: "studio.hero",
    kicker: "",
    eyebrow: "THE STUDIO",
    heading: "An independent studio<br>built for <em>storytelling.</em>",
    body:
      "<p class=\"hero-copy\">LEVELING MEDIA develops and produces film and television with a belief that every script holds a world worth bringing to the screen.</p>",
    note: "INDEPENDENT IN SPIRIT.",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 8,
  },
  {
    key: "studio.story",
    kicker: "01 / OUR STORY",
    eyebrow: "",
    heading: "Born from a<br>belief in <em>story.</em>",
    body:
      '<p class="lead">LEVELING MEDIA exists to move stories from the page to the screen, and from the screen into the lives of audiences.</p>' +
      "<p>We are a studio shaped by curiosity and craft. We look for material with a pulse \u2014 stories that demand to be told and characters that refuse to be forgotten \u2014 and we give them the development, production and creative care they deserve.</p>" +
      "<p>Independently driven and internationally minded, we work with writers, directors and production partners who share our appetite for distinctive, cinematic storytelling.</p>" +
      '<a class="under-link" href="/productions">See what we\u2019re building <span>\u2197</span></a>',
    note: "",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 9,
  },
  {
    key: "studio.belief",
    kicker: "",
    eyebrow: "OUR CREATIVE BELIEF",
    heading: "A script is the beginning.<br><em>The screen is where it lives.</em>",
    body:
      "We bring imagination, discipline and cinematic craft together to turn written stories into experiences audiences can feel, remember and share.",
    note: "",
    extra: 'LEVELING MEDIA <span>\u2014 WE BRING STORIES TO LIFE.</span>',
    ctaLabel: "",
    ctaHref: "",
    order: 10,
  },

  /* ---------------------------- PRODUCTIONS ------------------------------ */
  {
    key: "productions.hero",
    kicker: "",
    eyebrow: "PRODUCTIONS",
    heading: "The slate.<br><em>Stories in motion.</em>",
    body:
      "<p class=\"hero-copy\">The projects currently taking shape at LEVELING MEDIA \u2014 a slate built across genre, scale and ambition.</p>",
    note: "ANNOUNCED BY THE STUDIO.",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 11,
  },

  /* ------------------------------ APPROACH ------------------------------- */
  {
    key: "approach.hero",
    kicker: "",
    eyebrow: "OUR APPROACH",
    heading: "From the written<br><em>word to the screen.</em>",
    body:
      "<p class=\"hero-copy\">Every story has its own identity. Our role is to protect its vision and give it the production craft it deserves.</p>",
    note: "THREE PRINCIPLES.",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 12,
  },

  /* ----------------------------- LEADERSHIP ------------------------------ */
  {
    key: "leadership.hero",
    kicker: "",
    eyebrow: "STUDIO LEADERSHIP",
    heading: "Independent vision.<br><em>Shared leadership.</em>",
    body:
      "<p class=\"hero-copy\">LEVELING MEDIA is led by its co-founders, united by a commitment to bringing distinctive stories to life.</p>",
    note: "CO-FOUNDERS.",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 13,
  },

  /* ------------------------------- CONTACT ------------------------------- */
  {
    key: "contact.hero",
    kicker: "06 / CONTACT",
    eyebrow: "LET'S CREATE WHAT'S NEXT.",
    heading: "The next story<br><em>starts here.</em>",
    body:
      "<p>For production enquiries, creative collaborations and business partnerships, connect with the LEVELING MEDIA team.</p>",
    note: "",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 14,
  },
  {
    key: "contact.body",
    kicker: "",
    eyebrow: "START A CONVERSATION",
    heading: "Tell us about<br><em>your story.</em>",
    body: "Share a little about your project, your role and what you would like to build with LEVELING MEDIA. Every enquiry is reviewed by the studio.",
    note: "Business & partnerships. Production companies, financiers, distributors and creative partners.\nPress & media. Interview requests, festival/market enquiries and official announcements.\nResponse. We read every message and respond when there is a clear fit.",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 14,
  },
  {
    key: "partnerships.form",
    kicker: "",
    eyebrow: "PARTNER WITH THE STUDIO",
    heading: "Build the next<br><em>story with us.</em>",
    body: "Tell us about your company, your role in the industry and the kind of partnership you have in mind. This form is routed to the studio's production partnerships team.",
    note: "",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 21,
  },
  {
    key: "news.list",
    kicker: "THE STUDIO JOURNAL",
    eyebrow: "ALL ANNOUNCEMENTS",
    heading: "News from<br><em>the studio.</em>",
    body: "Production updates, casting announcements, partnerships and stories from behind the scenes, published by LEVELING MEDIA.",
    note: "FEATURED ANNOUNCEMENT",
    extra: "Official studio announcements will appear here as the slate moves forward.",
    ctaLabel: "Read announcement",
    ctaHref: "",
    order: 15,
  },
  {
    key: "videos.list",
    kicker: "OFFICIAL VIDEO",
    eyebrow: "FROM THE STUDIO",
    heading: "Official video<br><em>is on its way.</em>",
    body: "Official trailers, film teasers, production announcements and exclusive behind-the-scenes content from LEVELING MEDIA will appear here.",
    note: "TRAILERS · TEASERS · BEHIND THE SCENES\nPATIENCE IS PART OF THE CRAFT.",
    extra: "IN PREPARATION",
    ctaLabel: "Read studio news",
    ctaHref: "/news",
    order: 16,
  },

  /* ------------------------------- HOME NEWS ----------------------------- */
  {
    key: "home.news",
    kicker: "05 / STUDIO NEWS",
    eyebrow: "LATEST FROM THE STUDIO",
    heading: "News from<br><em>the studio.</em>",
    body:
      "Announcements, production updates and stories from behind the scenes as the slate moves forward.",
    note: "",
    extra: "",
    ctaLabel: "Read all news",
    ctaHref: "/news",
    order: 15,
  },

  /* ----------------------------- STUDIO VISION --------------------------- */
  {
    key: "studio.vision",
    kicker: "02 / VISION & CREATIVE DIRECTION",
    eyebrow: "OUR VISION",
    heading: "Independent in spirit.<br><em>International in vision.</em>",
    body:
      '<p class="lead">We are building a studio for stories that can travel \u2014 distinctive voices, cinematic worlds and characters that stay with an audience.</p>' +
      "<p>Our creative direction is character-first and genre-fluent. We develop material with a strong point of view, then surround it with the craft, collaborators and production discipline it needs to reach the screen.</p>" +
      "<p>We want LEVELING MEDIA to be a home for ambitious filmmakers and a trusted partner for the international industry.</p>",
    note: "",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 16,
  },

  /* -------------------------------- NEWS --------------------------------- */
  {
    key: "news.hero",
    kicker: "",
    eyebrow: "STUDIO ANNOUNCEMENTS",
    heading: "News from<br><em>the studio.</em>",
    body:
      "<p class=\"hero-copy\">Official announcements, production updates, casting news and stories from the making of the LEVELING MEDIA slate.</p>",
    note: "ANNOUNCEMENTS \u00b7 PRODUCTION \u00b7 PARTNERSHIPS",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 17,
  },

  /* ------------------------------- VIDEOS -------------------------------- */
  {
    key: "videos.hero",
    kicker: "",
    eyebrow: "TRAILERS & VIDEOS",
    heading: "The studio,<br><em>in motion.</em>",
    body:
      "<p class=\"hero-copy\">Official trailers, teasers, production announcements and behind-the-scenes films will appear here as they are released by the studio.</p>",
    note: "TRAILERS \u00b7 TEASERS \u00b7 BEHIND THE SCENES",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 18,
  },

  /* ----------------------------- PARTNERSHIPS ---------------------------- */
  {
    key: "partnerships.hero",
    kicker: "",
    eyebrow: "PARTNERSHIPS",
    heading: "Great stories<br><em>travel together.</em>",
    body:
      "<p class=\"hero-copy\">LEVELING MEDIA works with production companies, filmmakers, studios, distributors and creative partners who share a belief in ambitious, internationally minded storytelling.</p>",
    note: "BUILD WITH THE STUDIO",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 19,
  },
  {
    key: "partnerships.body",
    kicker: "COLLABORATION",
    eyebrow: "WHO WE WORK WITH",
    heading: "A shared<br><em>ambition.</em>",
    body:
      '<p class="lead">The right partnership begins with the story and the people who can carry it.</p>' +
      "<p>We welcome conversations with international production companies, independent filmmakers, studios, distributors, financiers, creative representatives and talent who want to build something lasting.</p>" +
      "<p>Partnerships can span development, production, financing, distribution, marketing or creative collaboration. Tell us where you sit in the industry and what you would like to build with LEVELING MEDIA.</p>",
    note: "",
    extra: "",
    ctaLabel: "",
    ctaHref: "",
    order: 20,
  },
];

const NAV_DEFAULTS = [
  { label: "The Studio", href: "/studio", isCta: false, order: 1 },
  { label: "Productions", href: "/productions", isCta: false, order: 2 },
  { label: "News", href: "/news", isCta: false, order: 3 },
  { label: "Videos", href: "/videos", isCta: false, order: 4 },
  { label: "Approach", href: "/approach", isCta: false, order: 5 },
  { label: "Leadership", href: "/leadership", isCta: false, order: 6 },
  { label: "Partnerships", href: "/partnerships", isCta: false, order: 7 },
  { label: "Get in touch", href: "/contact", isCta: true, order: 8 },
];

const PROJECT_DEFAULTS = [
  {
    slug: "trance",
    code: "LM / 001",
    title: "TRANCE",
    type: "ACTION \u00b7 COMEDY \u00b7 DRAMA",
    detail: "Production scheduled to begin November 2027.",
    status: "UPCOMING PRODUCTION",
    tagline: "When the music stops, the truth begins.",
    logline: "",
    synopsis: "",
    releaseWindow: "To Be Announced",
    director: "To Be Announced",
    writer: "To Be Announced",
    producers: "To Be Announced",
    gallery: "",
    heroImageUrl: "",
    artLetter: "T",
    theme: "trance",
    accent: "#c9a24a",
    featured: true,
    published: true,
    order: 1,
  },
  {
    slug: "dome",
    code: "LM / 002",
    title: "DOME",
    type: "HORROR \u00b7 FANTASY",
    detail: "An upcoming LEVELING MEDIA production.",
    status: "UPCOMING PRODUCTION",
    tagline: "Under the dome, nothing stays buried.",
    logline: "",
    synopsis: "",
    releaseWindow: "To Be Announced",
    director: "To Be Announced",
    writer: "To Be Announced",
    producers: "To Be Announced",
    gallery: "",
    heroImageUrl: "",
    artLetter: "D",
    theme: "dome",
    accent: "#7f9db3",
    featured: true,
    published: true,
    order: 2,
  },
  {
    slug: "fallax",
    code: "LM / 003",
    title: "FALLAX",
    type: "HORROR \u00b7 DRAMA",
    detail: "An upcoming LEVELING MEDIA production.",
    status: "UPCOMING PRODUCTION",
    tagline: "Some doors are built to be opened.",
    logline: "",
    synopsis: "",
    releaseWindow: "To Be Announced",
    director: "To Be Announced",
    writer: "To Be Announced",
    producers: "To Be Announced",
    gallery: "",
    heroImageUrl: "",
    artLetter: "F",
    theme: "fallax",
    accent: "#a06a5a",
    featured: true,
    published: true,
    order: 3,
  },
];

const PRINCIPLE_DEFAULTS = [
  {
    number: "01",
    title: "Respect the script",
    body: "We begin by understanding the story, its world and the creative vision at its heart.",
    order: 1,
  },
  {
    number: "02",
    title: "Bring the vision to life",
    body: "We bring together creative thinking, production discipline and cinematic craft.",
    order: 2,
  },
  {
    number: "03",
    title: "Build through collaboration",
    body: "We welcome partnerships with filmmakers, talent, production companies and studios across the international industry.",
    order: 3,
  },
];

const FOUNDER_DEFAULTS = [
  {
    indexLabel: "CO-FOUNDER / 01",
    slug: "odion-jeffrey",
    name: "Odion Jeffrey",
    role: "CO-FOUNDER",
    monogram: "OJ",
    bio: "Odion Jeffrey is a co-founder of LEVELING MEDIA, where he leads the studio\u2019s creative and production direction. He works closely with writers and directors to shape material from its earliest idea into a production-ready vision.\n\nHis approach is built on protecting the story\u2019s voice while surrounding it with the craft, collaborators and production discipline it needs to reach the screen.\n\nHe is driven by character-first, cinematic storytelling that can travel far beyond its origins.",
    imageUrl: "",
    order: 1,
  },
  {
    indexLabel: "CO-FOUNDER / 02",
    slug: "sandra-quansah",
    name: "Sandra Quansah",
    role: "CO-FOUNDER",
    monogram: "SQ",
    bio: "Sandra Quansah is a co-founder of LEVELING MEDIA, leading the studio\u2019s partnerships, strategy and story development. She champions distinctive voices and builds the relationships that move projects forward.\n\nShe works with filmmakers and international partners to find the right home for each story, balancing creative ambition with a clear, practical path to production.\n\nHer focus is on a slate that is internationally minded, independently driven and grounded in stories that matter.",
    imageUrl: "",
    order: 2,
  },
];

const ARTICLE_DEFAULTS = [
  {
    slug: "leveling-media-announces-founding-slate",
    title: "LEVELING MEDIA announces its founding slate",
    excerpt:
      "The studio introduces its first three productions: TRANCE, DOME and FALLAX.",
    body:
      "LEVELING MEDIA has announced its founding production slate: TRANCE, DOME and FALLAX.\n\nTRANCE is an action, comedy and drama set to begin production in November 2027. DOME is a horror-fantasy, and FALLAX is a horror-drama. Further details, including confirmed cast and crew, will be announced by the studio in due course.\n\nThe slate reflects the studio\u2019s commitment to character-first, cinematic storytelling across genre and scale. Official artwork, trailers and production updates will be published here as they are released.",
    category: "STUDIO NEWS",
    coverImageUrl: "",
    projectId: null,
    featured: true,
    published: true,
  },
];

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@levelingmedia.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, name: "Studio Admin", passwordHash, role: "ADMIN" },
  });
  console.log(`\u2713 Admin user ready: ${email}`);

  const existingSettings = await prisma.siteSettings.findUnique({
    where: { id: "singleton" },
  });
  if (!existingSettings) {
    await prisma.siteSettings.create({
      data: {
        id: "singleton",
        siteName: "LEVELING",
        siteNameAccent: "MEDIA",
        tagline: "WE BRING STORIES TO LIFE.",
        metaTitle: "LEVELING MEDIA \u2014 We Bring Stories to Life",
        metaDescription:
          "LEVELING MEDIA is an independent film and television studio bringing scripts to life through distinctive cinematic storytelling.",
        themeColor: "#070707",
        logoUrl: "/assets/leveling-media-master-logo-transparent.png",
        logoAlt: "LEVELING MEDIA official gold film emblem",
        introTagline: "WE BRING EVERY SCRIPT TO LIFE.",
        introVideoUrl: "/assets/Intro.mp4",
        introAutoDismissMs: 13000,
        footerTagline: "INDEPENDENT IN SPIRIT. INTERNATIONAL IN VISION.",
        footerRights: "\u00a9 {year} LEVELING MEDIA. ALL RIGHTS RESERVED.",
        backToTopLabel: "BACK TO TOP \u2191",
      },
    });
    console.log("\u2713 Site settings created");
  }

  for (const section of SECTION_DEFAULTS) {
    const existing = await prisma.section.findUnique({
      where: { key: section.key },
    });
    if (!existing) {
      await prisma.section.create({ data: section });
    }
  }
  console.log("\u2713 Content sections ready");

  const existingNav = await prisma.navLink.findMany();
  const existingHrefs = new Set(existingNav.map((link) => link.href));
  for (const link of NAV_DEFAULTS) {
    if (!existingHrefs.has(link.href)) await prisma.navLink.create({ data: link });
  }
  const navOrder = new Map(NAV_DEFAULTS.map((link) => [link.href, link.order]));
  for (const link of existingNav) {
    const desiredOrder = navOrder.get(link.href);
    if (desiredOrder !== undefined && link.order !== desiredOrder) {
      await prisma.navLink.update({
        where: { id: link.id },
        data: { order: desiredOrder },
      });
    }
  }
  console.log("\u2713 Navigation ready");

  if ((await prisma.project.count()) === 0) {
    for (const project of PROJECT_DEFAULTS)
      await prisma.project.create({ data: project });
    console.log("\u2713 Productions created");
  }

  if ((await prisma.principle.count()) === 0) {
    for (const principle of PRINCIPLE_DEFAULTS)
      await prisma.principle.create({ data: principle });
    console.log("\u2713 Principles created");
  }

  if ((await prisma.founder.count()) === 0) {
    for (const founder of FOUNDER_DEFAULTS)
      await prisma.founder.create({ data: founder });
    console.log("\u2713 Founders created");
  }

  if ((await prisma.article.count()) === 0) {
    for (const article of ARTICLE_DEFAULTS)
      await prisma.article.create({ data: article });
    console.log("\u2713 News created");
  }

  console.log("\nSeed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });



