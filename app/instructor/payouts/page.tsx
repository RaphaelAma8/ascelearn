import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateAvailableBalance } from "@/lib/earnings";
import { StatusPill } from "@/components/ui";
import { PayoutRequestForm } from "./payout-form";
import { DollarSign, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function InstructorPayoutsPage() {
  const session = await getServerSession(authOptions);
  const instructorId = session!.user.id;

  const [earningsAgg, payouts, settings] = await Promise.all([
    prisma.instructorEarning.aggregate({ where: { instructorId }, _sum: { netAmount: true } }),
    prisma.payout.findMany({ where: { instructorId }, orderBy: { requestedAt: "desc" } }),
    prisma.platformSettings.findUnique({ where: { id: "default" } }),
  ]);

  const totalEarnings = earningsAgg._sum.netAmount || 0;
  const availableBalance = calculateAvailableBalance(
    totalEarnings,
    payouts.map((p) => ({ amount: p.amount, status: p.status }))
  );
  const minWithdrawal = settings?.minWithdrawalAmount ?? 20;

  return (
    <div className="mx-auto max-w-4xl px-4 py-9 sm:px-6">
      <h1 className="mb-7 font-display text-2xl font-semibold text-ink sm:text-3xl">Payouts</h1>

      <div className="mb-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="rounded-xl border border-appborder bg-white p-4.5">
          <div className="mb-2.5 text-cobalt"><DollarSign size={16} /></div>
          <div className="font-display text-2xl font-bold text-ink">${totalEarnings}</div>
          <div className="text-xs font-semibold text-inksoft">Total earnings (lifetime)</div>
        </div>
        <div className="rounded-xl border border-appborder bg-white p-4.5">
          <div className="mb-2.5 text-green"><DollarSign size={16} /></div>
          <div className="font-display text-2xl font-bold text-ink">${availableBalance}</div>
          <div className="text-xs font-semibold text-inksoft">Available to withdraw</div>
        </div>
      </div>

      <h2 className="mb-3.5 font-display text-lg font-semibold text-ink">Request a withdrawal</h2>
      <div className="mb-8">
        <PayoutRequestForm availableBalance={availableBalance} minWithdrawal={minWithdrawal} />
      </div>

      <h2 className="mb-3.5 font-display text-lg font-semibold text-ink">Withdrawal history</h2>
      {payouts.length === 0 ? (
        <p className="text-inksoft">No withdrawals requested yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {payouts.map((p) => (
            <div key={p.id} className="flex items-center gap-4 rounded-lg border border-appborder bg-white p-4">
              <Clock size={16} className="flex-shrink-0 text-inksoft" />
              <div className="flex-1">
                <div className="font-bold text-ink">${p.amount}</div>
                <div className="text-xs text-inksoft">Requested {p.requestedAt.toLocaleDateString()}{p.processedAt && ` · processed ${p.processedAt.toLocaleDateString()}`}</div>
              </div>
              <StatusPill status={p.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
