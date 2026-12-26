import { useEffect } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Intro } from "@/components/Intro";
import { PenTrailCursor } from "@/components/PenTrailCursor";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { Education } from "@/components/sections/Education";
import { Languages } from "@/components/sections/Languages";
import { Experience } from "@/components/sections/Experience";
import { Projects } from "@/components/sections/Projects";
import { Certifications } from "@/components/sections/Certifications";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { onIntroDone } from "@/lib/intro";
import { SECTION_LINKS, jumpToSection } from "@/lib/scroll";

const Index = () => {
  // Arriving at /#projects (the 404 page links this way): the browser looked for the section before React drew it.
  useEffect(() => {
    const section = SECTION_LINKS.find(({ href }) => href === window.location.hash);
    if (!section) return;
    // Once the page and its fonts have loaded: both still move the sections before that.
    let left = false;
    let stop = () => {};
    const go = () =>
      document.fonts.ready.then(() => {
        // In a microtask, as in Hero: a tween started inside the intro's callback is reverted with the intro.
        if (!left) stop = onIntroDone(() => queueMicrotask(() => jumpToSection(section.href)));
      });
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      left = true;
      window.removeEventListener("load", go);
      stop();
    };
  }, []);

  return (
    <ThemeProvider defaultTheme="light">
      <div className="min-h-screen bg-background">
        <Intro />
        <ScrollProgress />
        <Navigation />
        <PenTrailCursor />
        <SmoothScroll>
        <main>
          <Hero />
          <About />
          <Experience />
          <Projects />
          <Skills />
          <Education />
          <Languages />
          <Certifications />
          <Contact />
        </main>
        <Footer />
        </SmoothScroll>
      </div>
    </ThemeProvider>
  );
};

export default Index;
