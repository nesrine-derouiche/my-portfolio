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

const Index = () => {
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
