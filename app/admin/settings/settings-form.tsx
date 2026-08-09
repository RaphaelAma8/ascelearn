"use client";

import { useFormState, useFormStatus } from "react-dom";
import { updatePlatformSettings, type SettingsFormState } from "@/actions/settings";
import { Field } from "@/components/ui";

const initialState: SettingsFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-lg bg-cobalt px-5 py-2.5 text-sm font-bold text-white hover:bg-cobaltdark disabled:opacity-60">
      {pending ? "Saving…" : "Save settings"}
    </button>
  );
}

export function SettingsForm({
  platformName, maxCoursePrice, minCoursePrice, defaultCommissionPercent, minWithdrawalAmount, hardCap,
}: {
  platformName: string; maxCoursePrice: number; minCoursePrice: number; defaultCommissionPercent: number; minWithdrawalAmount: number; hardCap: number;
}) {
  const [state, formAction] = useFormState(updatePlatformSettings, initialState);

  return (
    <form action={formAction} className="max-w-lg rounded-xl border border-appborder bg-white p-5">
      <Field label="Platform name" name="platformName" defaultValue={platformName} required />
      <div className="grid grid-cols-2 gap-3.5">
        <Field label={`Max course price (hard cap: $${hardCap})`} name="maxCoursePrice" type="number" min={1} max={hardCap} defaultValue={maxCoursePrice} required />
        <Field label="Min course price" name="minCoursePrice" type="number" min={0} defaultValue={minCoursePrice} required />
      </div>
      <div className="grid grid-cols-2 gap-3.5">
        <Field label="Platform commission %" name="defaultCommissionPercent" type="number" min={0} max={100} defaultValue={defaultCommissionPercent} required />
        <Field label="Min withdrawal $" name="minWithdrawalAmount" type="number" min={0} defaultValue={minWithdrawalAmount} required />
      </div>
      {state?.error && <div className="mb-3.5 rounded-lg bg-dangersoft px-3 py-2.5 text-sm font-semibold text-danger">{state.error}</div>}
      {state?.success && <div className="mb-3.5 rounded-lg bg-greensoft px-3 py-2.5 text-sm font-semibold text-green">Settings saved.</div>}
      <SubmitButton />
      <p className="mt-3.5 text-xs text-inksoft">
        The max course price can never exceed ${hardCap} regardless of what's entered here — that's a hard-coded platform rule, not just a default.
      </p>
    </form>
  );
}
