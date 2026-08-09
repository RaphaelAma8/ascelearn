import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CourseCard } from "@/components/ui";
import { CATEGORIES } from "@/lib/constants";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SortSelect } from "./sort-select";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const SORT_MAP: Record<string, Prisma.CourseOrderByWithRelationInput> = {
  newest: { createdAt: "desc" },
  popular: { studentCount: "desc" },
  rating: { rating: "desc" },
  price_low: { price: "asc" },
  price_high: { price: "desc" },
};

export default async function CoursesPage({ searchParams }: { searchParams: { category?: string; q?: string; sort?: string } }) {
  const category = searchParams.category || "All";
  const q = searchParams.q || "";
  const sort = searchParams.sort && SORT_MAP[searchParams.sort] ? searchParams.sort : "newest";
  const session = await getServerSession(authOptions);

  const courses = await prisma.course.findMany({
    where: {
      status: "APPROVED",
      ...(category !== "All" ? { category } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { country: { contains: q, mode: "insensitive" } },
              { instructor: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    include: { instructor: true },
    orderBy: SORT_MAP[sort],
  });

  let enrolledIds = new Set<string>();
  if (session?.user?.role === "STUDENT") {
    const enrollments = await prisma.enrollment.findMany({ where: { studentId: session.user.id }, select: { courseId: true } });
    enrolledIds = new Set(enrollments.map((e) => e.courseId));
  }

  const cardCourses = courses.map((c) => ({
    id: c.id, title: c.title, country: c.country, category: c.category, level: c.level,
    rating: c.rating, reviewCount: c.reviewCount, price: c.price, spine: c.spine,
    instructorName: c.instructor.name,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink">Browse courses</h1>
      <div className="mt-1 mb-6 flex items-center justify-between">
        <p className="text-inksoft">{cardCourses.length} course{cardCourses.length !== 1 ? "s" : ""} found</p>
        <SortSelect current={sort} />
      </div>

      <div className="mb-7 flex flex-wrap gap-2.5">
        {["All", ...CATEGORIES].map((c) => (
          <Link
            key={c}
            href={`/courses?category=${encodeURIComponent(c)}${q ? `&q=${encodeURIComponent(q)}` : ""}${sort !== "newest" ? `&sort=${sort}` : ""}`}
            className={`rounded-full border-[1.5px] px-4 py-2 text-sm font-bold ${
              category === c ? "border-cobalt bg-cobalt text-white" : "border-appborder bg-white text-ink"
            }`}
          >
            {c}
          </Link>
        ))}
      </div>

      {cardCourses.length === 0 ? (
        <div className="py-16 text-center text-inksoft">
          <p className="mb-1.5 font-bold text-ink">No courses match that search</p>
          <p>Try a different keyword or clear the category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cardCourses.map((c) => <CourseCard key={c.id} course={c} enrolled={enrolledIds.has(c.id)} />)}
        </div>
      )}
    </div>
  );
}
