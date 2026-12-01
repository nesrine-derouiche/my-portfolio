import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useGsap } from "@/hooks/useGsap";
import { revealLines } from "@/lib/motion";

interface SectionHeadingProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

/** Shared section title: large display serif, left-aligned, masked line reveal on enter. */
export function SectionHeading({ children, className, id }: SectionHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGsap(({ motion }) => {
    if (motion && ref.current) revealLines(ref.current);
  }, ref);

  return (
    <h2 ref={ref} id={id} className={cn("text-display-lg font-display mb-12 md:mb-16", className)}>
      {children}
    </h2>
  );
}
