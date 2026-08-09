"use client";

import { useFormState, useFormStatus } from "react-dom";
import { postQuestion, postReply, reportDiscussion, type DiscussionFormState } from "@/actions/discussions";
import { MessageSquare, Flag, CornerDownRight } from "lucide-react";

type Reply = { id: string; body: string; createdAt: string; authorName: string; isInstructor: boolean };
type Question = { id: string; body: string; createdAt: string; authorName: string; replies: Reply[] };

const initialState: DiscussionFormState = {};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-lg bg-cobalt px-4 py-2 text-xs font-bold text-white hover:bg-cobaltdark disabled:opacity-60">
      {pending ? "Posting…" : label}
    </button>
  );
}

function AskQuestionForm({ courseId }: { courseId: string }) {
  const boundAction = postQuestion.bind(null, courseId);
  const [state, formAction] = useFormState(boundAction, initialState);
  return (
    <form action={formAction} className="mb-6 rounded-xl border border-appborder bg-white p-4">
      <textarea
        name="body"
        placeholder="Ask the instructor a question about this course…"
        className="mb-2.5 min-h-[70px] w-full rounded-lg border-[1.5px] border-appborder px-3 py-2.5 text-sm"
      />
      {state?.error && <div className="mb-2.5 rounded-lg bg-dangersoft px-3 py-2 text-sm font-semibold text-danger">{state.error}</div>}
      <SubmitButton label="Post question" />
    </form>
  );
}

function ReplyForm({ discussionId }: { discussionId: string }) {
  const boundAction = postReply.bind(null, discussionId);
  const [state, formAction] = useFormState(boundAction, initialState);
  return (
    <form action={formAction} className="mt-2.5 flex flex-col gap-2">
      <textarea name="body" placeholder="Write a reply…" className="min-h-[60px] w-full rounded-lg border-[1.5px] border-appborder px-3 py-2 text-xs" />
      {state?.error && <div className="rounded-lg bg-dangersoft px-2.5 py-1.5 text-xs font-semibold text-danger">{state.error}</div>}
      <SubmitButton label="Reply" />
    </form>
  );
}

function QuestionCard({ q }: { q: Question }) {
  return (
    <div id={`discussion-${q.id}`} className="rounded-xl border border-appborder bg-white p-4">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-sm font-bold text-ink">{q.authorName}</span>
        <form action={reportDiscussion.bind(null, q.id)}>
          <button type="submit" aria-label="Report this post" className="text-inksoft hover:text-danger">
            <Flag size={13} />
          </button>
        </form>
      </div>
      <p className="mb-2 text-sm leading-relaxed text-ink">{q.body}</p>
      <div className="mb-2 text-xs text-inksoft">{new Date(q.createdAt).toLocaleDateString()}</div>

      {q.replies.length > 0 && (
        <div className="mb-2 flex flex-col gap-2.5 border-l-2 border-appborder pl-3.5">
          {q.replies.map((r) => (
            <div key={r.id}>
              <div className="flex items-center gap-1.5">
                <CornerDownRight size={12} className="text-inksoft" />
                <span className="text-xs font-bold text-ink">{r.authorName}</span>
                {r.isInstructor && <span className="rounded-full bg-cobaltsoft px-1.5 py-0.5 text-[10px] font-bold text-cobaltdark">Instructor</span>}
              </div>
              <p className="ml-4.5 text-xs leading-relaxed text-ink">{r.body}</p>
            </div>
          ))}
        </div>
      )}

      <details className="mt-1">
        <summary className="cursor-pointer text-xs font-bold text-cobalt">Reply</summary>
        <ReplyForm discussionId={q.id} />
      </details>
    </div>
  );
}

export function DiscussionSection({ courseId, questions, canPost }: { courseId: string; questions: Question[]; canPost: boolean }) {
  return (
    <section className="border-t border-appborder py-8">
      <h2 className="mb-5 flex items-center gap-2 font-display text-xl font-semibold text-ink">
        <MessageSquare size={19} /> Questions & discussion
      </h2>
      {canPost && <AskQuestionForm courseId={courseId} />}
      {questions.length === 0 ? (
        <p className="text-inksoft">No questions yet — be the first to ask.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {questions.map((q) => <QuestionCard key={q.id} q={q} />)}
        </div>
      )}
    </section>
  );
}
