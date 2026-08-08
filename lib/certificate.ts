import { randomBytes } from "crypto";

/**
 * Generates a certificate verification code like "ASCE-7F3K-9QXR".
 * Uses crypto.randomBytes (not Math.random) since this is a credential
 * that gets shared publicly and should not be guessable.
 */
export function generateCertificateCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid transcription errors
  const bytes = randomBytes(8);
  let block1 = "", block2 = "";
  for (let i = 0; i < 4; i++) block1 += alphabet[bytes[i] % alphabet.length];
  for (let i = 4; i < 8; i++) block2 += alphabet[bytes[i] % alphabet.length];
  return `ASCE-${block1}-${block2}`;
}
