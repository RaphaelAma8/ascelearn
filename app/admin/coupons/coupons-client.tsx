"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createCoupon, deleteCoupon, type CouponFormState } from "@/actions/coupons";
import { Field, SelectField, PrimaryButton } from "@/components/ui";
import { Trash2 } from "lucide-react";
import { useTransition } from "react";

const initialState: CouponFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return <PrimaryButton type="submit" disabled={pending}>{pending ? "Creating…" : "Create coupon"}</PrimaryButton>;
}

export function CreateCouponForm() {
  const [state, formAction] = useFormState(createCoupon, initialState);
  return (
    <form action={formAction} className="max-w-lg rounded-xl border border-appborder bg-white p-5">
      <Field label="Coupon code" name="code" placeholder="SAVE10" required />
      <div className="grid grid-cols-2 gap-3.5">
        <SelectField label="Discount type" name="discountType">
          <option value="PERCENTAGE">Percentage off</option>
          <option value="FIXED">Fixed amount off</option>
        </SelectField>
        <Field label="Amount" name="amount" type="number" min={1} placeholder="10" required />
      </div>
      <Field label="Limit to one course ID (optional)" name="courseId" placeholder="Leave blank for platform-wide" />
      <div className="grid grid-cols-2 gap-3.5">
        <Field label="Max uses (optional)" name="maxUses" type="number" min={1} placeholder="100" />
        <Field label="Min purchase $ (optional)" name="minPurchase" type="number" min={0} placeholder="20" />
      </div>
      <Field label="Expires on (optional)" name="expiresAt" type="date" />
      {state?.error && <div className="mb-3.5 rounded-lg bg-dangersoft px-3 py-2.5 text-sm font-semibold text-danger">{state.error}</div>}
      {state?.success && <div className="mb-3.5 rounded-lg bg-greensoft px-3 py-2.5 text-sm font-semibold text-green">Coupon created.</div>}
      <SubmitButton />
    </form>
  );
}

export function CouponList({ coupons }: { coupons: { id: string; code: string; discountType: string; amount: number; usedCount: number; maxUses: number | null; expiresAt: string | null }[] }) {
  const [isPending, startTransition] = useTransition();
  if (coupons.length === 0) return <p className="text-inksoft">No coupons yet.</p>;
  return (
    <div className="flex flex-col gap-2">
      {coupons.map((c) => (
        <div key={c.id} className="flex items-center gap-4 rounded-lg border border-appborder bg-white p-3.5">
          <div className="flex-1">
            <div className="font-mono text-sm font-bold text-ink">{c.code}</div>
            <div className="text-xs text-inksoft">
              {c.discountType === "PERCENTAGE" ? `${c.amount}% off` : `$${c.amount} off`} · used {c.usedCount}{c.maxUses ? `/${c.maxUses}` : ""}
              {c.expiresAt && ` · expires ${new Date(c.expiresAt).toLocaleDateString()}`}
            </div>
          </div>
          <button
            disabled={isPending}
            onClick={() => startTransition(() => deleteCoupon(c.id))}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-appborder text-inksoft hover:border-danger hover:text-danger"
            aria-label="Delete coupon"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
