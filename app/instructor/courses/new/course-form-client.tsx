"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCourse } from "@/actions/courses";
import { Field, TextAreaField, SelectField, PrimaryButton, GhostButton } from "@/components/ui";
import { CATEGORIES } from "@/lib/constants";
import { Plus, Trash2, UploadCloud, PlayCircle, FileText, HelpCircle, ClipboardList } from "lucide-react";

type QuestionDraft = { type: "MULTIPLE_CHOICE" | "MULTIPLE_SELECT" | "TRUE_FALSE" | "SHORT_ANSWER"; text: string; options: { text: string; isCorrect: boolean }[] };
type LessonDraft = {
  title: string;
  type: "VIDEO" | "TEXT" | "QUIZ" | "ASSIGNMENT";
  videoUrl: string;
  textContent: string;
  quizPassingScore: number;
  questions: QuestionDraft[];
  assignmentInstructions: string;
  allowedFileTypes: string;
};
type SectionDraft = { title: string; lessons: LessonDraft[] };

const LESSON_TYPE_ICON = { VIDEO: <PlayCircle size={13} />, TEXT: <FileText size={13} />, QUIZ: <HelpCircle size={13} />, ASSIGNMENT: <ClipboardList size={13} /> };

function newLesson(): LessonDraft {
  return { title: "", type: "VIDEO", videoUrl: "", textContent: "", quizPassingScore: 70, questions: [], assignmentInstructions: "", allowedFileTypes: "pdf, doc, docx, zip" };
}
function newQuestion(type: QuestionDraft["type"] = "MULTIPLE_CHOICE"): QuestionDraft {
  if (type === "TRUE_FALSE") return { type, text: "", options: [{ text: "True", isCorrect: true }, { text: "False", isCorrect: false }] };
  if (type === "SHORT_ANSWER") return { type, text: "", options: [{ text: "", isCorrect: true }] };
  return { type, text: "", options: [{ text: "", isCorrect: true }, { text: "", isCorrect: false }] };
}

