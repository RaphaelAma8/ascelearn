import { describe, it, expect } from "vitest";
import { generateResetToken, hashResetToken, isResetTokenValid } from "../passwordReset";

describe("generateResetToken", () => {
  it("generates a raw token and a matching hash", () => {
    const { rawToken, tokenHash } = generateResetToken();
    expect(rawToken).toHaveLength(64); // 32 bytes as hex
    expect(hashResetToken(rawToken)).toBe(tokenHash);
  });

  it("generates a different token on every call", () => {
    const a = generateResetToken();
    const b = generateResetToken();
    expect(a.rawToken).not.toBe(b.rawToken);
    expect(a.tokenHash).not.toBe(b.tokenHash);
  });

  it("hashing is deterministic — the same raw token always hashes the same way", () => {
    const { rawToken, tokenHash } = generateResetToken();
    expect(hashResetToken(rawToken)).toBe(tokenHash);
    expect(hashResetToken(rawToken)).toBe(tokenHash);
  });
});

describe("isResetTokenValid", () => {
  const future = new Date(Date.now() + 60 * 60 * 1000);
  const past = new Date(Date.now() - 60 * 60 * 1000);

  it("accepts a token that is unused and not yet expired", () => {
    expect(isResetTokenValid({ expiresAt: future, usedAt: null })).toBe(true);
  });

  it("rejects a token that has already been used, even if not expired", () => {
    expect(isResetTokenValid({ expiresAt: future, usedAt: new Date() })).toBe(false);
  });

  it("rejects a token that has expired, even if unused", () => {
    expect(isResetTokenValid({ expiresAt: past, usedAt: null })).toBe(false);
  });

  it("rejects a token that is both used and expired", () => {
    expect(isResetTokenValid({ expiresAt: past, usedAt: new Date() })).toBe(false);
  });
});
