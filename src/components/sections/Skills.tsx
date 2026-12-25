import { useRef } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";
import { skillGroups, type SkillCluster } from "@/data/profile";

// Source: CV "Skills" in CV order, then the owner's AI & Machine Learning group (shared with the hero phone's Stack view).
// One colour layer per group. Default markup is a plain stack of cards (no JS, reduced motion,
// touch, < 1024px); the pinned sideways stack is layered on by script on desktop.
const SCRUB = 0.7; // s of smoothing between scroll and panel position (brief: 0.6–0.9)
const CHIP_STAGGER = 0.05; // 50ms (brief: 40–60ms)

export function Skills() {
  const root = useRef<HTMLElement>(null);

  useGsap(({ motion, desktop }) => {
    const el = root.current;
    if (!el || !motion) return; // reduced motion: the plain stack, everything visible
    // The pinned panels are one screen tall and clip: pin only if every title starts inside its panel.
    if (desktop) el.dataset.stack = "on";
    const fits = gsap.utils
      .toArray<HTMLElement>("[data-layer-title]", el)
      .every((title) => title.offsetTop >= 0);
    if (!desktop || !fits) {
      delete el.dataset.stack;
      // Touch, < 1024px or too short: no pin. Each card gets one short reveal as it enters.
      gsap.utils.toArray<HTMLElement>(".skill-layer", el).forEach((card) =>
        gsap.from(card, {
          y: 16,
          opacity: 0,
          duration: 0.5,
          ease: "power3.out",
          scrollTrigger: { trigger: card, start: "top 95%", once: true },
        }),
      );
      return;
    }
    const pin = el.querySelector<HTMLElement>("[data-skills-pin]")!;
    const stage = el.querySelector<HTMLElement>("[data-skills-stage]")!;
    const count = el.querySelector<HTMLElement>("[data-skills-count]")!;
    const layers = gsap.utils.toArray<HTMLElement>(".skill-layer", el);
    const n = layers.length;

    const spine = () => layers[0].querySelector<HTMLElement>(".skill-spine")!.offsetWidth;
    const parked = (i: number) => stage.clientWidth - (n - i) * spine();
    const open = (i: number) => i * spine();

    // Inside a panel: title rises <= 24px with a fade, chips follow 50ms apart, <= 12px.
    // Plays in real time when the panel lands; reverses when the reader scrolls back past it.
    const inner = layers.map((layer, i) => {
      const tl = gsap.timeline({ paused: i > 0 });
      tl.from(layer.querySelector("[data-layer-title]"), { y: 24, opacity: 0, duration: 0.5, ease: "power3.out" })
        .from(layer.querySelectorAll("[data-chip]"), { y: 12, opacity: 0, duration: 0.4, stagger: CHIP_STAGGER, ease: "power3.out" }, "-=0.3");
      if (i === 0) tl.progress(1);
      return tl;
    });

    layers.forEach((layer, i) => {
      layer.style.zIndex = String(i + 1);
      gsap.set(layer, { x: i === 0 ? 0 : () => parked(i) });
    });

    const tl = gsap.timeline({
      defaults: { ease: "none", duration: 1 },
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: () => `+=${(n - 1) * window.innerHeight * 0.75}`,
        pin: true,
        scrub: SCRUB,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const active = Math.round(self.progress * (n - 1));
          count.textContent = String(active + 1).padStart(2, "0");
          inner.forEach((t, i) => {
            if (i === 0) return;
            if (i <= active) t.play();
            else t.reverse();
          });
        },
      },
    });
    for (let i = 1; i < n; i++) tl.fromTo(layers[i], { x: () => parked(i) }, { x: () => open(i) });
    ScrollTrigger.refresh(); // pin spacing shifts every trigger below this section

    return () => {
      delete el.dataset.stack;
      layers.forEach((l) => (l.style.zIndex = ""));
      count.textContent = "01";
    };
  }, root);

  return (
    <section ref={root} id="skills" className="section-padding skills">
      <div className="container mx-auto" data-skills-pin>
        <div className="skills-head">
          <SectionHeading>What I build with</SectionHeading>
          <p className="skills-progress" aria-hidden="true">
            <span data-skills-count>01</span> / {String(skillGroups.length).padStart(2, "0")}
          </p>
        </div>

        <div className="skills-stage" data-skills-stage>
          {skillGroups.map((group, i) => (
            <section
              key={group.id}
              aria-labelledby={`skills-${group.id}`}
              className="skill-layer"
              data-layer={i + 1}
            >
              <span className="skill-spine" aria-hidden="true">
                {group.title}
              </span>
              <div className="skill-layer-body">
                <h3 id={`skills-${group.id}`} className="skill-layer-title" data-layer-title>
                  {group.title}
                </h3>
                <p className="mb-6 max-w-xl text-base leading-relaxed md:text-lg">{group.intro}</p>
                {group.clusters ? (
                  <div className="skill-clusters">
                    {group.clusters.map((c) => (
                      <div key={c.title}>
                        <h4 className="skill-cluster-title" data-chip>
                          {c.title}
                        </h4>
                        <Chips skills={c.skills} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <Chips skills={group.skills} />
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}

function Chips({ skills }: Pick<SkillCluster, "skills">) {
  return (
    <ul className="skill-chips">
      {skills.map((skill) => (
        <li key={skill} data-chip className="skill-chip">
          <SkillName>{skill}</SkillName>
        </li>
      ))}
    </ul>
  );
}

/** "Gated Recurrent Units (GRU)": the long part can be hidden visually where space is short (index.css). */
function SkillName({ children }: { children: string }) {
  const [, long, short] = children.match(/^(.+ \()([A-Z]+)\)$/) ?? [];
  if (!short) return children;
  return (
    <>
      <span className="skill-name-long">{long}</span>
      {short}
      <span className="skill-name-long">)</span>
    </>
  );
}
