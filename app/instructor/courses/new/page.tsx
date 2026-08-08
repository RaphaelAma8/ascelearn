import { CreateCourseForm } from "./course-form-client";

export default function NewCoursePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink sm:text-3xl">Create a course</h1>
      <CreateCourseForm />
    </div>
  );
}
