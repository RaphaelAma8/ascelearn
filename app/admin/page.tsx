import { prisma } from "@/lib/prisma";
import { AdminTabs } from "./admin-client";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [pendingInstructors, pendingCourses] = await Promise.all([
    prisma.user.findMany({ where: { role: "INSTRUCTOR", verificationStatus: "PENDING" } }),
    prisma.course.findMany({ where: { status: "PENDING" }, include: { instructor: true, sections: true } }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-9 sm:px-6">
      <div className="mb-1.5 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">Admin review queue</h1>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/admin/payouts" className="text-sm font-bold text-cobalt">Payouts →</Link>
          <Link href="/admin/refunds" className="text-sm font-bold text-cobalt">Refunds →</Link>
          <Link href="/admin/coupons" className="text-sm font-bold text-cobalt">Manage coupons →</Link>
          <Link href="/admin/reviews" className="text-sm font-bold text-cobalt">Moderate reviews →</Link>
          <Link href="/admin/discussions" className="text-sm font-bold text-cobalt">Reported posts →</Link>
          <Link href="/admin/audit-log" className="text-sm font-bold text-cobalt">Audit log →</Link>
          <Link href="/admin/settings" className="text-sm font-bold text-cobalt">Settings →</Link>
        </div>
      </div>
      <p className="mb-6 text-inksoft">Nothing reaches the public catalog until it&rsquo;s approved here.</p>
      <AdminTabs
        pendingInstructors={pendingInstructors.map((u) => ({ id: u.id, name: u.name, email: u.email, country: u.country, expertise: u.expertise, bio: u.bio }))}
        pendingCourses={pendingCourses.map((c) => ({
          id: c.id, title: c.title, instructorName: c.instructor.name, country: c.country,
          category: c.category, description: c.description, price: c.price, level: c.level, sectionCount: c.sections.length,
        }))}
      />
    </div>
  );
}
