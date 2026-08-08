"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Star } from "lucide-react";
import { submitReview } from "@/actions/reviews";

type ReviewItem = { id: string; rating: number; comment: string | null; createdAt: string; studentName: string };

function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          aria-label={`${n} star${n !== 1 ? "s" : ""}`}
          className="focus:outline-none"
        >
          <Star size={26} className={(hover || value) >= n ? "fill-gold text-gold" : "text-appborder"} />
        </button>
      ))}
    </div>
  );
}

function SubmitButton({ hasReview }: { hasReview: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-lg bg-cobalt px-5 py-2.5 text-sm font-bold text-white hover:bg-cobaltdark disabled:opacity-60">
      {pending ? "Saving…" : hasReview ? "Update review" : "Submit review"}
    </button>
  );
}

function ReviewForm({ courseId, existingRating, existingComment }: { courseId: string; existingRating: number; existingComment: string }) {
  const boundSubmit = submitReview.bind(null, courseId);
  const [state, formAction] = useFormState(boundSubmit, {});
  const [rating, setRating] = useState(existingRating);

  return (
    <form action={formAction} className="mb-8 rounded-xl border border-appborder bg-white p-5">
      <div className="mb-3 text-sm font-bold text-ink">{existingRating ? "Update your review" : "Leave a review"}</div>
      <input type="hidden" name="rating" value={rating} />
      <div className="mb-3">
        <StarInput value={rating} onChange={setRating} />
      </div>
      <textarea
        name="comment"
        defaultValue={existingComment}
        placeholder="What did you think of this course? (optional)"
        className="mb-3 min-h-[80px] w-full rounded-lg border-[1.5px] border-appborder px-3 py-2.5 text-sm"
      />
      {state?.error && <div className="mb-3 rounded-lg bg-dangersoft px-3 py-2 text-sm font-semibold text-danger">{state.error}</div>}
      {state?.success && <div className="mb-3 rounded-lg bg-greensoft px-3 py-2 text-sm font-semibold text-green">Thanks — your review is live.</div>}
      <SubmitButton hasReview={!!existingRating} />
    </form>
  );
}

export function ReviewsSection({
  courseId, canReview, existingRating, existingComment, reviews,
}: {
  courseId: string;
  canReview: boolean;
  existingRating: number;
  existingComment: string;
  reviews: ReviewItem[];
}) {
  return (
    <section className="border-t border-appborder py-8">
      <h2 className="mb-5 font-display text-xl font-semibold text-ink">Student reviews</h2>

      {canReview && <ReviewForm courseId={courseId} existingRating={existingRating} existingComment={existingComment} />}

      {reviews.length === 0 ? (
        <p className="text-inksoft">No reviews yet — be the first to leave one.</p>
      ) : (
        <div className="flex flex-col gap-5">
          {reviews.map((r) => (
            <div key={r.id} className="border-b border-appborder pb-5 last:border-0">
              <div className="mb-1.5 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cobaltsoft text-xs font-bold text-cobaltdark">
                  {r.studentName.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-bold text-ink">{r.studentName}</span>
                <span className="text-xs text-inksoft">· {new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="mb-1.5 flex gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} className={r.rating >= n ? "fill-gold text-gold" : "text-appborder"} />)}
              </div>
              {r.comment && <p className="text-sm leading-relaxed text-ink">{r.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
