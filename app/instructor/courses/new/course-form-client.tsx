"use client";

import { useState } from "react";
import { createCourse } from "@/actions/courses";
import { Field, TextAreaField, SelectField, PrimaryButton, GhostButton } from "@/components/ui";
import { CATEGORIES } from "@/lib/constants";
import { Plus, Trash2, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";

type SectionDraft = { title: string; lessons: string[] };

export function CreateCourseForm() {
  const router = useRouter();
  const [sections, setSections] = useState<SectionDraft[]>([{ title: "Section 1", lessons: [""] }]);
  const [submitting, setSubmitting] = useState(false);

  const updateSectionTitle = (i: number, v: string) => setSections(sections.map((w, wi) => (wi === i ? { ...w, title: v } : w)));
  const updateLesson = (wi: number, li: number, v: string) =>
    setSections(sections.map((w, i) => (i === wi ? { ...w, lessons: w.lessons.map((l, j) => (j === li ? v : l)) } : w)));
  const addLesson = (wi: number) => setSections(sections.map((w, i) => (i === wi ? { ...w, lessons: [...w.lessons, ""] } : w)));
  const removeLesson = (wi: number, li: number) => setSections(sections.map((w, i) => (i === wi ? { ...w, lessons: w.lessons.filter((_, j) => j !== li) } : w)));
  const addSection = () => setSections([...sections, { title: `Section ${sections.length + 1}`, lessons: [""] }]);
  const removeSection = (wi: number) => setSections(sections.filter((_, i) => i !== wi));

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    formData.set("sectionsJson", JSON.stringify(sections));
    await createCourse(formData);
  }

  return (
    <form action={handleSubmit} className="max-w-2xl rounded-2xl border border-appborder bg-white p-6 sm:p-7">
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
        <Field label="Price (USD)" name="price" type="number" min={0} placeholder="29" required />
      </div>
      <TextAreaField label="Description" name="description" placeholder="What is this course about, and who is it for?" required />
      <TextAreaField label="Learning outcomes (one per line)" name="outcomes" placeholder={"Build a REST API from scratch\nDeploy an app to production"} />

      <div className="mb-2.5 mt-1 text-sm font-semibold text-ink">Syllabus</div>
      {sections.map((w, wi) => (
        <div key={wi} className="mb-2.5 rounded-lg border border-appborder p-3.5">
          <div className="mb-2.5 flex gap-2">
            <input value={w.title} onChange={(e) => updateSectionTitle(wi, e.target.value)} className="flex-1 rounded-md border-[1.5px] border-appborder px-2.5 py-2 text-sm font-bold" />
            {sections.length > 1 && (
              <button type="button" onClick={() => removeSection(wi)} className="flex h-9 w-9 items-center justify-center rounded-md border border-appborder text-inksoft hover:border-danger hover:text-danger" aria-label="Remove section">
                <Trash2 size={15} />
              </button>
            )}
          </div>
          {w.lessons.map((l, li) => (
            <div key={li} className="mb-2 flex gap-2">
              <input value={l} onChange={(e) => updateLesson(wi, li, e.target.value)} placeholder="Lesson title" className="flex-1 rounded-md border-[1.5px] border-appborder px-2.5 py-2 text-[13.5px]" />
              {w.lessons.length > 1 && (
                <button type="button" onClick={() => removeLesson(wi, li)} className="flex h-9 w-9 items-center justify-center rounded-md border border-appborder text-inksoft hover:border-danger hover:text-danger" aria-label="Remove lesson">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
          <button type="button" onClick={() => addLesson(wi)} className="flex items-center gap-1 py-1 text-xs font-bold text-cobalt">
            <Plus size={13} /> Add lesson
          </button>
        </div>
      ))}
      <button type="button" onClick={addSection} className="mb-5 flex items-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-appborder px-3.5 py-2 text-sm font-bold text-inksoft">
        <Plus size={14} /> Add section
      </button>

      <div className="flex gap-2.5">
        <PrimaryButton type="submit" disabled={submitting}>
          <UploadCloud size={15} /> {submitting ? "Submitting…" : "Submit for review"}
        </PrimaryButton>
        <GhostButton type="button" onClick={() => router.push("/instructor/dashboard")}>Cancel</GhostButton>
      </div>
    </form>
  );
}
