import { fireEvent, render, screen } from "@testing-library/react";
import NotFound from "./NotFound";
import { SECTION_LINKS } from "@/lib/scroll";
import { mockMedia } from "@/test/media";

const visit = (referrer: string, historyLength: number) => {
  vi.spyOn(document, "referrer", "get").mockReturnValue(referrer);
  vi.spyOn(window.history, "length", "get").mockReturnValue(historyLength);
  mockMedia({ fine: false, reduce: true });
  return render(<NotFound />);
};

afterEach(() => vi.restoreAllMocks());

describe("404 page", () => {
  it("says the page is missing in one heading and links home", () => {
    visit("", 1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Page not found (404). I haven't built this page.");
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
  });

  it("goes back when there is a page to go back to", () => {
    visit("https://www.linkedin.com/", 2);
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    fireEvent.click(screen.getByRole("button", { name: "Go back" }));
    expect(back).toHaveBeenCalledOnce();
  });

  it.each([
    ["opened directly", "", 5],
    ["opened in a new tab from a link", "https://www.linkedin.com/", 1],
  ])("offers the work instead when %s", (_, referrer, length) => {
    visit(referrer, length);
    expect(screen.queryByRole("button", { name: "Go back" })).toBeNull();
    expect(screen.getByRole("link", { name: "View my work" })).toHaveAttribute("href", "/#projects");
  });

  it("only links to sections of the home page", () => {
    visit("", 1);
    const links = [...screen.getByRole("navigation", { name: "Portfolio sections" }).querySelectorAll("a")];
    expect(links.map((a) => a.textContent)).toEqual(["About", "Experience", "Projects", "Skills", "Contact"]);
    links.forEach((a) => expect(SECTION_LINKS.map((l) => `/${l.href}`)).toContain(a.getAttribute("href")));
  });
});
