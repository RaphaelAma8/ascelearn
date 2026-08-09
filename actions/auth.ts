"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rateLimit";

const SIGNUP_MAX_ATTEMPTS = 5;
const SIGNUP_WINDOW_MS = 60 * 60 * 1000; // 1 hour

export type RegisterResult = { success: boolean; error?: string };

export async function registerUser(formData: FormData): Promise<RegisterResult> {
  // Rate-limited by IP rather than email: the email-uniqueness check below
  // already stops the same address from registering twice, so the threat
  // this guards against is a script creating many DIFFERENT accounts quickly
  // (spam signups), which an email-based key wouldn't catch at all.
  const ip = headers().get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rateLimit = await checkRateLimit(`signup:${ip}`, SIGNUP_MAX_ATTEMPTS, SIGNUP_WINDOW_MS);
  if (!rateLimit.allowed) {
    return { success: false, error: `Too many signup attempts from this network. Try again in ${Math.ceil(rateLimit.retryAfterSeconds / 60)} minute(s).` };
  }

  const role = String(formData.get("role") || "STUDENT").toUpperCase();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").toLowerCase().trim();
  const password = String(formData.get("password") || "");
  const country = String(formData.get("country") || "");
  const expertise = String(formData.get("expertise") || "");
  const bio = String(formData.get("bio") || "");

  if (!name || !email || password.length < 6) {
    return { success: false, error: "Please fill in every field. Password must be at least 6 characters." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: "An account with that email already exists." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  if (role === "INSTRUCTOR") {
    if (!country || !expertise || !bio) {
      return { success: false, error: "Country, expertise, and credentials are required for instructor applications." };
    }
    await prisma.user.create({
      data: {
        name, email, passwordHash, role: "INSTRUCTOR",
        country, expertise, bio, verificationStatus: "PENDING",
      },
    });
  } else {
    await prisma.user.create({
      data: { name, email, passwordHash, role: "STUDENT", verificationStatus: "NONE" },
    });
  }

  return { success: true };
}
