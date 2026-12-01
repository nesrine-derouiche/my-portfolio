import { cn } from "@/lib/utils";
import { TextReveal } from "@/components/ui/text-reveal";

interface SectionHeadingProps {
  children: string;
  className?: string;
  id?: string;
}

/** Shared section title: large display serif, left-aligned, lines rise from a mask on enter (TextReveal). */
export function SectionHeading({ children, className, id }: SectionHeadingProps) {
  return (
    <TextReveal
      as="h2"
      id={id}
      text={children}
      by="lines"
      className={cn("text-display-lg font-display mb-12 md:mb-16", className)}
    />
  );
}
