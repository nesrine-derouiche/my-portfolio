import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import type { WorkItem } from "@/data/projects";
import { usePreviewEnabled, useWorkPreview } from "./WorkPreview";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "More work" as a numbered index. Each row: number, name (the row's link, stretched over the
 * whole row), a short type line, the site's description and credit, the stack and, where the
 * site gives one, the year. Hover and keyboard focus share one look: the name shifts and the
 * row's accent turns coral. Every row keeps its repository links as before.
 */
export function WorkIndex({ items }: { items: WorkItem[] }) {
  const list = useRef<HTMLOListElement>(null);
  const enabled = usePreviewEnabled();
  const { listProps, portal } = useWorkPreview(items, list, enabled);
  return (
    <>
      {/* data-trail="quiet": the pen trail shortens over the index, so the card leads */}
      <ol
        ref={list}
        data-reveal-group
        data-trail="quiet"
        data-preview={enabled ? "float" : "inline"}
        className="work-index mt-10"
        aria-label="More work"
        {...listProps}
      >
        {items.map((w, i) => (
          <li key={w.name} className="work-row" data-row={i}>
            <span className="work-row__no" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <div className="work-row__main">
              <h4 className="font-display text-3xl leading-tight md:text-4xl lg:text-5xl">
                <a href={w.links[0].href} target="_blank" rel="noopener noreferrer" className="work-row__link">
                  <span className="work-row__name">{w.name}</span>
                  <span className="sr-only"> (GitHub, opens in a new tab)</span>
                </a>
              </h4>
              <p className="work-row__type mt-2 text-sm font-semibold">{w.type}</p>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-foreground">{w.description}</p>
              <p className="mt-2 text-sm font-medium text-foreground/80">{w.credit}</p>
              <ul className="work-row__links flex flex-wrap gap-x-5 gap-y-1 pt-2" aria-label={`${w.name} on GitHub`}>
                {w.links.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-draw inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary-text"
                    >
                      {l.label}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only"> (GitHub, opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <ul className="work-row__stack" aria-label={`${w.name} technologies`}>
              {w.stack.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            {w.year && <p className="work-row__year text-sm font-medium tabular-nums text-foreground/80">{w.year}</p>}
          </li>
        ))}
      </ol>
      {portal}
    </>
  );
}
