import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { CheckCircle2, Download } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ReceiptPage({ params }: { params: { orderId: string } }) {
  const session = await getServerSession(authOptions);
  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: { items: { include: { course: true } }, payment: true, coupon: true },
  });

  if (!order || order.studentId !== session?.user?.id) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-6 text-center">
        <CheckCircle2 size={40} className="mx-auto mb-3 text-green" />
        <h1 className="font-display text-2xl font-semibold text-ink">Payment successful</h1>
        <p className="mt-1 text-inksoft">You&rsquo;re enrolled — start learning right away.</p>
      </div>

      <div className="rounded-2xl border border-appborder bg-white p-6 sm:p-7">
        <div className="mb-5 flex items-center justify-between border-b border-appborder pb-4 text-sm">
          <span className="text-inksoft">Order ID</span>
          <span className="font-mono font-semibold text-ink">{order.id}</span>
        </div>
        <div className="mb-5 flex items-center justify-between text-sm">
          <span className="text-inksoft">Date</span>
          <span className="font-semibold text-ink">{order.createdAt.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span>
        </div>

        <div className="mb-5 flex flex-col gap-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between">
              <Link href={`/learn/${item.courseId}`} className="text-sm font-semibold text-ink hover:text-cobalt">{item.course.title}</Link>
              <span className="text-sm font-bold text-ink">${item.priceAtPurchase}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-appborder pt-4 text-sm">
          <div className="flex justify-between text-inksoft">
            <span>Subtotal</span>
            <span>${order.subtotal}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green">
              <span>Discount {order.coupon && `(${order.coupon.code})`}</span>
              <span>−${order.discount}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-bold text-ink">
            <span>Total paid</span>
            <span>${order.total}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/student/dashboard" className="flex-1 rounded-lg bg-cobalt px-5 py-3 text-center text-sm font-bold text-white hover:bg-cobaltdark">
          Go to my courses
        </Link>
        <Link href="/student/orders" className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-appborder px-5 py-3 text-center text-sm font-bold text-ink">
          <Download size={14} /> View purchase history
        </Link>
      </div>
    </div>
  );
}
