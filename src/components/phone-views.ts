import { Briefcase, Layers, Mail, UserRound } from "lucide-react";

/** The hero phone's views, in tab order. */
export const VIEWS = [
  { id: "overview", label: "Overview", Icon: UserRound },
  { id: "stack", label: "Stack", Icon: Layers },
  { id: "work", label: "Work", Icon: Briefcase },
  { id: "contact", label: "Contact", Icon: Mail },
] as const;
export type ViewId = (typeof VIEWS)[number]["id"];

/** View change: the new view slides in `SLIDE` px from the side it comes from while the old one leaves. */
export const VIEW_CHANGE = { duration: 0.35, out: 0.22, slide: 14 } as const;
/** A touch swipe changes view past this many px, when it is clearly more sideways than up or down. */
export const SWIPE = { min: 48, ratio: 1.5 } as const;
/** Mouse drag on the views: it starts past `start` px; momentum after release decays by `friction` per 16 ms. */
export const DRAG = { start: 5, friction: 0.95 } as const;
