import { prisma } from "@/lib/prisma";
import { approveRefund, rejectRefund } from "@/actions/refunds";
import { PrimaryButton, GhostButton } from "@/components/ui";
import { Undo2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminRefundsPage() {
  const pending = await prisma.order.findMany({
    where: { status: "PAID", refundRequestedAt: { not: null } },
    include: { student: true, items: { include: { course: true } } },
    orderBy: { refundRequestedAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-9 sm:px-6">
      <h1 className="mb-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Refund requests</h1>
      <p className="mb-7 text-inksoft">Approving a refund removes the student's access to the course(s) and reverses the instructor's earnings for this order.</p>

      {pending.length === 0 ? (
        <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
          <Undo2 size={26} className="mx-auto mb-2.5 text-inksoft" />
          <p className="text-inksoft">No pending refund requests.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {pending.map((order) => (
            <div key={order.id} className="rounded-xl border border-appborder bg-white p-5">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-ink">{order.student.name}</div>
                  <div className="text-xs text-inksoft">{order.student.email} · requested {order.refundRequestedAt?.toLocaleDateString()}</div>
                </div>
                <div className="font-display text-xl font-bold text-ink">${order.total}</div>
              </div>
              <div className="mb-2 text-sm text-ink">{order.items.map((i) => i.course.title).join(", ")}</div>
              {order.refundReason && <p className="mb-3 rounded-lg bg-appbg p-2.5 text-xs text-inksoft">&ldquo;{order.refundReason}&rdquo;</p>}
              <div className="flex gap-2.5">
                <form action={approveRefund.bind(null, order.id)}>
                  <PrimaryButton type="submit">Approve refund</PrimaryButton>
                </form>
                <form action={rejectRefund.bind(null, order.id)}>
                  <GhostButton danger type="submit">Reject</GhostButton>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
