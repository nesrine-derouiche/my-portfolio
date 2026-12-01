import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { Button } from "./button";
import { CopyEmailButton } from "./copy-email-button";

const css = readFileSync(resolve(__dirname, "../../index.css"), "utf8");
/** The CSS block of the media query that contains `selector`. */
const mediaBlockOf = (selector: string) => {
  const i = css.indexOf(selector);
  const at = css.lastIndexOf("@media", i);
  return css.slice(at, css.indexOf("{", at));
};

describe("Button press", () => {
  it("is applied to every shared Button and the copy-email button, without changing their name", () => {
    render(
      <>
        <Button>View my work</Button>
        <CopyEmailButton email="a@b.c" />
      </>,
    );
    expect(screen.getByRole("button", { name: "View my work" })).toHaveClass("press-scale");
    expect(screen.getByRole("button", { name: "Copy email address" })).toHaveClass("press-scale");
  });

  it("scales to 0.97 while pressed (normal motion)", () => {
    expect(css).toMatch(/\.press-scale:active\s*\{[^}]*transform:\s*scale\(0\.97\)/);
  });

  it("is off under reduced motion: the rules live only inside a no-preference query", () => {
    expect(mediaBlockOf(".press-scale:active")).toContain("prefers-reduced-motion: no-preference");
  });

  it("works on touch: it uses :active, not a hover-only query", () => {
    expect(mediaBlockOf(".press-scale:active")).not.toContain("hover");
  });
});
