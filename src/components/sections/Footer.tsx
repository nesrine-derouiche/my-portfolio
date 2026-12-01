import { createPortal } from "react-dom";
import { ArrowUp, Mail, Linkedin, Github, Facebook, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { scrollToTarget } from "@/lib/scroll";

const socialLinks = [
  { icon: Linkedin, href: "https://linkedin.com/in/nesrine-derouiche", label: "LinkedIn" },
  { icon: Github, href: "https://github.com/nesrine77", label: "GitHub" },
  { icon: Facebook, href: "https://facebook.com/derouiche.nesrine", label: "Facebook" },
  { icon: Instagram, href: "https://instagram.com/derouiche.nesrine", label: "Instagram" },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 pb-10 pt-20 md:pt-32">
        {/* The name returns at full width */}
        <p className="font-display text-[clamp(2.5rem,11vw,10rem)] leading-[1.05] tracking-tight">Nesrine Derouiche</p>

        <div className="mt-16 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <a
            href="mailto:nesrine.derouiche15@gmail.com"
            className="flex items-center gap-2 py-3 text-lg transition-opacity hover:opacity-70"
          >
            <Mail className="h-5 w-5" />
            nesrine.derouiche15@gmail.com
          </a>

          <div className="flex items-center gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-background/10 p-3 transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
                aria-label={social.label}
              >
                <social.icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        <p className="mt-16 text-sm opacity-80">© {currentYear} Nesrine Derouiche. All rights reserved.</p>
      </div>

      {/* Portalled: position:fixed inside the smooth-scroll content would not stay on screen */}
      {createPortal(
        <Button
          variant="outline"
          size="icon"
          onClick={() => scrollToTarget(0)}
          className="fixed bottom-6 right-6 z-40 rounded-full bg-background"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </Button>,
        document.body,
      )}
    </footer>
  );
}
