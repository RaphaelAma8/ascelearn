import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { StatusPill } from "@/components/ui";
import { Receipt } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  const orders = await prisma.order.findMany({
    where: { studentId: session!.user.id },
    include: { items: { include: { course: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-9 sm:px-6">
      <h1 className="mb-7 font-display text-2xl font-semibold text-ink sm:text-3xl">Purchase history</h1>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
          <Receipt size={28} className="mx-auto mb-2.5 text-inksoft" />
          <p className="text-inksoft">No purchases yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => (
            <Link key={order.id} href={`/receipt/${order.id}`} className="block rounded-xl border border-appborder bg-white p-5 hover:bg-appbg">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-xs text-inksoft">{order.id}</span>
                <StatusPill status={order.status} />
              </div>
              <div className="mb-1 text-sm font-semibold text-ink">
                {order.items.map((i) => i.course.title).join(", ")}
              </div>
              <div className="flex items-center justify-between text-xs text-inksoft">
                <span>{order.createdAt.toLocaleDateString()}</span>
                <span className="font-bold text-ink">${order.total}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
