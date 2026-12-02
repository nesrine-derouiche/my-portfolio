import { forwardRef } from "react";
import nesrineProfile from "/assets/nesrine-profile.png";

// Source: CV skills (AUDIT.md §9)
const stack = ["Angular", "Next.js", "Flutter", "Node.js"];

/**
 * CSS-3D phone. Structure (outer -> inner):
 *   [data-hero-phone]  perspective wrapper and size container (width set by .hero-phone)
 *     [data-phone-tilt] rotated by GSAP (mouse / scroll)
 *       [data-phone-body] preserve-3d; stacked slabs give the device thickness
 *         screen + floating tags at different translateZ for depth parallax
 * Everything inside is sized in container units (cqw: 1% of the phone's width), so the screen
 * content, chips and tags scale with the phone and always fit on its screen.
 * The screen shows Nesrine's real profile content, laid out like an app screen.
 */
export const PhoneObject = forwardRef<HTMLDivElement>(function PhoneObject(_, ref) {
  return (
    <div ref={ref} data-hero-phone className="hero-phone [perspective:1400px]" aria-hidden="true">
      <div data-phone-tilt className="[transform-style:preserve-3d] will-change-transform">
        <div data-phone-body className="relative aspect-[9/19] w-full [transform-style:preserve-3d]">
          {/* thickness slabs */}
          {[-5, -10, -15, -20].map((z) => (
            <div
              key={z}
              className="absolute inset-0 rounded-[12cqw] bg-[hsl(0_10%_12%)]"
              style={{ transform: `translateZ(${z}px)` }}
            />
          ))}
          {/* front face */}
          <div className="absolute inset-0 rounded-[12cqw] bg-[hsl(0_10%_9%)] p-[3cqw]">
            <div className="relative h-full w-full overflow-hidden rounded-[10cqw] bg-background text-foreground">
              <div className="absolute left-1/2 top-[2.4cqw] h-[5.9cqw] w-[23.5cqw] -translate-x-1/2 rounded-full bg-[hsl(0_10%_9%)]" />
              <div className="flex h-full flex-col items-center px-[5.9cqw] pt-[18.8cqw] text-center">
                <img
                  src={nesrineProfile}
                  alt=""
                  width={600}
                  height={600}
                  className="aspect-square w-[33cqw] rounded-full object-cover"
                />
                <p className="mt-[5.9cqw] font-display text-[7cqw] leading-tight">Nesrine Derouiche</p>
                <p className="mt-[2.4cqw] text-[3.5cqw] text-foreground/80">AI &amp; Software Engineer</p>
                <ul className="mt-[7cqw] flex flex-wrap justify-center gap-[2.4cqw]">
                  {stack.map((s) => (
                    <li
                      key={s}
                      className="rounded-full border border-primary px-[3.5cqw] py-[1.2cqw] text-[3.5cqw] font-medium text-primary-text"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mb-[5.9cqw] mt-auto h-[1.2cqw] w-[28cqw] rounded-full bg-foreground/80" />
              </div>
            </div>
          </div>
          {/* Floating tags, closer to the viewer. They overhang the phone's edge by the same share of its
              width at every size, so they stay on the phone and inside the coral panel. The tag itself is
              moved by the hero assembly; the inner layer takes the pointer parallax. */}
          <div
            data-phone-float
            className="absolute -left-[11.8cqw] top-1/4 hidden xl:block"
            style={{ transform: "translateZ(60px)" }}
          >
            <div data-float-inner className="rounded-full bg-background px-[4.7cqw] py-[2.4cqw] text-[4.1cqw] font-medium text-foreground">
              Full-Stack
            </div>
          </div>
          <div
            data-phone-float
            className="absolute -right-[9.4cqw] bottom-1/4 hidden xl:block"
            style={{ transform: "translateZ(80px)" }}
          >
            <div data-float-inner className="rounded-full bg-foreground px-[4.7cqw] py-[2.4cqw] text-[4.1cqw] font-medium text-background">
              AI Integration
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
