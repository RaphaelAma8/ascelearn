"use client";

import { useFormState, useFormStatus } from "react-dom";
import { requestPayout, type PayoutFormState } from "@/actions/payouts";
import { Field } from "@/components/ui";

const initialState: PayoutFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-lg bg-cobalt px-5 py-2.5 text-sm font-bold text-white hover:bg-cobaltdark disabled:opacity-60">
      {pending ? "Submitting…" : "Request withdrawal"}
    </button>
  );
}

export function PayoutRequestForm({ availableBalance, minWithdrawal }: { availableBalance: number; minWithdrawal: number }) {
  const [state, formAction] = useFormState(requestPayout, initialState);

  return (
    <form action={formAction} className="max-w-sm rounded-xl border border-appborder bg-white p-5">
      <Field label={`Amount (available: $${availableBalance}, min: $${minWithdrawal})`} name="amount" type="number" min={minWithdrawal} max={availableBalance} placeholder={String(minWithdrawal)} required />
      {state?.error && <div className="mb-3.5 rounded-lg bg-dangersoft px-3 py-2.5 text-sm font-semibold text-danger">{state.error}</div>}
      {state?.success && <div className="mb-3.5 rounded-lg bg-greensoft px-3 py-2.5 text-sm font-semibold text-green">Withdrawal requested — an admin will process it soon.</div>}
      <SubmitButton />
    </form>
  );
}
