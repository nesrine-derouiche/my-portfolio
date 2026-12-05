import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** How long the button shows its "Copied" label, ms. */
export const COPIED_MS = 2000;

interface CopyEmailButtonProps {
  email: string;
  /** Visible content before the copy (default: "Copy email address"). */
  idle?: ReactNode;
  /** Visible content after a successful copy (default: "Copied"). */
  done?: ReactNode;
  /** Accessible name before the copy. */
  name?: string;
  /** Accessible name while the button shows its copied label; it must contain the visible word "Copied". */
  doneName?: string;
  className?: string;
}

/**
 * Copies `email` to the clipboard and confirms on the button itself: its visible label switches
 * to "Copied" for about 2 s, then back. Both labels share one grid cell, so the button is always
 * as wide as the wider one and never changes size. The accessible name is `name`, then `doneName`
 * while "Copied" shows (so the visible word is always part of the name); a visually hidden polite
 * status says "Copied" once. If the Clipboard API is missing or rejects, it opens
 * a mailto: link instead and never claims the copy worked.
 */
export function CopyEmailButton({ email, idle = "Copy email address", done = "Copied", name = "Copy email address", doneName = "Email address copied", className }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(email);
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      setCopied(false);
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <span className="relative inline-flex">
      <button type="button" onClick={copy} aria-label={copied ? doneName : name} data-copied={copied || undefined} className={cn("press-scale", className)}>
        <span className="copy-label" aria-hidden="true">
          <span className="copy-label__idle">{idle}</span>
          <span className="copy-label__done">{done}</span>
        </span>
      </button>
      {/* Always rendered so screen readers pick up the change; text only while copied */}
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </span>
  );
}
