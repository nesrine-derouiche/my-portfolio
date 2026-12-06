import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { srcSet, type WorkItem } from "@/data/projects";
import { MEDIA } from "@/lib/gsap";
import { Follower, PREVIEW, fitBox, placeCard, type Bounds } from "@/lib/work-preview";
import { useNearViewport } from "@/components/ProjectImage";

/** True while `query` matches; follows changes. */
export function useMatch(query: string) {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setMatch(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, [query]);
  return match;
}

/** The floating preview runs only with a fine pointer at desktop width and motion allowed. */
export function usePreviewEnabled() {
  const desktop = useMatch(MEDIA.desktop);
  const motion = useMatch(MEDIA.motion);
  return desktop && motion;
}

/** Visible band for the card: below the header (while shown), above the footer, inside margins. */
function bounds(): Bounds {
  const m = PREVIEW.margin;
  const header = document.querySelector("header")?.getBoundingClientRect();
  const footer = document.querySelector("footer")?.getBoundingClientRect();
  return {
    left: m,
    right: window.innerWidth - m,
    top: header && header.bottom > 0 ? header.bottom + m : m,
    bottom: footer && footer.top < window.innerHeight ? footer.top - m : window.innerHeight - m,
  };
}

/**
 * Hover-following preview for the More work index. Returns the props for the list and the card
 * (portalled to <body>, so no transformed ancestor can offset `position: fixed`). The card is
 * aria-hidden: the row link carries the name and focus.
 */
