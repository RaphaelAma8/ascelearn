import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CourseCard, VerifiedMark } from "@/components/ui";
import { MapPin, Users, BookOpen, Star } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const instructor = await prisma.user.findUnique({ where: { id: params.id } });
  if (!instructor || instructor.role !== "INSTRUCTOR" || instructor.verificationStatus !== "VERIFIED") {
    return { title: "Instructor not found — AsceLearn" };
  }
  const description = instructor.bio
    ? (instructor.bio.length > 155 ? `${instructor.bio.slice(0, 152)}...` : instructor.bio)
    : `${instructor.name} teaches on AsceLearn.`;

  return {
    title: `${instructor.name} — AsceLearn Instructor`,
    description,
    openGraph: { title: instructor.name, description, type: "profile", siteName: "AsceLearn" },
    alternates: { canonical: `/instructors/${instructor.id}` },
  };
}

export default async function InstructorProfilePage({ params }: { params: { id: string } }) {
  const instructor = await prisma.user.findUnique({ where: { id: params.id } });
  if (!instructor || instructor.role !== "INSTRUCTOR" || instructor.verificationStatus !== "VERIFIED") notFound();

  const courses = await prisma.course.findMany({
    where: { instructorId: instructor.id, status: "APPROVED" },
    include: { instructor: true },
    orderBy: { createdAt: "desc" },
  });

  const totalStudents = courses.reduce((sum, c) => sum + c.studentCount, 0);
  const avgRating = courses.length > 0 ? courses.reduce((sum, c) => sum + c.rating, 0) / courses.filter((c) => c.rating > 0).length || 0 : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-full bg-cobaltsoft font-display text-3xl font-bold text-cobaltdark">
          {instructor.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
        </div>
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">{instructor.name}</h1>
            <VerifiedMark />
          </div>
          {instructor.title && <div className="mb-1.5 text-[15px] font-semibold text-cobalt">{instructor.title}</div>}
          <div className="flex items-center gap-1.5 text-sm text-inksoft"><MapPin size={14} /> {instructor.country}</div>
        </div>
      </div>

      <div className="mb-10 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <StatCard icon={<BookOpen size={16} />} value={courses.length} label="Published courses" />
        <StatCard icon={<Users size={16} />} value={totalStudents.toLocaleString()} label="Students taught" />
        <StatCard icon={<Star size={16} />} value={avgRating ? avgRating.toFixed(1) : "—"} label="Average rating" />
        <StatCard icon={<MapPin size={16} />} value={instructor.country || "—"} label="Based in" />
      </div>

      {instructor.bio && (
        <div className="mb-10 max-w-2xl">
          <h2 className="mb-2.5 font-display text-lg font-semibold text-ink">About</h2>
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-inksoft">{instructor.bio}</p>
          {instructor.expertise && (
            <div className="mt-3 text-sm text-inksoft"><span className="font-bold text-ink">Teaches:</span> {instructor.expertise}</div>
          )}
        </div>
      )}

      <h2 className="mb-5 font-display text-lg font-semibold text-ink">Courses by {instructor.name.split(" ")[0]}</h2>
      {courses.length === 0 ? (
        <p className="text-inksoft">No published courses yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((c) => (
            <CourseCard
              key={c.id}
              course={{
                id: c.id, title: c.title, country: c.country, category: c.category, level: c.level,
                rating: c.rating, reviewCount: c.reviewCount, price: c.price, spine: c.spine, instructorName: c.instructor.name,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string | number; label: string }) {
  return (
    <div className="rounded-xl border border-appborder bg-white p-4">
      <div className="mb-2 text-cobalt">{icon}</div>
      <div className="font-display text-xl font-bold text-ink">{value}</div>
      <div className="text-xs font-semibold text-inksoft">{label}</div>
    </div>
  );
}
