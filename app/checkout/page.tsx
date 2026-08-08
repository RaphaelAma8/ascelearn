import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Thumb } from "@/components/ui";
import { CheckoutForm } from "./checkout-form";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions);
  const items = await prisma.cartItem.findMany({
    where: { studentId: session!.user.id },
    include: { course: true },
  });

  if (items.length === 0) redirect("/cart");

  const subtotal = items.reduce((sum, i) => sum + i.course.price, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-9 sm:px-6">
      <h1 className="mb-7 font-display text-2xl font-semibold text-ink sm:text-3xl">Checkout</h1>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl border border-appborder bg-white p-6 sm:p-7">
          <CheckoutForm subtotal={subtotal} />
        </div>
        <div className="h-fit rounded-2xl bg-cobaltsoft p-6">
          <div className="mb-3.5 text-xs font-bold uppercase tracking-wide text-cobaltdark">Order summary</div>
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3">
                <Thumb spine={item.course.spine} category={item.course.category} className="h-12 w-12 flex-shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-ink">{item.course.title}</div>
                </div>
                <div className="flex-shrink-0 text-sm font-bold text-ink">${item.course.price}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-[#CFDDF0] pt-3.5">
            <span className="font-bold text-ink">Subtotal</span>
            <span className="font-display text-lg font-bold text-ink">${subtotal}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
