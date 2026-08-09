import { prisma } from "@/lib/prisma";

/**
 * Recomputes a course's average rating and review count from visible
 * (non-hidden) reviews. Deliberately NOT in actions/reviews.ts: any exported
 * function in a "use server" file becomes independently callable as its own
 * server action regardless of whether other code imports it, and this
 * function has no auth check of its own (it doesn't need one -- it just
 * recomputes a derived value from real rows, callers are what need
 * authorization). Living in a plain module means it simply can't be invoked
 * directly from the client at all.
 */
export async function recalcCourseRating(courseId: string) {
  const agg = await prisma.review.aggregate({
    where: { courseId, isHidden: false },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.course.update({
    where: { id: courseId },
    data: {
      rating: agg._avg.rating ? Math.round(agg._avg.rating * 10) / 10 : 0,
      reviewCount: agg._count.rating,
    },
  });
}