export function CreateCourseForm() {
  const router = useRouter();
  const [sections, setSections] = useState<SectionDraft[]>([{ title: "Section 1", lessons: [newLesson()] }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateSection = (si: number, patch: Partial<SectionDraft>) => setSections(sections.map((s, i) => (i === si ? { ...s, ...patch } : s)));
  const addSection = () => setSections([...sections, { title: `Section ${sections.length + 1}`, lessons: [newLesson()] }]);
  const removeSection = (si: number) => setSections(sections.filter((_, i) => i !== si));

  const updateLesson = (si: number, li: number, patch: Partial<LessonDraft>) =>
    setSections(sections.map((s, i) => (i === si ? { ...s, lessons: s.lessons.map((l, j) => (j === li ? { ...l, ...patch } : l)) } : s)));
  const addLesson = (si: number) => setSections(sections.map((s, i) => (i === si ? { ...s, lessons: [...s.lessons, newLesson()] } : s)));
  const removeLesson = (si: number, li: number) => setSections(sections.map((s, i) => (i === si ? { ...s, lessons: s.lessons.filter((_, j) => j !== li) } : s)));

  async function handleSubmit(formData: FormData) {
    setError("");
    for (const s of sections) {
      for (const l of s.lessons) {
        if (l.type === "QUIZ" && l.title && l.questions.length === 0) {
          setError(`"${l.title}" is a quiz lesson with no questions. Add at least one question or change its type.`);
          return;
        }
      }
    }

    setSubmitting(true);
    const payload = sections
      .filter((s) => s.title && s.lessons.some((l) => l.title))
      .map((s) => ({
        title: s.title,
        lessons: s.lessons
          .filter((l) => l.title)
          .map((l) => ({
            title: l.title,
            type: l.type,
            videoUrl: l.videoUrl,
            textContent: l.textContent,
            quiz: l.type === "QUIZ" ? { passingScore: l.quizPassingScore, questions: l.questions.filter((q) => q.text) } : undefined,
            assignment:
              l.type === "ASSIGNMENT"
                ? { instructions: l.assignmentInstructions, allowedFileTypes: l.allowedFileTypes.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) }
                : undefined,
          })),
      }));
    formData.set("sectionsJson", JSON.stringify(payload));
    await createCourse(formData);
  }

  return (
    <form action={handleSubmit} className="max-w-3xl rounded-2xl border border-appborder bg-white p-6 sm:p-7">
      <h2 className="mb-5 font-display text-xl font-semibold text-ink">New course</h2>
      <Field label="Course title" name="title" placeholder="e.g. Mobile App Development with Flutter" required />
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <SelectField label="Category" name="category" required>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </SelectField>
        <SelectField label="Level" name="level">
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </SelectField>
        <Field label="Price (USD, max $50)" name="price" type="number" min={0} max={50} placeholder="29" required />
      </div>
      <TextAreaField label="Description" name="description" placeholder="What is this course about, and who is it for?" required />
      <TextAreaField label="Learning outcomes (one per line)" name="outcomes" placeholder={"Build a REST API from scratch\nDeploy an app to production"} />

      <div className="mb-2.5 mt-2 text-sm font-semibold text-ink">Curriculum</div>
      {sections.map((section, si) => (
        <div key={si} className="mb-3.5 rounded-lg border border-appborder p-4">
          <div className="mb-3 flex gap-2">
            <input value={section.title} onChange={(e) => updateSection(si, { title: e.target.value })} className="flex-1 rounded-md border-[1.5px] border-appborder px-2.5 py-2 text-sm font-bold" />
            {sections.length > 1 && (
              <button type="button" onClick={() => removeSection(si)} className="flex h-9 w-9 items-center justify-center rounded-md border border-appborder text-inksoft hover:border-danger hover:text-danger" aria-label="Remove section">
                <Trash2 size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {section.lessons.map((lesson, li) => (
              <LessonEditor
                key={li}
                lesson={lesson}
                onChange={(patch) => updateLesson(si, li, patch)}
                onRemove={section.lessons.length > 1 ? () => removeLesson(si, li) : undefined}
              />
            ))}
          </div>

          <button type="button" onClick={() => addLesson(si)} className="mt-3 flex items-center gap-1 text-xs font-bold text-cobalt">
            <Plus size={13} /> Add lesson
          </button>
        </div>
      ))}
      <button type="button" onClick={addSection} className="mb-5 flex items-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-appborder px-3.5 py-2 text-sm font-bold text-inksoft">
        <Plus size={14} /> Add section
      </button>

      {error && <div className="mb-4 rounded-lg bg-dangersoft px-3.5 py-2.5 text-sm font-semibold text-danger">{error}</div>}

      <div className="flex gap-2.5">
        <PrimaryButton type="submit" disabled={submitting}>
          <UploadCloud size={15} /> {submitting ? "Submitting…" : "Submit for review"}
        </PrimaryButton>
        <GhostButton type="button" onClick={() => router.push("/instructor/dashboard")}>Cancel</GhostButton>
      </div>
    </form>
  );
}

function LessonEditor({ lesson, onChange, onRemove }: { lesson: LessonDraft; onChange: (patch: Partial<LessonDraft>) => void; onRemove?: () => void }) {
  return (
    <div className="rounded-lg border border-appborder bg-appbg p-3.5">
      <div className="mb-2.5 flex gap-2">
        <input value={lesson.title} onChange={(e) => onChange({ title: e.target.value })} placeholder="Lesson title" className="flex-1 rounded-md border-[1.5px] border-appborder bg-white px-2.5 py-2 text-[13.5px] font-semibold" />
        <select value={lesson.type} onChange={(e) => onChange({ type: e.target.value as LessonDraft["type"] })} className="rounded-md border-[1.5px] border-appborder bg-white px-2 py-2 text-xs font-bold">
          <option value="VIDEO">Video</option>
          <option value="TEXT">Text</option>
          <option value="QUIZ">Quiz</option>
          <option value="ASSIGNMENT">Assignment</option>
        </select>
        {onRemove && (
          <button type="button" onClick={onRemove} className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md border border-appborder bg-white text-inksoft hover:border-danger hover:text-danger" aria-label="Remove lesson">
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-inksoft">
        {LESSON_TYPE_ICON[lesson.type]} {lesson.type.toLowerCase()} lesson
      </div>

      {lesson.type === "VIDEO" && (
        <input
          value={lesson.videoUrl}
          onChange={(e) => onChange({ videoUrl: e.target.value })}
          placeholder="Video URL (YouTube, Vimeo, or direct .mp4 link)"
          className="w-full rounded-md border-[1.5px] border-appborder bg-white px-2.5 py-2 text-[13px]"
        />
      )}

      {lesson.type === "TEXT" && (
        <textarea
          value={lesson.textContent}
          onChange={(e) => onChange({ textContent: e.target.value })}
          placeholder="Lesson content"
          className="min-h-[80px] w-full rounded-md border-[1.5px] border-appborder bg-white px-2.5 py-2 text-[13px]"
        />
      )}

      {lesson.type === "ASSIGNMENT" && (
        <div className="flex flex-col gap-2">
          <textarea
            value={lesson.assignmentInstructions}
            onChange={(e) => onChange({ assignmentInstructions: e.target.value })}
            placeholder="Assignment instructions"
            className="min-h-[70px] w-full rounded-md border-[1.5px] border-appborder bg-white px-2.5 py-2 text-[13px]"
          />
          <input
            value={lesson.allowedFileTypes}
            onChange={(e) => onChange({ allowedFileTypes: e.target.value })}
            placeholder="Allowed file types, comma-separated (e.g. pdf, docx, zip)"
            className="w-full rounded-md border-[1.5px] border-appborder bg-white px-2.5 py-2 text-[13px]"
          />
        </div>
      )}

      {lesson.type === "QUIZ" && (
        <QuizEditor
          passingScore={lesson.quizPassingScore}
          questions={lesson.questions}
          onChangePassingScore={(v) => onChange({ quizPassingScore: v })}
          onChangeQuestions={(qs) => onChange({ questions: qs })}
        />
      )}
    </div>
  );
}

function QuizEditor({ passingScore, questions, onChangePassingScore, onChangeQuestions }: {
  passingScore: number; questions: QuestionDraft[]; onChangePassingScore: (v: number) => void; onChangeQuestions: (qs: QuestionDraft[]) => void;
}) {
  const updateQuestion = (qi: number, patch: Partial<QuestionDraft>) => onChangeQuestions(questions.map((q, i) => (i === qi ? { ...q, ...patch } : q)));
  const removeQuestion = (qi: number) => onChangeQuestions(questions.filter((_, i) => i !== qi));
  const addQuestion = () => onChangeQuestions([...questions, newQuestion()]);

  const updateOption = (qi: number, oi: number, patch: Partial<{ text: string; isCorrect: boolean }>) =>
    onChangeQuestions(questions.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? { ...o, ...patch } : o)) } : q)));
  const setSingleCorrect = (qi: number, oi: number) =>
    onChangeQuestions(questions.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => ({ ...o, isCorrect: j === oi })) } : q)));
  const addOption = (qi: number) => onChangeQuestions(questions.map((q, i) => (i === qi ? { ...q, options: [...q.options, { text: "", isCorrect: false }] } : q)));
  const removeOption = (qi: number, oi: number) => onChangeQuestions(questions.map((q, i) => (i === qi ? { ...q, options: q.options.filter((_, j) => j !== oi) } : q)));

  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center gap-2 text-xs font-bold text-ink">
        Passing score
        <input type="number" min={0} max={100} value={passingScore} onChange={(e) => onChangePassingScore(Number(e.target.value))} className="w-16 rounded-md border-[1.5px] border-appborder bg-white px-2 py-1 text-xs" />%
      </label>

      {questions.map((q, qi) => (
        <div key={qi} className="rounded-md border border-appborder bg-white p-3">
          <div className="mb-2 flex gap-2">
            <input value={q.text} onChange={(e) => updateQuestion(qi, { text: e.target.value })} placeholder="Question text" className="flex-1 rounded border-[1.5px] border-appborder px-2 py-1.5 text-[13px]" />
            <select value={q.type} onChange={(e) => updateQuestion(qi, newQuestion(e.target.value as QuestionDraft["type"]))} className="rounded border-[1.5px] border-appborder px-1.5 py-1.5 text-[11px] font-bold">
              <option value="MULTIPLE_CHOICE">Multiple choice</option>
              <option value="MULTIPLE_SELECT">Multiple select</option>
              <option value="TRUE_FALSE">True / False</option>
              <option value="SHORT_ANSWER">Short answer</option>
            </select>
            <button type="button" onClick={() => removeQuestion(qi)} className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded border border-appborder text-inksoft hover:border-danger hover:text-danger" aria-label="Remove question">
              <Trash2 size={13} />
            </button>
          </div>

          {q.type === "SHORT_ANSWER" ? (
            <input
              value={q.options[0]?.text || ""}
              onChange={(e) => updateOption(qi, 0, { text: e.target.value })}
              placeholder="Accepted answer (case-insensitive exact match)"
              className="w-full rounded border-[1.5px] border-appborder px-2 py-1.5 text-[13px]"
            />
          ) : (
            <div className="flex flex-col gap-1.5">
              {q.options.map((o, oi) => (
                <div key={oi} className="flex items-center gap-1.5">
                  <input
                    type={q.type === "MULTIPLE_SELECT" ? "checkbox" : "radio"}
                    checked={o.isCorrect}
                    onChange={() => (q.type === "MULTIPLE_SELECT" ? updateOption(qi, oi, { isCorrect: !o.isCorrect }) : setSingleCorrect(qi, oi))}
                    className="accent-cobalt"
                  />
                  <input
                    value={o.text}
                    onChange={(e) => updateOption(qi, oi, { text: e.target.value })}
                    disabled={q.type === "TRUE_FALSE"}
                    placeholder="Option text"
                    className="flex-1 rounded border-[1.5px] border-appborder px-2 py-1 text-[12.5px] disabled:bg-appbg"
                  />
                  {q.type !== "TRUE_FALSE" && q.options.length > 2 && (
                    <button type="button" onClick={() => removeOption(qi, oi)} className="flex h-7 w-7 items-center justify-center text-inksoft hover:text-danger" aria-label="Remove option">
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
              {q.type !== "TRUE_FALSE" && (
                <button type="button" onClick={() => addOption(qi)} className="self-start text-[11px] font-bold text-cobalt">+ Add option</button>
              )}
            </div>
          )}
        </div>
      ))}

      <button type="button" onClick={addQuestion} className="flex items-center gap-1 self-start text-xs font-bold text-cobalt">
        <Plus size={12} /> Add question
      </button>
    </div>
  );
}
