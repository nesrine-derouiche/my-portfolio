import { forwardRef } from "react";
import nesrineProfile from "/assets/nesrine-profile.png";

// Source: CV skills (AUDIT.md §9)
const stack = ["Angular", "Next.js", "Flutter", "Node.js"];

/**
 * CSS-3D phone. Structure (outer -> inner):
 *   [data-phone-tilt]  perspective wrapper, rotated by GSAP (mouse / scroll)
 *     [data-phone-body] preserve-3d; stacked slabs give the device thickness
 *       screen + floating chips at different translateZ for depth parallax
 * The screen shows Nesrine's real profile content, laid out like an app screen.
 */
export const PhoneObject = forwardRef<HTMLDivElement>(function PhoneObject(_, ref) {
  return (
    <div ref={ref} data-hero-phone className="[perspective:1400px]" aria-hidden="true">
      <div data-phone-tilt className="[transform-style:preserve-3d] will-change-transform">
        <div
          data-phone-body
          className="relative mx-auto w-[min(62vw,260px)] md:w-[280px] lg:w-[min(24vw,340px)] aspect-[9/19] [transform-style:preserve-3d]"
        >
          {/* thickness slabs */}
          {[-5, -10, -15, -20].map((z) => (
            <div
              key={z}
              className="absolute inset-0 rounded-[2.6rem] bg-[hsl(0_10%_12%)]"
              style={{ transform: `translateZ(${z}px)` }}
            />
          ))}
          {/* front face */}
          <div className="absolute inset-0 rounded-[2.6rem] bg-[hsl(0_10%_9%)] p-[10px]">
            <div className="relative h-full w-full overflow-hidden rounded-[2.1rem] bg-background text-foreground">
              <div className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-[hsl(0_10%_9%)]" />
              <div className="flex h-full flex-col items-center px-5 pt-16 text-center">
                <img
                  src={nesrineProfile}
                  alt=""
                  width={600}
                  height={600}
                  className="h-24 w-24 rounded-full object-cover lg:h-28 lg:w-28"
                />
                <p className="mt-5 font-display text-2xl leading-tight">Nesrine Derouiche</p>
                <p className="mt-2 text-xs text-foreground/80">AI &amp; Software Engineer</p>
                <ul className="mt-6 flex flex-wrap justify-center gap-2">
                  {stack.map((s) => (
                    <li key={s} className="rounded-full border border-primary px-3 py-1 text-xs font-medium text-primary-text">
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto mb-5 h-1 w-24 rounded-full bg-foreground/80" />
              </div>
            </div>
          </div>
          {/* floating layer, closer to the viewer */}
          {/* The tag itself is moved by the hero assembly; the inner layer takes the pointer parallax. */}
          <div data-phone-float className="absolute -left-10 top-1/4 hidden xl:block" style={{ transform: "translateZ(60px)" }}>
            <div data-float-inner className="rounded-full bg-background px-4 py-2 text-sm font-medium text-foreground">
              Full-Stack
            </div>
          </div>
          <div data-phone-float className="absolute -right-8 bottom-1/4 hidden xl:block" style={{ transform: "translateZ(80px)" }}>
            <div data-float-inner className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">
              AI Integration
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
