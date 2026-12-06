# Skills — audit of the layered stack reference

One page, written before any code. It describes what the reference recording does, in our own
words, and what Nesrine's version keeps, adapts or drops. Nothing here is copied from the template:
no text, colour names, shapes or code.

## What the reference does

- **Pinned section.** The section holds the viewport while the reader scrolls; scroll distance is
  converted into progress through the stack. The pin releases after the last panel lands.
- **Sideways entry.** Every panel after the first starts parked as a thin vertical strip ("spine") on
  the right edge. As progress advances, the next panel slides left with `translateX` until it sits
  just right of the spines already collapsed on the left. The move is close to linear with the
  scroll, with a little smoothing; it reverses exactly when the reader scrolls back.
- **Stacking rule.** Earlier panels are not dimmed, scaled or removed: the incoming panel simply
  covers their content, leaving each one visible as a spine on the left. Upcoming panels wait as
  spines on the right. Every panel's title runs vertically along its spine, so the whole set stays
  readable at a glance.
- **Content placement.** Inside the open panel, body copy sits low and to the left; a large shape
  grows or turns as the panel arrives. The section heading sits above the stack, left-aligned.
- **Start and end.** Start: heading visible, first panel open, the other four as spines on the
  right. End: all five open in turn, the last one fully revealed, then normal scrolling resumes.

## What Nesrine's version keeps

- Pin, sideways scrubbed entry, spines on both sides, vertical spine titles, heading above.
- Scrub is reversible and transform-only (`translateX`), with ~0.7s smoothing.

## What changes

- **Content.** Each panel is one CV skill group with its real chips from `skillGroups`, in CV order.
  No paragraph copy, no proficiency levels, nothing added or renamed.
- **Visuals.** No decorative shapes. Each panel is a flat surface in a colour built from the site's
  own coral/blush/ink tokens; type is Fraunces (titles) and Inter (chips). No gradients, no shadows.
- **Motion inside a panel.** The horizontal h3 rises ≤24px and fades in; chips follow with a
  40–60ms stagger and ≤12px rise. Hover (fine pointer only): chip lifts 2px, border takes the
  panel's contrasting colour.
- **Progress.** A small "0X / 05" counter (aria-hidden) replaces any template indicator.
- **Semantics.** "Skills" stays the h2; each panel is a labelled region with an h3 and a plain `ul`.
  Spine labels are decorative (aria-hidden) so titles are announced once.

## Where it does not run

- **Below 1024px or touch:** no pin. Panels become stacked cards, each with one short reveal.
- **Reduced motion or no JS:** a plain stack of the five groups, fully visible, no transforms.
  The stacked markup is the default; the scrubbed layout is switched on by script only on desktop
  with motion allowed.