export function useWorkPreview(items: WorkItem[], list: RefObject<HTMLElement>, enabled: boolean) {
  const card = useRef<HTMLDivElement>(null);
  const follower = useRef<Follower | null>(null);
  const near = useNearViewport(list);
  const state = useRef({ active: -1, visible: false, px: 0, py: 0, keyboard: false, hideTimer: 0 });
  const sizes = useMemo(() => items.map((w) => (w.preview ? fitBox(w.preview.width, w.preview.height) : null)), [items]);

  const layer = (i: number) => card.current?.querySelector<HTMLElement>(`[data-layer="${i}"]`) ?? null;

  /** Card top-left for the active image, as the anchor box is centred on it. */
  const target = useCallback(() => {
    const s = state.current;
    const size = sizes[s.active];
    if (!size) return null;
    const p = placeCard(s.px, s.py, size, bounds());
    return { x: p.x - (PREVIEW.box.w - size.w) / 2, y: p.y - (PREVIEW.box.h - size.h) / 2 };
  }, [sizes]);

  const hide = useCallback(() => {
    const s = state.current;
    window.clearTimeout(s.hideTimer);
    s.visible = false;
    card.current?.removeAttribute("data-visible");
  }, []);

  const show = useCallback(() => {
    const s = state.current;
    const t = target();
    const el = card.current;
    if (!t || !el || !follower.current) return;
    if (!s.visible)
      follower.current.jump(t.x, t.y); // first show: appear in place, then follow
    else follower.current.aim(t.x, t.y);
    s.visible = true;
    el.setAttribute("data-visible", "");
  }, [target]);

  const activate = useCallback(
    (i: number) => {
      const s = state.current;
      window.clearTimeout(s.hideTimer);
      if (i === s.active) {
        if (s.visible) {
          const t = target();
          if (t) follower.current?.aim(t.x, t.y);
        } else if (sizes[i]) show();
        return;
      }
      s.active = i;
      card.current
        ?.querySelectorAll<HTMLElement>("[data-layer]")
        .forEach((l) => l.toggleAttribute("data-active", l.dataset.layer === String(i)));
      const l = layer(i);
      if (!l) return hide(); // no image for this project: row only, no empty card
      const img = l.querySelector("img");
      if (!img) return hide(); // not loaded yet (index still far away)
      // Decode first, so the first hover never shows a half-painted image
      Promise.resolve(img.decode?.().catch(() => undefined)).then(() => state.current.active === i && show());
    },
    [hide, show, sizes, target],
  );

  const scheduleHide = useCallback(() => {
    const s = state.current;
    window.clearTimeout(s.hideTimer);
    s.hideTimer = window.setTimeout(() => {
      hide();
      s.active = -1;
    }, PREVIEW.hideDelay);
  }, [hide]);

  // Create / destroy the follow loop with the card
  useEffect(() => {
    if (!enabled || !card.current) return;
    follower.current = new Follower(card.current);
    const s = state.current;
    // Scrolling moves rows under a still pointer: re-pick the row (or hide) from the same point,
    // once per frame. The mouse position is tracked page-wide, so a row that scrolls under a
    // cursor that never moved over the list still opens its card, like native :hover does.
    // Smooth scrolling keeps moving the rows after the last scroll event, so keep checking every
    // frame until it has settled (SETTLE ms after the last event), not just once.
    const SETTLE = 700;
    let hasMouse = false;
    let frame = 0;
    let lastScroll = 0;
    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hasMouse = true;
      if (!s.keyboard) {
        s.px = e.clientX;
        s.py = e.clientY;
      }
    };
    const check = () => {
      frame = performance.now() - lastScroll < SETTLE ? requestAnimationFrame(check) : 0;
      if (s.keyboard) {
        const row = document.activeElement?.closest<HTMLElement>("[data-row]");
        if (row) {
          const r = row.getBoundingClientRect();
          s.px = r.left + r.width / 2;
          s.py = r.top + r.height / 2;
          activate(Number(row.dataset.row));
        }
        return;
      }
      if (!hasMouse) return;
      const row = document.elementFromPoint(s.px, s.py)?.closest<HTMLElement>("[data-row]");
      if (row && list.current?.contains(row)) activate(Number(row.dataset.row));
      else if (s.visible || s.active >= 0) {
        // Scrolled off the list: hide now. (The pointer-leave delay would restart every frame.)
        hide();
        s.active = -1;
      }
    };
    const onScroll = () => {
      lastScroll = performance.now();
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
      window.clearTimeout(s.hideTimer);
      follower.current?.stop();
      follower.current = null;
      s.active = -1;
      s.visible = false;
    };
  }, [enabled, activate, hide, list]);

  const warm = useCallback(() => {
    card.current?.querySelectorAll("img").forEach((img) => img.decode?.().catch(() => undefined));
  }, []);

  const listProps = enabled
    ? {
        onPointerEnter: (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          window.clearTimeout(state.current.hideTimer);
          warm();
        },
        onPointerMove: (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const s = state.current;
          s.keyboard = false;
          s.px = e.clientX;
          s.py = e.clientY;
          const row = (e.target as Element).closest<HTMLElement>("[data-row]");
          if (row) activate(Number(row.dataset.row));
        },
        onPointerLeave: (e: PointerEvent) => e.pointerType === "mouse" && scheduleHide(),
        onFocus: (e: FocusEvent) => {
          const row = (e.target as Element).closest<HTMLElement>("[data-row]");
          if (!row || !(e.target as Element).matches(":focus-visible")) return;
          const s = state.current;
          const r = row.getBoundingClientRect();
          s.keyboard = true;
          s.px = r.left + r.width / 2;
          s.py = r.top + r.height / 2;
          if (s.active === Number(row.dataset.row) && !s.visible) s.active = -1; // after Escape
          activate(Number(row.dataset.row));
        },
        onBlur: (e: FocusEvent) => {
          if (!list.current?.contains(e.relatedTarget as Node)) {
            hide();
            state.current.active = -1;
          }
        },
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === "Escape" && state.current.visible) hide();
        },
      }
    : {};

  const portal =
    enabled && typeof document !== "undefined"
      ? createPortal(
          <div ref={card} className="work-preview" aria-hidden="true" data-work-preview>
            <div className="work-preview__inner">
              {items.map((w, i) =>
                w.preview && sizes[i] ? (
                  <div
                    key={w.name}
                    className="work-preview__layer"
                    data-layer={i}
                    style={{ width: sizes[i]!.w, height: sizes[i]!.h }}
                  >
                    {near && (
                      <picture>
                        <source type="image/webp" srcSet={srcSet(w.preview)} sizes={`${sizes[i]!.w}px`} />
                        <img src={w.preview.src} width={w.preview.width} height={w.preview.height} alt="" decoding="async" />
                      </picture>
                    )}
                  </div>
                ) : null,
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  return { listProps, portal };
}
