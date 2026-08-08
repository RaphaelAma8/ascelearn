import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Thumb } from "@/components/ui";
import { RemoveFromCartButton } from "./cart-client";
import { ShoppingCart } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const session = await getServerSession(authOptions);
  const items = await prisma.cartItem.findMany({
    where: { studentId: session!.user.id },
    include: { course: { include: { instructor: true } } },
    orderBy: { addedAt: "desc" },
  });

  const subtotal = items.reduce((sum, i) => sum + i.course.price, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-9 sm:px-6">
      <h1 className="mb-7 font-display text-2xl font-semibold text-ink sm:text-3xl">Your cart</h1>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
          <ShoppingCart size={28} className="mx-auto mb-2.5 text-inksoft" />
          <p className="mb-1 font-bold text-ink">Your cart is empty</p>
          <p className="mb-4 text-sm text-inksoft">Browse courses and add the ones you want to your cart.</p>
          <Link href="/courses" className="inline-block rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white">Browse courses</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 rounded-xl border border-appborder bg-white p-4">
                <Thumb spine={item.course.spine} category={item.course.category} className="h-16 w-16 flex-shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <Link href={`/courses/${item.course.id}`} className="block truncate font-bold text-[14.5px] text-ink hover:text-cobalt">{item.course.title}</Link>
                  <div className="truncate text-xs text-inksoft">{item.course.instructor.name} · {item.course.country}</div>
                </div>
                <div className="font-display text-lg font-bold text-ink">${item.course.price}</div>
                <RemoveFromCartButton courseId={item.course.id} />
              </div>
            ))}
          </div>

          <div className="h-fit rounded-xl border border-appborder bg-white p-5">
            <div className="mb-3 text-xs font-bold uppercase tracking-wide text-inksoft">Order summary</div>
            <div className="mb-4 flex justify-between text-sm text-ink">
              <span>Subtotal ({items.length} course{items.length !== 1 ? "s" : ""})</span>
              <span className="font-bold">${subtotal}</span>
            </div>
            <p className="mb-4 text-xs text-inksoft">Have a coupon code? You can enter it on the next step.</p>
            <Link href="/checkout" className="block w-full rounded-lg bg-cobalt px-5 py-3 text-center text-sm font-bold text-white hover:bg-cobaltdark">
              Proceed to checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
