import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Thumb, CourseCard } from "@/components/ui";
import { BookOpen, Clock, Award, ChevronRight, Heart, ExternalLink } from "lucide-react";
import { SPINE_COLORS } from "@/lib/constants";
import { getRecommendedForStudent } from "@/lib/recommendations";

export const dynamic = "force-dynamic";

function ProgressRing({ pct }: { pct: number }) {
  const size = 46, r = (size - 6) / 2, circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="flex-shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E1E6F0" strokeWidth="4" />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1E8A5C" strokeWidth="4" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={circ - (circ * pct) / 100}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="800" fill="#0F1B33">{pct}%</text>
    </svg>
  );
}

export default async function StudentDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session!.user;

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: user.id },
    include: { course: { include: { instructor: true } } },
    orderBy: { enrolledAt: "desc" },
  });

  const certificates = await prisma.certificate.findMany({
    where: { enrollment: { studentId: user.id } },
    include: { enrollment: { include: { course: true } } },
    orderBy: { issuedAt: "desc" },
  });

  const wishlistCount = await prisma.wishlistItem.count({ where: { studentId: user.id } });

  const recommended = await getRecommendedForStudent(user.id);

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-9 sm:px-6 md:grid-cols-[220px_1fr]">
      <aside>
        <div className="mb-3.5 text-sm font-bold text-inksoft">Hi, {user.name?.split(" ")[0]}</div>
      </aside>
      <div>
        <h1 className="mb-5 font-display text-2xl font-semibold text-ink sm:text-3xl">Welcome back, {user.name?.split(" ")[0]}</h1>

        <div className="mb-8 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <StatCard icon={<BookOpen size={16} />} label="Courses in progress" value={enrollments.length} />
          <StatCard icon={<Clock size={16} />} label="Hours learned" value={enrollments.length * 4} />
          <StatCard icon={<Award size={16} />} label="Certificates earned" value={certificates.length} />
        </div>

        <div className="mb-8 flex items-center justify-between rounded-xl border border-appborder bg-white p-4">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
            <Heart size={16} className="text-danger" /> {wishlistCount} course{wishlistCount !== 1 ? "s" : ""} saved to your wishlist
          </div>
          <Link href="/student/wishlist" className="text-sm font-bold text-cobalt">View wishlist →</Link>
        </div>

        <h2 className="mb-3.5 font-display text-lg font-semibold text-ink">Continue learning</h2>
        {enrollments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
            <BookOpen size={28} className="mx-auto mb-2.5 text-inksoft" />
            <p className="mb-1 font-bold text-ink">No courses yet</p>
            <p className="mb-4 text-sm text-inksoft">Enroll in a course to see it here.</p>
            <Link href="/courses" className="inline-block rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white">Browse courses</Link>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {enrollments.map((e) => (
              <Link
                key={e.id}
                href={`/learn/${e.course.id}`}
                className="flex items-center gap-4 rounded-lg border-l-4 bg-white p-3.5 hover:bg-appbg"
                style={{ borderLeftColor: SPINE_COLORS[e.course.spine % SPINE_COLORS.length] }}
              >
                <ProgressRing pct={e.progress} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold text-[14.5px] text-ink">{e.course.title}</div>
                  <div className="truncate text-xs text-inksoft">{e.course.instructor.name} · {e.course.country}</div>
                </div>
                <ChevronRight size={18} className="flex-shrink-0 text-inksoft" />
              </Link>
            ))}
          </div>
        )}

        {certificates.length > 0 && (
          <>
            <h2 className="mb-3.5 mt-9 font-display text-lg font-semibold text-ink">Your certificates</h2>
            <div className="flex flex-col gap-2">
              {certificates.map((c) => (
                <Link
                  key={c.id}
                  href={`/certificate/${c.certificateCode}`}
                  target="_blank"
                  className="flex items-center gap-3.5 rounded-lg border border-appborder bg-white p-4 hover:bg-appbg"
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-goldsoft">
                    <Award size={18} className="text-golddark" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-[14.5px] text-ink">{c.enrollment.course.title}</div>
                    <div className="text-xs text-inksoft">Issued {c.issuedAt.toLocaleDateString()} · {c.certificateCode}</div>
                  </div>
                  <ExternalLink size={16} className="flex-shrink-0 text-inksoft" />
                </Link>
              ))}
            </div>
          </>
        )}

        {recommended.length > 0 && (
          <>
            <h2 className="mb-3.5 mt-9 font-display text-lg font-semibold text-ink">Recommended for you</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recommended.map((c) => <CourseCard key={c.id} course={c} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-appborder bg-white p-4.5">
      <div className="mb-2.5 text-cobalt">{icon}</div>
      <div className="font-display text-2xl font-bold text-ink">{value}</div>
      <div className="text-xs font-semibold text-inksoft">{label}</div>
    </div>
  );
}
