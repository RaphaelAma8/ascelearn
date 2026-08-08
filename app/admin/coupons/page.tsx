import { prisma } from "@/lib/prisma";
import { CreateCouponForm, CouponList } from "./coupons-client";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-4xl px-4 py-9 sm:px-6">
      <h1 className="mb-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Coupons & promotions</h1>
      <p className="mb-7 text-inksoft">Create discount codes for individual courses or platform-wide.</p>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <CreateCouponForm />
        <div>
          <h2 className="mb-3.5 font-display text-lg font-semibold text-ink">Active coupons</h2>
          <CouponList
            coupons={coupons.map((c) => ({
              id: c.id, code: c.code, discountType: c.discountType, amount: c.amount,
              usedCount: c.usedCount, maxUses: c.maxUses, expiresAt: c.expiresAt?.toISOString() || null,
            }))}
          />
        </div>
      </div>
    </div>
  );
}
