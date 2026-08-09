import { describe, it, expect } from "vitest";
import { isUnderRateLimit } from "../rateLimit";

describe("isUnderRateLimit", () => {
  it("allows the first attempt when the window is empty", () => {
    expect(isUnderRateLimit(0, 5)).toBe(true);
  });

  it("allows an attempt one below the max", () => {
    expect(isUnderRateLimit(4, 5)).toBe(true);
  });

  it("blocks an attempt once the max has been reached", () => {
    expect(isUnderRateLimit(5, 5)).toBe(false);
  });

  it("blocks further attempts well past the max", () => {
    expect(isUnderRateLimit(50, 5)).toBe(false);
  });

  it("treats a max of zero as always blocked", () => {
    expect(isUnderRateLimit(0, 0)).toBe(false);
  });
});
