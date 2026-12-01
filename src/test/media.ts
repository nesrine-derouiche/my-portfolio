/** Point window.matchMedia at fixed answers for pointer type and reduced motion (tests only). */
export function mockMedia({ fine, reduce }: { fine: boolean; reduce: boolean }) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("no-preference")
      ? !reduce
      : query.includes("reduce")
        ? reduce
        : query.includes("pointer: fine")
          ? fine
          : query.includes("hover: none")
            ? !fine
            : false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}
