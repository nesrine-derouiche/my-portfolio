/**
 * Search and social metadata: the one source for the page head, JSON-LD and sitemap.
 * vite-seo-plugin.ts writes it into the built HTML, because link-preview crawlers don't run JavaScript.
 * Every fact comes from profile.ts and the page. No X handle: none is confirmed (HANDOFF.md).
 */
import { GITHUB, LINKEDIN, skillGroups } from "./profile";

export type HeadTag = { tag: "title" | "meta" | "link" | "script"; attrs?: Record<string, string>; children?: string };

export const SITE_URL = "https://nesrine-derouiche.pages.dev/";
const NAME = "Nesrine Derouiche";
const JOB_TITLE = "AI & Software Engineer";

/** Public, indexable paths. The site is one page; its sections are not routes. */
export const ROUTES = ["/"] as const;

export const TITLE = `${NAME} · ${JOB_TITLE}, Web and Mobile`;
export const DESCRIPTION = `I'm ${NAME}, an ${JOB_TITLE} finishing my degree at ESPRIT. I've built software for a national utility, an insurer and a boxing coach.`;

/** Made from scripts/og-image.html. Rename the file when it changes: networks cache images by URL. */
export const OG_IMAGE = {
  path: "/assets/nesrine-derouiche-og.jpg",
  type: "image/jpeg",
  width: 1200,
  height: 630,
  alt: `${NAME}, ${JOB_TITLE}: "I build from database to screen." Portrait on a phone screen, beside colour bands labelled Data, APIs, Web and Mobile.`,
};

export const absolute = (path: string) => new URL(path, SITE_URL).href;

const PERSON_ID = `${SITE_URL}#person`;
const WEBSITE_ID = `${SITE_URL}#website`;

export const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: NAME,
      inLanguage: "en",
      publisher: { "@id": PERSON_ID },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}#profilepage`,
      url: SITE_URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      primaryImageOfPage: { "@type": "ImageObject", url: absolute(OG_IMAGE.path), width: OG_IMAGE.width, height: OG_IMAGE.height },
      mainEntity: { "@id": PERSON_ID },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: NAME,
      givenName: "Nesrine",
      familyName: "Derouiche",
      jobTitle: JOB_TITLE,
      description: DESCRIPTION,
      url: SITE_URL,
      image: absolute("/assets/nesrine-pro.jpeg"),
      sameAs: [LINKEDIN, GITHUB],
      affiliation: { "@type": "CollegeOrUniversity", name: "ESPRIT School of Engineering", url: "https://www.esprit.tn" },
      knowsAbout: skillGroups.flatMap((g) => g.skills),
    },
  ],
};

const name = (key: string, content: string): HeadTag => ({ tag: "meta", attrs: { name: key, content } });
const property = (key: string, content: string): HeadTag => ({ tag: "meta", attrs: { property: key, content } });

export const headTags: HeadTag[] = [
  { tag: "title", children: TITLE },
  name("description", DESCRIPTION),
  name("author", NAME),
  name("robots", "index, follow, max-image-preview:large"),
  name("google-site-verification", "jpIRegqpcy9eTlBvlmSer46U-_NJmCkSpdP_GIMPx3I"), // Search Console ownership; keep
  { tag: "link", attrs: { rel: "canonical", href: SITE_URL } },

  property("og:type", "website"),
  property("og:url", SITE_URL),
  property("og:site_name", NAME),
  property("og:locale", "en_US"),
  property("og:title", TITLE),
  property("og:description", DESCRIPTION),
  property("og:image", absolute(OG_IMAGE.path)),
  property("og:image:secure_url", absolute(OG_IMAGE.path)),
  property("og:image:type", OG_IMAGE.type),
  property("og:image:width", String(OG_IMAGE.width)),
  property("og:image:height", String(OG_IMAGE.height)),
  property("og:image:alt", OG_IMAGE.alt),

  name("twitter:card", "summary_large_image"),
  name("twitter:title", TITLE),
  name("twitter:description", DESCRIPTION),
  name("twitter:image", absolute(OG_IMAGE.path)),
  name("twitter:image:alt", OG_IMAGE.alt),

  // "<" escaped so no value can close the script element
  { tag: "script", attrs: { type: "application/ld+json" }, children: JSON.stringify(jsonLd).replace(/</g, "\\u003c") },
];

/** 404.html: the same app shell, kept out of search and with no canonical or preview of the home page. */
export const notFoundTags: HeadTag[] = [{ tag: "title", children: `Page not found · ${NAME}` }, name("robots", "noindex")];

export const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map((path) => `  <url><loc>${absolute(path)}</loc></url>`).join("\n")}
</urlset>
`;

export const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${absolute("/sitemap.xml")}
`;
