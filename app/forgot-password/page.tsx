"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { requestPasswordReset, type RequestResetState } from "@/actions/passwordReset";
import { Field } from "@/components/ui";
import { KeyRound, AlertTriangle } from "lucide-react";

const initialState: RequestResetState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="w-full rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white hover:bg-cobaltdark disabled:opacity-60">
      {pending ? "Sending…" : "Send reset link"}
    </button>
  );
}

export default function ForgotPasswordPage() {
  const [state, formAction] = useFormState(requestPasswordReset, initialState);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] rounded-2xl border border-appborder bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt">
            <KeyRound size={20} color="#fff" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink">Reset your password</h1>
          <p className="mt-1.5 text-sm text-inksoft">Enter your email and we&rsquo;ll send you a reset link.</p>
        </div>

        {state?.submitted ? (
          <div>
            <div className="mb-4 rounded-lg bg-greensoft px-3.5 py-3 text-sm font-semibold text-green">
              If an account exists for that email, a reset link has been sent.
            </div>

            {state.devResetLink && (
              <div className="mb-4 rounded-lg border-[1.5px] border-goldsoft bg-goldsoft p-3.5">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-golddark">
                  <AlertTriangle size={13} /> No email provider configured yet
                </div>
                <p className="mb-2 text-xs text-golddark">This link would normally be emailed to you. For now, here it is directly:</p>
                <Link href={state.devResetLink} className="break-all text-xs font-mono text-cobalt underline">
                  {state.devResetLink}
                </Link>
              </div>
            )}

            <Link href="/login" className="block text-center text-sm font-bold text-cobalt">Back to login</Link>
          </div>
        ) : (
          <form action={formAction}>
            <Field label="Email" name="email" type="email" placeholder="you@example.com" required />
            {state?.error && <div className="mb-3.5 rounded-lg bg-dangersoft px-3 py-2.5 text-sm font-semibold text-danger">{state.error}</div>}
            <SubmitButton />
            <p className="mt-4.5 text-center text-sm text-inksoft">
              <Link href="/login" className="font-bold text-cobalt">Back to login</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
