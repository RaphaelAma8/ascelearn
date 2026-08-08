"use client";

import { useFormState, useFormStatus } from "react-dom";
import { ShieldCheck } from "lucide-react";
import { submitOrder, type CheckoutState } from "@/actions/checkout";
import { Field } from "@/components/ui";

const initialState: CheckoutState = {};

function SubmitButton({ total }: { total: number }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white hover:bg-cobaltdark disabled:bg-slate-300"
    >
      {pending ? "Processing…" : `Pay $${total}`}
    </button>
  );
}
export function CheckoutForm({ subtotal }: { subtotal: number }) {
  const [state, formAction] = useFormState(submitOrder, initialState);

  return (
    <form action={formAction}>
      <Field label="Name on card" placeholder="Jordan Lee" required />
      <Field label="Card number" placeholder="4242 4242 4242 4242" required />
      <div className="grid grid-cols-2 gap-3.5">
        <Field label="Expiry" placeholder="MM / YY" required />
        <Field label="CVC" placeholder="123" required />
      </div>
      <Field label="Coupon code (optional)" name="couponCode" placeholder="SAVE10" />
      <p className="mb-4 -mt-2 text-xs text-inksoft">If your coupon is valid, the discount is applied when you submit — the amount below is before any discount.</p>

      {state?.error && (
        <div className="mb-3.5 rounded-lg bg-dangersoft px-3 py-2.5 text-sm font-semibold text-danger">{state.error}</div>
      )}

      <SubmitButton total={subtotal} />
      <div className="mt-3.5 flex items-center gap-1.5 text-xs text-inksoft">
        <ShieldCheck size={14} /> Simulated checkout — no real card is charged. See note below on real payment integration.
      </div>
    </form>
  );
}
