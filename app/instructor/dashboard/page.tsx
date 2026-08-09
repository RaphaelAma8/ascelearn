import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge, StatusPill } from "@/components/ui";
import { Hourglass, XCircle, BookOpen, Users, ShieldCheck, Plus, DollarSign } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function InstructorDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = await prisma.user.findUnique({ where: { id: session!.user.id } });
  if (!user) return null;

  if (user.verificationStatus === "PENDING") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <Hourglass size={40} className="mx-auto mb-4 text-golddark" />
        <h1 className="mb-2.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Your instructor application is pending review</h1>
        <p className="mb-6 text-[15px] leading-relaxed text-inksoft">
          Our review team checks the credentials and expertise you submitted before you can publish courses. This usually takes 1–3 business days in a live deployment.
        </p>
        <div className="rounded-xl border border-appborder bg-white p-5 text-left">
          <Row label="Country" value={user.country || ""} />
          <Row label="Teaches" value={user.expertise || ""} />
          <Row label="Credentials submitted" value={user.bio || ""} />
        </div>
      </div>
    );
  }

  if (user.verificationStatus === "REJECTED") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <XCircle size={40} className="mx-auto mb-4 text-danger" />
        <h1 className="mb-2.5 font-display text-xl font-semibold text-ink sm:text-2xl">Your application wasn&rsquo;t approved</h1>
        <p className="text-[15px] leading-relaxed text-inksoft">Reach out to our review team for details, or reapply with more information about your credentials.</p>
      </div>
    );
  }

  const courses = await prisma.course.findMany({ where: { instructorId: user.id }, orderBy: { createdAt: "desc" } });
  const approvedCount = courses.filter((c) => c.status === "APPROVED").length;
  const totalStudents = courses.reduce((s, c) => s + c.studentCount, 0);
  const pendingCount = courses.filter((c) => c.status === "PENDING").length;

  const earningsAgg = await prisma.instructorEarning.aggregate({
    where: { instructorId: user.id },
    _sum: { netAmount: true },
  });
  const totalEarnings = earningsAgg._sum.netAmount || 0;

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-9 sm:px-6 md:grid-cols-[220px_1fr]">
      <aside>
        <div className="mb-1 text-sm font-bold text-inksoft">Hi, {user.name.split(" ")[0]}</div>
        <div className="mt-1.5"><Badge tone="green"><ShieldCheck size={11} /> Verified instructor</Badge></div>
        <nav className="mt-6 flex flex-col gap-1 text-sm font-semibold">
          <Link href="/instructor/dashboard" className="rounded-md bg-cobaltsoft px-3 py-2.5 text-cobaltdark">Overview</Link>
          <Link href="/instructor/courses/new" className="rounded-md px-3 py-2.5 text-ink hover:bg-appbg">Create Course</Link>
          <Link href="/instructor/payouts" className="rounded-md px-3 py-2.5 text-ink hover:bg-appbg">Payouts</Link>
          <Link href="/instructor/grading" className="rounded-md px-3 py-2.5 text-ink hover:bg-appbg">Grade submissions</Link>
        </nav>
      </aside>
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">Teach dashboard</h1>
          <Link href="/instructor/courses/new" className="flex items-center gap-1.5 rounded-lg bg-cobalt px-4 py-2.5 text-sm font-bold text-white">
            <Plus size={15} /> New course
          </Link>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-3.5 sm:grid-cols-4">
          <StatCard icon={<DollarSign size={16} />} label="Total earnings (net)" value={`$${totalEarnings}`} />
          <StatCard icon={<BookOpen size={16} />} label="Published courses" value={approvedCount} />
          <StatCard icon={<Users size={16} />} label="Total students" value={totalStudents} />
          <StatCard icon={<Hourglass size={16} />} label="Awaiting review" value={pendingCount} />
        </div>

        <h2 className="mb-3.5 font-display text-lg font-semibold text-ink">Your courses</h2>
        {courses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-appborder bg-white p-9 text-center">
            <p className="mb-3.5 text-inksoft">You haven&rsquo;t created a course yet.</p>
            <Link href="/instructor/courses/new" className="inline-block rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white">Create your first course</Link>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {courses.map((c) => (
              <div key={c.id} className="flex items-center gap-4 rounded-lg border border-appborder bg-white p-4">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold text-[14.5px] text-ink">{c.title}</div>
                  <div className="text-xs text-inksoft">{c.category} · ${c.price} · {c.studentCount} students</div>
                </div>
                <StatusPill status={c.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-3.5">
      <div className="mb-1 text-xs font-bold uppercase tracking-wide text-inksoft">{label}</div>
      <div className="text-[14.5px] leading-relaxed text-ink">{value}</div>
    </div>
  );
}
function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-appborder bg-white p-4.5">
      <div className="mb-2.5 text-cobalt">{icon}</div>
      <div className="font-display text-2xl font-bold text-ink">{value}</div>
      <div className="text-xs font-semibold text-inksoft">{label}</div>
    </div>
  );
}
