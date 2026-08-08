"use client";

import { updatePayoutStatus } from "@/actions/payouts";
import { PrimaryButton, GhostButton } from "@/components/ui";

type PendingPayout = { id: string; instructorName: string; instructorEmail: string; amount: number; requestedAt: string };

export function PendingPayoutsList({ payouts }: { payouts: PendingPayout[] }) {
  if (payouts.length === 0) {
    return <p className="text-inksoft">No pending withdrawal requests.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {payouts.map((p) => (
        <div key={p.id} className="rounded-xl border border-appborder bg-white p-5">
          <div className="mb-3 flex items-start justify-between">
            <div>
              <div className="font-bold text-ink">{p.instructorName}</div>
              <div className="text-xs text-inksoft">{p.instructorEmail} · requested {new Date(p.requestedAt).toLocaleDateString()}</div>
            </div>
            <div className="font-display text-xl font-bold text-ink">${p.amount}</div>
          </div>
          <div className="flex gap-2.5">
            <form action={updatePayoutStatus.bind(null, p.id, "PAID")}>
              <PrimaryButton type="submit">Mark as paid</PrimaryButton>
            </form>
            <form action={updatePayoutStatus.bind(null, p.id, "FAILED")}>
              <GhostButton danger type="submit">Mark as failed</GhostButton>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}
