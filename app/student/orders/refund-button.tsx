"use client";

import { useFormState, useFormStatus } from "react-dom";
import { requestRefund, type RefundFormState } from "@/actions/refunds";

const initialState: RefundFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-lg border-[1.5px] border-appborder px-3 py-1.5 text-xs font-bold text-danger hover:border-danger disabled:opacity-60">
      {pending ? "Submitting…" : "Submit request"}
    </button>
  );
}

export function RefundRequestButton({ orderId }: { orderId: string }) {
  const boundAction = requestRefund.bind(null, orderId);
  const [state, formAction] = useFormState(boundAction, initialState);

  if (state?.success) {
    return <span className="text-xs font-bold text-green">Refund requested</span>;
  }

  return (
    <details>
      <summary className="cursor-pointer text-xs font-bold text-inksoft hover:text-danger">Request refund</summary>
      <form action={formAction} className="mt-2 flex flex-col gap-2">
        <textarea
          name="reason"
          placeholder="Why are you requesting a refund? (optional)"
          className="min-h-[50px] w-full rounded-lg border-[1.5px] border-appborder px-2.5 py-2 text-xs"
        />
        {state?.error && <div className="rounded-lg bg-dangersoft px-2.5 py-1.5 text-xs font-semibold text-danger">{state.error}</div>}
        <SubmitButton />
      </form>
    </details>
  );
}
