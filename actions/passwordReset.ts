"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkRateLimit } from "@/lib/rateLimit";
import { generateResetToken, hashResetToken, isResetTokenValid, RESET_TOKEN_EXPIRY_MS } from "@/lib/passwordReset";
import { notify } from "@/lib/notify";

const REQUEST_MAX_ATTEMPTS = 3;
const REQUEST_WINDOW_MS = 60 * 60 * 1000; // 1 hour

export type RequestResetState = { submitted?: boolean; devResetLink?: string; error?: string };

export async function requestPasswordReset(_prevState: RequestResetState | null, formData: FormData): Promise<RequestResetState> {
  const email = String(formData.get("email") || "").toLowerCase().trim();
  if (!email) return { error: "Enter your email address." };

  // Rate-limited by BOTH the submitted email and the requester's IP: the email
  // key stops someone from spamming reset tokens/links at one victim account,
  // and the IP key stops a single attacker from doing that across many
  // different target emails.
  const ip = headers().get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const emailLimit = await checkRateLimit(`password-reset:email:${email}`, REQUEST_MAX_ATTEMPTS, REQUEST_WINDOW_MS);
  const ipLimit = await checkRateLimit(`password-reset:ip:${ip}`, REQUEST_MAX_ATTEMPTS * 3, REQUEST_WINDOW_MS);
  if (!emailLimit.allowed || !ipLimit.allowed) {
    return { error: "Too many reset requests. Please try again later." };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Deliberately return the same success response whether or not the account
  // exists -- this is standard practice specifically to prevent using the
  // password-reset form to enumerate which emails have accounts on the
  // platform. The actual token is only created (and only "sent") if a user
  // was found.
  if (!user) {
    return { submitted: true };
  }

  const { rawToken, tokenHash } = generateResetToken();

  // Invalidate any previously-issued, still-usable tokens for this user before
  // creating a new one -- otherwise an old reset link (e.g. one that leaked
  // via a shared inbox, or was requested by mistake) would remain valid
  // indefinitely alongside the new one, until its own expiry.
  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: new Date() },
  });

  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + RESET_TOKEN_EXPIRY_MS) },
  });

  const resetLink = `${process.env.NEXTAUTH_URL || ""}/reset-password/${rawToken}`;

  // ---------------------------------------------------------------------
  // NO EMAIL PROVIDER IS CONFIGURED. In a real deployment, this is exactly
  // where you'd call your email provider (e.g. Resend, Postmark) to send
  // `resetLink` to the user -- and NOT return it in this response at all.
  // Since that requires credentials this build doesn't have, the link is
  // returned directly to the caller instead, so the feature is genuinely
  // testable end-to-end rather than silently doing nothing. This must be
  // replaced with a real email send before handling real users' accounts;
  // returning a working account-recovery link directly in an HTTP response
  // is NOT an acceptable production pattern.
  // ---------------------------------------------------------------------
  return { submitted: true, devResetLink: resetLink };
}

export type ResetPasswordState = { error?: string };

export async function resetPassword(rawToken: string, _prevState: ResetPasswordState | null, formData: FormData): Promise<ResetPasswordState> {
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (password.length < 6) return { error: "Password must be at least 6 characters." };
  if (password !== confirmPassword) return { error: "Passwords don't match." };

  const tokenHash = hashResetToken(rawToken);
  const tokenRecord = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });

  if (!tokenRecord || !isResetTokenValid(tokenRecord)) {
    return { error: "This reset link is invalid or has expired. Request a new one." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.$transaction([
    prisma.user.update({ where: { id: tokenRecord.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: tokenRecord.id }, data: { usedAt: new Date() } }),
  ]);

  await notify(
    tokenRecord.userId,
    "password_changed",
    "Your password was changed",
    "If this wasn't you, contact support immediately.",
    undefined
  );

  // Redirect rather than return a client-rendered success state: submitting
  // this form causes the whole page (including the parent Server Component's
  // own token-validity check) to re-render as part of returning the result.
  // Since this action just marked the token used, that parent check would
  // now see an "invalid" token and render its error branch instead of ever
  // showing this action's success state -- the password change would be
  // real, but the user would see a confusing "link expired" message right
  // after successfully resetting it. Redirecting to an entirely different
  // route sidesteps that conflict.
  redirect("/login?reset=success");
}
