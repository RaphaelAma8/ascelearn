"use client";

import { useFormState, useFormStatus } from "react-dom";
import { gradeSubmission, type GradeFormState } from "@/actions/grading";

const initialState: GradeFormState = {};

function SubmitButton({ isRegrade }: { isRegrade: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-lg bg-cobalt px-4 py-2 text-xs font-bold text-white hover:bg-cobaltdark disabled:opacity-60">
      {pending ? "Saving…" : isRegrade ? "Update grade" : "Submit grade"}
    </button>
  );
}

export function GradeForm({ submissionId, existingGrade, existingFeedback }: { submissionId: string; existingGrade: number | null; existingFeedback: string | null }) {
  const boundAction = gradeSubmission.bind(null, submissionId);
  const [state, formAction] = useFormState(boundAction, initialState);

  return (
    <form action={formAction} className="mt-3 flex flex-col gap-2 border-t border-appborder pt-3">
      <div className="flex items-center gap-2">
        <label className="text-xs font-bold text-ink">
          Grade
          <input
            name="grade" type="number" min={0} max={100} defaultValue={existingGrade ?? ""} placeholder="0-100" required
            className="ml-2 w-20 rounded-md border-[1.5px] border-appborder px-2 py-1 text-xs"
          />
          /100
        </label>
      </div>
      <textarea
        name="feedback"
        defaultValue={existingFeedback ?? ""}
        placeholder="Feedback for the student (optional)"
        className="min-h-[60px] w-full rounded-lg border-[1.5px] border-appborder px-3 py-2 text-xs"
      />
      {state?.error && <div className="rounded-lg bg-dangersoft px-2.5 py-1.5 text-xs font-semibold text-danger">{state.error}</div>}
      {state?.success && <div className="rounded-lg bg-greensoft px-2.5 py-1.5 text-xs font-semibold text-green">Saved — the student has been notified.</div>}
      <SubmitButton isRegrade={existingGrade != null} />
    </form>
  );
}
