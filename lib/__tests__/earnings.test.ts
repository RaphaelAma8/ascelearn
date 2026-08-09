import { describe, it, expect } from "vitest";
import { calculateAvailableBalance } from "../earnings";

describe("calculateAvailableBalance", () => {
  it("returns the full earnings when there are no payouts", () => {
    expect(calculateAvailableBalance(100, [])).toBe(100);
  });

  it("subtracts a PAID payout from the available balance", () => {
    expect(calculateAvailableBalance(100, [{ amount: 40, status: "PAID" }])).toBe(60);
  });

  it("subtracts a PENDING payout too, since it can't be double-requested", () => {
    expect(calculateAvailableBalance(100, [{ amount: 40, status: "PENDING" }])).toBe(60);
  });

  it("subtracts a PROCESSING payout too", () => {
    expect(calculateAvailableBalance(100, [{ amount: 40, status: "PROCESSING" }])).toBe(60);
  });

  it("does NOT subtract a FAILED payout, since the money never left", () => {
    expect(calculateAvailableBalance(100, [{ amount: 40, status: "FAILED" }])).toBe(100);
  });

  it("handles a mix of payout statuses correctly", () => {
    const balance = calculateAvailableBalance(100, [
      { amount: 30, status: "PAID" },
      { amount: 20, status: "FAILED" },
      { amount: 10, status: "PENDING" },
    ]);
    expect(balance).toBe(60); // 100 - 30 - 10 (the 20 FAILED doesn't count)
  });

  it("never returns a negative balance even if payouts exceed earnings", () => {
    expect(calculateAvailableBalance(50, [{ amount: 80, status: "PAID" }])).toBe(0);
  });
});
