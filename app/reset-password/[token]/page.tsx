import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { hashResetToken, isResetTokenValid } from "@/lib/passwordReset";
import { ResetPasswordForm } from "./reset-form";
import { KeyRound, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({ params }: { params: { token: string } }) {
  const tokenHash = hashResetToken(params.token);
  const tokenRecord = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  const valid = tokenRecord ? isResetTokenValid(tokenRecord) : false;

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] rounded-2xl border border-appborder bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt">
            <KeyRound size={20} color="#fff" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink">Set a new password</h1>
        </div>

        {valid ? (
          <ResetPasswordForm token={params.token} />
        ) : (
          <div className="text-center">
            <XCircle size={32} className="mx-auto mb-3 text-danger" />
            <p className="mb-4 text-sm text-inksoft">This reset link is invalid or has expired.</p>
            <Link href="/forgot-password" className="inline-block rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white hover:bg-cobaltdark">
              Request a new link
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
