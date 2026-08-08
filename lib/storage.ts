/**
 * Storage abstraction for uploaded files (assignment submissions, and later,
 * video/resource uploads once object storage credentials are configured).
 *
 * WHY THIS EXISTS: the app should never call an object-storage SDK directly
 * from route/action code. Everything goes through this interface, so swapping
 * providers is a config change, not a rewrite.
 *
 * CURRENT PROVIDER: "local" — writes to /public/uploads. This works for
 * development and small deployments, but Vercel's filesystem is ephemeral
 * per-invocation in production, so uploaded files will NOT persist reliably
 * once deployed there. Before accepting real user file uploads in production,
 * set STORAGE_PROVIDER=s3 and provide the env vars below.
 *
 * TO ENABLE REAL OBJECT STORAGE (Cloudflare R2 or AWS S3):
 *   1. npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
 *      (R2 is S3-API-compatible, so the same SDK works for both)
 *   2. Set these environment variables:
 *      STORAGE_PROVIDER=s3
 *      S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com   (omit for real AWS S3)
 *      S3_BUCKET=ascelearn-uploads
 *      S3_ACCESS_KEY_ID=...
 *      S3_SECRET_ACCESS_KEY=...
 *      S3_PUBLIC_BASE_URL=https://cdn.yourdomain.com                (for reading files back)
 *   3. Implement the S3StorageProvider class below (stubbed but not wired in,
 *      since it needs real credentials to test against).
 */

import { writeFile, mkdir } from "fs/promises";
import path from "path";

export interface StorageProvider {
  /** Saves a file, returns the key/path to store in the database. */
  upload(buffer: Buffer, filename: string, folder: string): Promise<string>;
  /** Resolves a stored key into a URL the browser can fetch. */
  getUrl(key: string): string;
}

class LocalStorageProvider implements StorageProvider {
  private uploadsDir = path.join(process.cwd(), "public", "uploads");

  async upload(buffer: Buffer, filename: string, folder: string): Promise<string> {
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "");
    const safeFilename = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const dir = path.join(this.uploadsDir, safeFolder);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, safeFilename), buffer);
    return `${safeFolder}/${safeFilename}`;
  }

  getUrl(key: string): string {
    return `/uploads/${key}`;
  }
}

// class S3StorageProvider implements StorageProvider { ... } — implement once real credentials exist.

function getProvider(): StorageProvider {
  const providerName = process.env.STORAGE_PROVIDER || "local";
  if (providerName === "s3") {
    throw new Error(
      "STORAGE_PROVIDER=s3 is configured but the S3 provider isn't implemented yet — see the note at the top of lib/storage.ts."
    );
  }
  return new LocalStorageProvider();
}

export const storage = getProvider();

/** Server-side file validation — never trust the client's declared MIME type alone. */
export function validateUpload(
  file: { name: string; size: number },
  opts: { allowedExtensions: string[]; maxSizeMb: number }
): { valid: true } | { valid: false; error: string } {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (!opts.allowedExtensions.includes(ext)) {
    return { valid: false, error: `File type ".${ext}" isn't allowed. Accepted: ${opts.allowedExtensions.join(", ")}` };
  }
  if (file.size > opts.maxSizeMb * 1024 * 1024) {
    return { valid: false, error: `File is too large. Maximum size is ${opts.maxSizeMb}MB.` };
  }
  return { valid: true };
}
