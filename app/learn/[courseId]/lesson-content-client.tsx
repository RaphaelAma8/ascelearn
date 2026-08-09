"use client";

import { useState, useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { markLessonComplete, submitQuizAttempt, submitAssignment } from "@/actions/learning";
import { PrimaryButton, GhostButton } from "@/components/ui";
import { CheckCircle2, Circle, Clock, Upload, FileText } from "lucide-react";

type Option = { id: string; text: string };
type Question = { id: string; type: string; text: string; options: Option[] };
type Quiz = { id: string; passingScore: number; questions: Question[] };
type Assignment = { id: string; instructions: string; allowedFileTypes: string[] };

function toEmbedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function LessonContent({
  courseId, lesson, isCompleted, quiz, lastAttempt, assignment, lastSubmission,
}: {
  courseId: string;
  lesson: { id: string; title: string; type: string; contentUrl: string | null; textContent: string | null };
  isCompleted: boolean;
  quiz: Quiz | null;
  lastAttempt: { score: number; passed: boolean } | null;
  assignment: Assignment | null;
  lastSubmission: { submittedAt: string; grade: number | null; feedback: string | null } | null;
}) {
  const router = useRouter();
  const boundMarkComplete = markLessonComplete.bind(null, lesson.id);
  const [markState, markFormAction] = useFormState(boundMarkComplete, {});

  return (
    <main className="min-h-[calc(100vh-65px)] bg-appbg px-4 py-7 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex items-center gap-2.5">
          {isCompleted ? <CheckCircle2 size={18} className="text-green" /> : <Circle size={18} className="text-inksoft" />}
          <h1 className="font-display text-2xl font-semibold text-ink">{lesson.title}</h1>
        </div>

        {lesson.type === "VIDEO" && <VideoBlock url={lesson.contentUrl} />}
        {lesson.type === "TEXT" && <TextBlock content={lesson.textContent} />}
        {lesson.type === "QUIZ" && quiz && <QuizBlock quiz={quiz} lastAttempt={lastAttempt} onGraded={() => router.refresh()} />}
        {lesson.type === "ASSIGNMENT" && assignment && <AssignmentBlock assignment={assignment} lastSubmission={lastSubmission} />}

        {(lesson.type === "VIDEO" || lesson.type === "TEXT") && (
          <div className="mt-7">
            {isCompleted ? (
              <GhostButton disabled>
                <CheckCircle2 size={15} className="text-green" /> Completed
              </GhostButton>
            ) : (
              <form action={markFormAction}>
                <PrimaryButton type="submit">Mark as complete</PrimaryButton>
                {markState?.error && (
                  <div className="mt-2.5 rounded-lg bg-dangersoft px-3 py-2 text-sm font-semibold text-danger">{markState.error}</div>
                )}
              </form>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function VideoBlock({ url }: { url: string | null }) {
  if (!url) return <EmptyContent label="No video has been added to this lesson yet." />;
  const embed = toEmbedUrl(url);
  return (
    <div className="overflow-hidden rounded-xl border border-appborder bg-black">
      {embed ? (
        <div className="aspect-video">
          <iframe src={embed} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title="Lesson video" />
        </div>
      ) : (
        <video controls className="aspect-video w-full" src={url}>
          Your browser doesn&rsquo;t support embedded video.{" "}
          <a href={url} className="text-white underline">Open the video directly</a>.
        </video>
      )}
    </div>
  );
}

function TextBlock({ content }: { content: string | null }) {
  if (!content) return <EmptyContent label="No content has been added to this lesson yet." />;
  return (
    <div className="rounded-xl border border-appborder bg-white p-6">
      <div className="whitespace-pre-wrap text-[15px] leading-relaxed text-ink">{content}</div>
    </div>
  );
}

function EmptyContent({ label }: { label: string }) {
  return <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center text-inksoft">{label}</div>;
}

function QuizBlock({ quiz, lastAttempt, onGraded }: { quiz: Quiz; lastAttempt: { score: number; passed: boolean } | null; onGraded: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean; correctCount: number; totalQuestions: number } | null>(null);
  const [isPending, startTransition] = useTransition();

  function toggleOption(questionId: string, optionId: string, multi: boolean) {
    setAnswers((prev) => {
      const current = prev[questionId] || [];
      if (multi) {
        return { ...prev, [questionId]: current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId] };
      }
      return { ...prev, [questionId]: [optionId] };
    });
  }

  function setShortAnswer(questionId: string, text: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: [text] }));
  }

  function handleSubmit() {
    startTransition(async () => {
      const res = await submitQuizAttempt(quiz.id, answers);
      setResult(res);
      onGraded();
    });
  }

  const showResultBanner = result || lastAttempt;

  return (
    <div className="rounded-xl border border-appborder bg-white p-6">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-inksoft">
          <Clock size={14} /> Passing score: {quiz.passingScore}%
        </div>
        {showResultBanner && (
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${(result?.passed ?? lastAttempt?.passed) ? "bg-greensoft text-green" : "bg-dangersoft text-danger"}`}>
            {(result?.passed ?? lastAttempt?.passed) ? "Passed" : "Not passed yet"} · {result?.score ?? lastAttempt?.score}%
          </span>
        )}
      </div>

      <div className="flex flex-col gap-6">
        {quiz.questions.map((q, qi) => (
          <div key={q.id}>
            <div className="mb-2.5 text-[14.5px] font-bold text-ink">{qi + 1}. {q.text}</div>
            {q.type === "SHORT_ANSWER" ? (
              <input
                onChange={(e) => setShortAnswer(q.id, e.target.value)}
                placeholder="Type your answer"
                className="w-full rounded-lg border-[1.5px] border-appborder px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt"
              />
            ) : (
              <div className="flex flex-col gap-2">
                {q.options.map((o) => {
                  const multi = q.type === "MULTIPLE_SELECT";
                  const checked = (answers[q.id] || []).includes(o.id);
                  return (
                    <label key={o.id} className={`flex cursor-pointer items-center gap-2.5 rounded-lg border-[1.5px] px-3 py-2.5 text-sm ${checked ? "border-cobalt bg-cobaltsoft" : "border-appborder"}`}>
                      <input type={multi ? "checkbox" : "radio"} name={q.id} checked={checked} onChange={() => toggleOption(q.id, o.id, multi)} className="accent-cobalt" />
                      {o.text}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6">
        <PrimaryButton onClick={handleSubmit} disabled={isPending}>{isPending ? "Grading…" : "Submit quiz"}</PrimaryButton>
      </div>
    </div>
  );
}

function AssignmentBlock({ assignment, lastSubmission }: { assignment: Assignment; lastSubmission: { submittedAt: string; grade: number | null; feedback: string | null } | null }) {
  const boundSubmit = submitAssignment.bind(null, assignment.id);
  const [state, formAction] = useFormState(boundSubmit, {});

  return (
    <div className="rounded-xl border border-appborder bg-white p-6">
      <div className="mb-5 whitespace-pre-wrap text-[14.5px] leading-relaxed text-ink">{assignment.instructions}</div>

      {lastSubmission && (
        <div className="mb-5 rounded-lg bg-cobaltsoft p-3.5 text-sm">
          <div className="flex items-center gap-2 font-bold text-cobaltdark"><FileText size={14} /> Submitted {new Date(lastSubmission.submittedAt).toLocaleDateString()}</div>
          {lastSubmission.grade != null ? (
            <div className="mt-1.5 text-ink">Grade: <span className="font-bold">{lastSubmission.grade}/100</span>{lastSubmission.feedback && ` — ${lastSubmission.feedback}`}</div>
          ) : (
            <div className="mt-1.5 text-inksoft">Awaiting instructor feedback.</div>
          )}
        </div>
      )}

      <form action={formAction}>
        <label className="mb-3 block text-sm font-semibold text-ink">
          Text answer (optional if attaching a file)
          <textarea name="textAnswer" className="mt-1.5 block w-full min-h-[100px] rounded-lg border-[1.5px] border-appborder px-3 py-2.5 text-sm" />
        </label>
        <label className="mb-4 block text-sm font-semibold text-ink">
          Attach a file (optional) — accepted: {assignment.allowedFileTypes.join(", ")}
          <input type="file" name="file" className="mt-1.5 block w-full text-sm" />
        </label>
        {state?.error && <div className="mb-3.5 rounded-lg bg-dangersoft px-3 py-2.5 text-sm font-semibold text-danger">{state.error}</div>}
        <SubmitButton hasSubmission={!!lastSubmission} />
      </form>
    </div>
  );
}

function SubmitButton({ hasSubmission }: { hasSubmission: boolean }) {
  const { pending } = useFormStatus();
  return (
    <PrimaryButton type="submit" disabled={pending}>
      <Upload size={14} /> {pending ? "Submitting…" : hasSubmission ? "Submit again" : "Submit assignment"}
    </PrimaryButton>
  );
}
