import { prisma } from "@/lib/prisma";
import { hideReview, unhideReview } from "@/actions/reviews";
import { Badge, PrimaryButton, GhostButton } from "@/components/ui";
import { Star } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    include: { student: true, course: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-9 sm:px-6">
      <h1 className="mb-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Review moderation</h1>
      <p className="mb-7 text-inksoft">Hiding a review removes it from the course page and recalculates the course's rating.</p>

      {reviews.length === 0 ? (
        <p className="text-inksoft">No reviews yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map((r) => (
            <div key={r.id} className={`rounded-xl border bg-white p-5 ${r.isHidden ? "border-dangersoft opacity-70" : "border-appborder"}`}>
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-ink">{r.student.name} <span className="font-normal text-inksoft">on</span> {r.course.title}</div>
                  <div className="mt-1 flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} className={r.rating >= n ? "fill-gold text-gold" : "text-appborder"} />)}
                  </div>
                </div>
                {r.isHidden && <Badge tone="danger">Hidden</Badge>}
              </div>
              {r.comment && <p className="mb-3 text-sm leading-relaxed text-ink">{r.comment}</p>}
              <div className="flex gap-2.5">
                {r.isHidden ? (
                  <form action={unhideReview.bind(null, r.id)}>
                    <PrimaryButton type="submit">Unhide</PrimaryButton>
                  </form>
                ) : (
                  <form action={hideReview.bind(null, r.id)}>
                    <GhostButton danger type="submit">Hide</GhostButton>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
