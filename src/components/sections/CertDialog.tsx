import type { KeyboardEvent } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { certifications, certSrcSet, type Certification } from "@/data/certifications";
import { counterLabel } from "@/lib/cert-depth";

/** "View certificate" (the original image, new tab) and any link already on the site. */
export function CertLinks({ c }: { c: Certification }) {
  return (
    <span className="cert-links">
      {c.image && (
        <a href={c.image.src} target="_blank" rel="noopener noreferrer" className="link-draw cert-link">
          View certificate
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">
            {": "}
            <span lang={c.lang}>{c.title}</span> (image, opens in a new tab)
          </span>
        </a>
      )}
      {c.link && (
        <a href={c.link.href} target="_blank" rel="noopener noreferrer" className="link-draw cert-link">
          {c.link.label}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </span>
  );
}

type Props = {
  /** Shown certificate, or null when closed */
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
  /** Puts focus back on the card that opened the dialog */
  returnFocus: () => void;
};

/**
 * Certificate detail: a modal dialog (Radix: focus moves in, stays trapped, Escape closes).
 * Left/right arrows and the two buttons move between certificates; on close, focus returns to
 * the card that opened it.
 */
export function CertDialog({ index, onIndex, onClose, returnFocus }: Props) {
  const n = certifications.length;
  const c = index === null ? null : certifications[index];
  const go = (step: number) => index !== null && onIndex((index + step + n) % n);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else return;
    e.preventDefault();
  };

  return (
    <DialogPrimitive.Root open={c !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="cert-dialog__overlay" />
        {c && (
          <DialogPrimitive.Content
            className="cert-dialog"
            onKeyDown={onKey}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              returnFocus();
            }}
          >
            <div className="cert-dialog__media">
              {c.image ? (
                <picture>
                  <source type="image/webp" srcSet={certSrcSet(c.image)} sizes="(min-width: 1024px) 58vw, 92vw" />
                  <img src={c.image.src} width={c.image.width} height={c.image.height} alt={c.image.alt} decoding="async" />
                </picture>
              ) : (
                <p className="cert-dialog__noimage">Certificate image not available</p>
              )}
            </div>
            <div className="cert-dialog__body">
              <p className="cert-dialog__count" aria-hidden="true">
                {counterLabel(index!, n)}
              </p>
              <DialogPrimitive.Title lang={c.lang} className="cert-dialog__title">
                {c.title}
              </DialogPrimitive.Title>
              <p className="cert-card__issuer">{c.issuer}</p>
              {c.date && (
                <time className="cert-card__date" dateTime={c.dateTime}>
                  {c.date}
                </time>
              )}
              <DialogPrimitive.Description className="cert-card__desc">{c.description}</DialogPrimitive.Description>
              <CertLinks c={c} />
              <div className="cert-dialog__nav">
                <button type="button" className="cert-dialog__btn" onClick={() => go(-1)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>
                <button type="button" className="cert-dialog__btn" onClick={() => go(1)}>
                  Next
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {/* Announces the certificate after Previous / Next or an arrow key */}
              <p className="sr-only" aria-live="polite">
                {`Certificate ${index! + 1} of ${n}: ${c.title}`}
              </p>
            </div>
            <DialogPrimitive.Close className="cert-dialog__close" aria-label="Close">
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        )}
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
