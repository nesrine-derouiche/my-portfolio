import { describe, it, expect } from "vitest";
import { tunisTime } from "./tunis-time";

const at = (iso: string) => tunisTime(Date.parse(iso));

describe("tunisTime", () => {
  it("is UTC+1 in winter and in summer (Tunisia has no daylight saving)", () => {
    expect(at("2026-12-25T13:05:00Z")).toEqual({ time: "14:05", date: "Fri 25 Dec" });
    expect(at("2026-07-14T13:05:00Z").time).toBe("14:05");
  });

  it("writes midnight as 00:00 and moves to Tunisia's date, not UTC's", () => {
    expect(at("2026-12-31T23:00:00Z")).toEqual({ time: "00:00", date: "Fri 1 Jan" });
    expect(at("2026-12-31T22:59:59Z")).toEqual({ time: "23:59", date: "Thu 31 Dec" });
  });
});
