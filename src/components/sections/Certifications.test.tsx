import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { render, within } from "@testing-library/react";
import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { Certifications } from "./Certifications";
import { certifications } from "@/data/certifications";
import { mockMedia } from "@/test/media";

beforeAll(() => {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

const FOLDER = resolve(__dirname, "../../../public/assets/certifications");
const files = readdirSync(FOLDER).filter((f) => /\.(png|jpe?g)$/i.test(f));

// Printed title, issuer and date for each certificate image (AUDIT-CERTS.md)
const PRINTED: Record<string, [string, string, string | undefined]> = {
  "nvidia-app-ai-predictive-maintenance.png": ["Applications of AI for Predictive Maintenance", "NVIDIA", "6 Nov 2026"],
  "nvidia-genai-diffusion-models.png": ["Generative AI with Diffusion Models", "NVIDIA", "30 Oct 2026"],
  "aws-cloud-foundations.png": ["AWS Academy Graduate - Cloud Foundations - Training Badge", "AWS Academy", "22 Oct 2026"],
  "hedera-hcda.png": ["Hedera Certified Developer Associate HCDA", "The Hashgraph Association", "22 Oct 2026"],
  "hedera-hbf.png": ["Hedera Business Foundation HBF", "The Hashgraph Association", "16 Oct 2026"],
  "hedera-hcf.png": ["Hedera Certified Foundation HCF", "The Hashgraph Association", "16 Oct 2026"],
  "nvidia-fundamentals-deep-learning.png": ["Fundamentals of Deep Learning", "NVIDIA", undefined],
  "javascript-essentials2-certif.jpeg": ["JavaScript Essentials 2", "Cisco Networking Academy, in collaboration with OpenEDG JavaScript Institute", "5 Oct 2025"],
  "python-essentials2-certif.jpeg": ["Python Essentials 2", "Cisco Networking Academy, in collaboration with OpenEDG Python Institute", "1 Oct 2025"],
  "python-essentials1-certif.jpeg": ["Python Essentials 1", "Cisco Networking Academy, in collaboration with OpenEDG Python Institute", "28 Sep 2025"],
  "microsoft-gen-ai.jpeg": ["Career Essentials in Generative AI by Microsoft and LinkedIn", "LinkedIn Learning and Microsoft", "29 Nov 2024"],
  "Certificate-of-bal-CDIO-2024.jpeg": ["Attestation de participation · Bal des Projets, 11ème édition", "ESPRIT", "12 Jun 2024"],
  "Certificate-of-bal-CDIO-2023.jpeg": ["Attestation de participation · Bal des Projets, 10ème édition", "ESPRIT", "28 Jul 2023"],
};

describe("Certifications inventory", () => {
  beforeEach(() => mockMedia({ fine: false, reduce: true }));

  it("covers every certificate image in the folder, and only those", () => {
    expect(files.sort()).toEqual(Object.keys(PRINTED).sort());
  });

  it("shows every image exactly once, with its printed title, issuer and date", () => {
    const { container } = render(<Certifications />);
    const items = [...container.querySelectorAll<HTMLElement>(".cert-list > li")];
    expect(items).toHaveLength(certifications.length);
    for (const file of files) {
      const owners = items.filter((li) => li.querySelector(`a[href="/assets/certifications/${file}"]`));
      expect(owners, file).toHaveLength(1);
      const [title, issuer, date] = PRINTED[file];
      const li = owners[0];
      expect(li.querySelector(".cert-card__title")!.textContent).toBe(title);
      expect(li.querySelector(".cert-card__issuer")!.textContent).toBe(issuer);
      expect(li.querySelector(".cert-card__date")?.textContent).toBe(date);
    }
  });

  it("keeps the award without an image, and marks the French titles", () => {
    const { container } = render(<Certifications />);
    const award = within(container).getByText("2nd Place - Best Video Game Design").closest("li")!;
    expect(award.textContent).toContain("Competition 2023");
    expect(award.querySelector("img")).toBeNull();
    const fr = [...container.querySelectorAll(".cert-card__title[lang='fr']")].map((e) => e.textContent);
    expect(fr).toEqual([PRINTED["Certificate-of-bal-CDIO-2024.jpeg"][0], PRINTED["Certificate-of-bal-CDIO-2023.jpeg"][0]]);
  });

  it("gives every certificate a description and never prints an expiry date", () => {
    for (const c of certifications) expect(c.description.length, c.id).toBeGreaterThan(20);
    const { container } = render(<Certifications />);
    expect(container.textContent).not.toMatch(/expir|valid until/i);
  });
});

// Reduced motion, and the markup before any motion script runs (the "no-JS" layout of this
// section): a plain grid, every card complete, no transforms, every link a real file.
describe("Certifications fallbacks", () => {
  it("under reduced motion: no depth stack, no inline transforms, every card complete", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Certifications />);
    expect(container.querySelector(".cert-stage")!.hasAttribute("data-depth")).toBe(false);
    const items = [...container.querySelectorAll<HTMLElement>(".cert-item")];
    expect(items).toHaveLength(certifications.length);
    for (const li of items) {
      expect(li.getAttribute("style")).toBeNull();
      expect(li.querySelector(".cert-card__title")!.textContent).toBeTruthy();
      expect(li.querySelector(".cert-card__issuer")!.textContent).toBeTruthy();
      expect(li.querySelector(".cert-card__desc")!.textContent!.length).toBeGreaterThan(20);
    }
  });

  it("links every certificate to its original image, in a new tab, named as such", () => {
    mockMedia({ fine: false, reduce: true });
    const { container } = render(<Certifications />);
    const links = [...container.querySelectorAll<HTMLAnchorElement>(".cert-item a[href^='/assets/certifications/']")];
    expect(links).toHaveLength(files.length);
    for (const a of links) {
      expect(existsSync(resolve(FOLDER, a.getAttribute("href")!.split("/").pop()!))).toBe(true);
      expect(a.target).toBe("_blank");
      expect(a.rel).toContain("noopener");
      expect(a.textContent).toMatch(/^View certificate: .+ \(image, opens in a new tab\)$/);
    }
    // WebP copies exist for every card image
    for (const c of certifications) for (const w of c.image?.webp ?? []) expect(existsSync(resolve(FOLDER, "opt", w.src.split("/").pop()!)), w.src).toBe(true);
  });
});
