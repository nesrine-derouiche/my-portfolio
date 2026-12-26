import { existsSync, readFileSync } from "node:fs";
import { DESCRIPTION, OG_IMAGE, ROUTES, SITE_URL, TITLE, headTags, jsonLd, robotsTxt, sitemap } from "./seo";

const content = (key: string) => headTags.find((t) => t.attrs?.property === key || t.attrs?.name === key)?.attrs?.content;

/** Width and height from the JPEG's start-of-frame marker */
const jpegSize = (file: string) => {
  const b = readFileSync(file);
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
  }
};

describe("search and social metadata", () => {
  it("fits search results without being cut", () => {
    expect(TITLE.length).toBeLessThanOrEqual(60);
    expect(DESCRIPTION.length).toBeLessThanOrEqual(160);
  });

  it("gives Open Graph and X the same title, description and image", () => {
    for (const p of ["og", "twitter"]) {
      expect(content(`${p}:title`)).toBe(TITLE);
      expect(content(`${p}:description`)).toBe(DESCRIPTION);
      expect(content(`${p}:image`)).toBe(`${SITE_URL}${OG_IMAGE.path.slice(1)}`);
      expect(content(`${p}:image:alt`)).toBe(OG_IMAGE.alt);
    }
    expect(content("twitter:card")).toBe("summary_large_image");
  });

  it("declares the card's real size, under WhatsApp's practical limit of 300 KB", () => {
    const file = `public${OG_IMAGE.path}`;
    expect(jpegSize(file)).toEqual({ width: OG_IMAGE.width, height: OG_IMAGE.height });
    expect(readFileSync(file).length).toBeLessThan(300_000);
  });

  it("links the JSON-LD nodes and only uses images that exist", () => {
    const ids = jsonLd["@graph"].map((n) => n["@id"]);
    for (const [, id] of JSON.stringify(jsonLd).matchAll(/\{"@id":"([^"]+)"\}/g)) expect(ids).toContain(id);
    for (const [, path] of JSON.stringify(jsonLd).matchAll(/pages\.dev(\/assets\/[^"]+)/g)) expect(existsSync(`public${path}`)).toBe(true);
  });

  it("lists exactly the app's routes in the sitemap", () => {
    const app = [...readFileSync("src/App.tsx", "utf8").matchAll(/<Route path="([^"]+)"/g)].map((m) => m[1]).filter((p) => p !== "*");
    expect([...ROUTES]).toEqual(app);
    expect(sitemap.match(/<loc>/g)).toHaveLength(app.length);
    expect(robotsTxt).toContain(`Sitemap: ${SITE_URL}sitemap.xml`);
  });
});
