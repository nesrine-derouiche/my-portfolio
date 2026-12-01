import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ImageReveal } from "./image-reveal";
import { mockMedia } from "@/test/media";

const props = { src: "/shot.webp", alt: "Farmy product ranking screen", width: 1200, height: 900 };
const wrapper = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe("ImageReveal", () => {
  it("arms the wipe when motion is allowed", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<ImageReveal {...props} />);
    expect(wrapper(container).dataset.imageReveal).toBe("armed");
  });

  it("shows the image untouched under reduced motion", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<ImageReveal {...props} />);
    expect(wrapper(container).dataset.imageReveal).toBeUndefined();
    expect(wrapper(container).style.clipPath).toBe("");
  });

  it("reveals the same way on touch (no pointer dependency)", () => {
    mockMedia({ fine: false, reduce: false });
    const { container } = render(<ImageReveal {...props} />);
    expect(wrapper(container).dataset.imageReveal).toBe("armed");
  });

  it("keeps alt text and reserves its size (no layout shift)", () => {
    mockMedia({ fine: true, reduce: false });
    render(<ImageReveal {...props} />);
    const img = screen.getByRole("img", { name: props.alt });
    expect(img).toHaveAttribute("width", "1200");
    expect(img).toHaveAttribute("height", "900");
    expect(img).toHaveAttribute("loading", "lazy");
  });

  it("allows an empty alt for decorative images (hidden from the accessibility tree)", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<ImageReveal {...props} alt="" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });
});
