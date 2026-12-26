import type { Plugin } from "vite";
import { headTags, notFoundTags, robotsTxt, sitemap, type HeadTag } from "./src/data/seo";

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const render = ({ tag, attrs = {}, children }: HeadTag) => {
  const open = `<${tag}${Object.entries(attrs).map(([k, v]) => ` ${k}="${escape(v)}"`).join("")}>`;
  if (children === undefined) return open;
  return `${open}${tag === "script" ? children : escape(children)}</${tag}>`;
};

const MARK = "<!-- seo -->";
const fill = (html: string, tags: HeadTag[]) => html.replace(MARK, () => tags.map(render).join("\n    "));

/** Puts src/data/seo.ts in the HTML itself, and emits 404.html, sitemap.xml and robots.txt beside it. */
export const seo = (): Plugin => {
  let notFoundHtml = "";
  return {
    name: "seo",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        if (!html.includes(MARK)) throw new Error(`index.html is missing ${MARK}`);
        notFoundHtml = fill(html, notFoundTags);
        return fill(html, headTags);
      },
    },
    generateBundle: {
      order: "post", // after Vite has built index.html
      handler() {
        const files = { "404.html": notFoundHtml, "sitemap.xml": sitemap, "robots.txt": robotsTxt };
        for (const [fileName, source] of Object.entries(files)) this.emitFile({ type: "asset", fileName, source });
      },
    },
  };
};
