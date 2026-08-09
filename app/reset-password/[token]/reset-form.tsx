"use client";

import { useFormState, useFormStatus } from "react-dom";
import { resetPassword, type ResetPasswordState } from "@/actions/passwordReset";
import { Field } from "@/components/ui";

const initialState: ResetPasswordState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="w-full rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white hover:bg-cobaltdark disabled:opacity-60">
      {pending ? "Saving…" : "Set new password"}
    </button>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const boundAction = resetPassword.bind(null, token);
  const [state, formAction] = useFormState(boundAction, initialState);

  return (
    <form action={formAction}>
      <Field label="New password" name="password" type="password" placeholder="At least 6 characters" minLength={6} required />
      <Field label="Confirm new password" name="confirmPassword" type="password" placeholder="Repeat your new password" minLength={6} required />
      {state?.error && <div className="mb-3.5 rounded-lg bg-dangersoft px-3 py-2.5 text-sm font-semibold text-danger">{state.error}</div>}
      <SubmitButton />
    </form>
  );
}
