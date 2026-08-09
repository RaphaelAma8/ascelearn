import { prisma } from "@/lib/prisma";

/**
 * Rules-based recommendations (spec section 32): start simple, structure it so
 * a real ML-based engine can replace the internals later without changing the
 * call sites below. Every function here returns plain course rows -- swapping
 * "most popular in category" for "collaborative filtering" is a change
 * entirely inside this file.
 */

export type RecommendedCourse = {
  id: string; title: string; country: string; category: string; level: string;
  rating: number; reviewCount: number; price: number; spine: number; instructorName: string;
};

function toCard(c: any): RecommendedCourse {
  return {
    id: c.id, title: c.title, country: c.country, category: c.category, level: c.level,
    rating: c.rating, reviewCount: c.reviewCount, price: c.price, spine: c.spine,
    instructorName: c.instructor.name,
  };
}

/** "Related courses" on a course detail page: same category, excluding the current course. */
export async function getRelatedCourses(courseId: string, category: string, limit = 4): Promise<RecommendedCourse[]> {
  const courses = await prisma.course.findMany({
    where: { status: "APPROVED", category, id: { not: courseId } },
    include: { instructor: true },
    orderBy: [{ rating: "desc" }, { studentCount: "desc" }],
    take: limit,
  });
  return courses.map(toCard);
}

/**
 * "Recommended for you" on the student dashboard: infer the student's most
 * common category from their enrollments, recommend approved courses in that
 * category they haven't already taken. Falls back to platform-wide popularity
 * for students with no enrollment history yet (the classic cold-start case).
 */
export async function getRecommendedForStudent(studentId: string, limit = 4): Promise<RecommendedCourse[]> {
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId },
    include: { course: { select: { category: true } } },
  });

  const enrolledCourseIds = enrollments.map((e) => e.courseId);
  const categoryCounts = new Map<string, number>();
  for (const e of enrollments) {
    categoryCounts.set(e.course.category, (categoryCounts.get(e.course.category) || 0) + 1);
  }

  const topCategory = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

  if (topCategory) {
    const inCategory = await prisma.course.findMany({
      where: { status: "APPROVED", category: topCategory, id: { notIn: enrolledCourseIds } },
      include: { instructor: true },
      orderBy: [{ rating: "desc" }, { studentCount: "desc" }],
      take: limit,
    });
    if (inCategory.length > 0) return inCategory.map(toCard);
  }

  // Cold start: no enrollments yet, or the top category had nothing left to recommend
  const popular = await prisma.course.findMany({
    where: { status: "APPROVED", id: { notIn: enrolledCourseIds } },
    include: { instructor: true },
    orderBy: [{ studentCount: "desc" }, { rating: "desc" }],
    take: limit,
  });
  return popular.map(toCard);
}
