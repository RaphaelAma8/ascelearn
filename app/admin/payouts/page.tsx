import { prisma } from "@/lib/prisma";
import { PendingPayoutsList } from "./payouts-client";

export const dynamic = "force-dynamic";

export default async function AdminPayoutsPage() {
  const pending = await prisma.payout.findMany({
    where: { status: "PENDING" },
    include: { instructor: true },
    orderBy: { requestedAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-9 sm:px-6">
      <h1 className="mb-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Instructor payouts</h1>
      <p className="mb-7 text-inksoft">{pending.length} pending withdrawal request{pending.length !== 1 ? "s" : ""}.</p>
      <PendingPayoutsList
        payouts={pending.map((p) => ({ id: p.id, instructorName: p.instructor.name, instructorEmail: p.instructor.email, amount: p.amount, requestedAt: p.requestedAt.toISOString() }))}
      />
    </div>
  );
}
