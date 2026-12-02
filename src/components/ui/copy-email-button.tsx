import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CopyEmailButtonProps {
  email: string;
  label?: ReactNode;
  className?: string;
  statusClassName?: string;
}

/**
 * Copies `email` to the clipboard and confirms with "Email copied" in a polite live region.
 * If the Clipboard API is missing or rejects, it opens a mailto: link instead and never
 * claims the copy worked. Pair it with a visible mailto: link for no-JS readers.
 */
export function CopyEmailButton({ email, label = "Copy email address", className, statusClassName }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(email);
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <span className="inline-flex flex-col items-start gap-3">
      <button type="button" onClick={copy} className={cn("press-scale", className)}>
        {label}
      </button>
      {/* Always rendered so screen readers pick up the change; text only while copied */}
      <span role="status" aria-live="polite" data-show={copied} className={cn("copy-status", statusClassName)}>
        {copied ? "Email copied" : ""}
      </span>
    </span>
  );
}
