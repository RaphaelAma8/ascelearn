import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Thumb } from "@/components/ui";
import { CheckoutForm } from "./checkout-client";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ params }: { params: { courseId: string } }) {
  const course = await prisma.course.findUnique({ where: { id: params.courseId } });
  if (!course || course.status !== "APPROVED") notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-9 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl border border-appborder bg-white p-6 sm:p-7">
          <CheckoutForm courseId={course.id} price={course.price} />
        </div>
        <div className="h-fit rounded-2xl bg-cobaltsoft p-6">
          <div className="mb-3.5 text-xs font-bold uppercase tracking-wide text-cobaltdark">Order summary</div>
          <div className="mb-4 flex gap-3">
            <Thumb spine={course.spine} category={course.category} className="h-16 w-16 flex-shrink-0 rounded-lg" />
            <div>
              <div className="text-sm font-bold leading-tight text-ink">{course.title}</div>
              <div className="mt-0.5 text-xs text-inksoft">{course.country}</div>
            </div>
          </div>
          <div className="flex justify-between border-t border-[#CFDDF0] pt-3.5">
            <span className="font-bold text-ink">Total</span>
            <span className="font-display text-lg font-bold text-ink">${course.price}.00</span>
          </div>
        </div>
      </div>
    </div>
  );
}
