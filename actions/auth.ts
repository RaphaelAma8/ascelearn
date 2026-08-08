"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export type RegisterResult = { success: boolean; error?: string };

export async function registerUser(formData: FormData): Promise<RegisterResult> {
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
