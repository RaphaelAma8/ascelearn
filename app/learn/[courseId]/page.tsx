import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { findNextLesson } from "@/lib/progress";
import { LessonSidebar } from "./learn-client";
import { LessonContent } from "./lesson-content-client";

export const dynamic = "force-dynamic";

export default async function LearnPage({
  params,
  searchParams,
}: {
  params: { courseId: string };
  searchParams: { lesson?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect(`/login?redirect=/learn/${params.courseId}`);
  if (session.user.role !== "STUDENT") redirect(`/courses/${params.courseId}`);

  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId: session.user.id, courseId: params.courseId } },
  });
  if (!enrollment) redirect(`/courses/${params.courseId}`);

  const course = await prisma.course.findUnique({
    where: { id: params.courseId },
    include: {
      instructor: true,
      sections: {
        orderBy: { order: "asc" },
        include: { lessons: { orderBy: { order: "asc" }, include: { quiz: true, assignment: true } } },
      },
    },
  });
  if (!course) notFound();

  const allLessons = course.sections.flatMap((s) => s.lessons);
  if (allLessons.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-inksoft">This course doesn&rsquo;t have any lessons published yet.</p>
      </div>
    );
  }

  const currentLessonId = searchParams.lesson || (await findNextLesson(session.user.id, course.id))?.id;
  const activeLesson = allLessons.find((l) => l.id === currentLessonId) || allLessons[0];

  const progressRows = await prisma.lessonProgress.findMany({
    where: { studentId: session.user.id, lessonId: { in: allLessons.map((l) => l.id) } },
  });
  const completedIds = new Set(progressRows.filter((p) => p.completed).map((p) => p.lessonId));

  const quizAttempts = activeLesson.quiz
    ? await prisma.quizAttempt.findMany({
        where: { quizId: activeLesson.quiz.id, studentId: session.user.id },
        orderBy: { attemptedAt: "desc" },
      })
    : [];

  const assignmentSubmissions = activeLesson.assignment
    ? await prisma.assignmentSubmission.findMany({
        where: { assignmentId: activeLesson.assignment.id, studentId: session.user.id },
        orderBy: { submittedAt: "desc" },
      })
    : [];

  const quizWithQuestions = activeLesson.quiz
    ? await prisma.quiz.findUnique({
        where: { id: activeLesson.quiz.id },
        include: { questions: { orderBy: { order: "asc" }, include: { options: { orderBy: { order: "asc" } } } } },
      })
    : null;

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-0 lg:grid-cols-[300px_1fr]">
      <LessonSidebar
        courseId={course.id}
        courseTitle={course.title}
        sections={course.sections.map((s) => ({
          id: s.id,
          title: s.title,
          lessons: s.lessons.map((l) => ({ id: l.id, title: l.title, type: l.type, isCompleted: completedIds.has(l.id) })),
        }))}
        activeLessonId={activeLesson.id}
        progressPct={enrollment.progress}
      />
      <LessonContent
        courseId={course.id}
        lesson={{
          id: activeLesson.id,
          title: activeLesson.title,
          type: activeLesson.type,
          contentUrl: activeLesson.contentUrl,
          textContent: activeLesson.textContent,
        }}
        isCompleted={completedIds.has(activeLesson.id)}
        quiz={
          quizWithQuestions
            ? {
                id: quizWithQuestions.id,
                passingScore: quizWithQuestions.passingScore,
                questions: quizWithQuestions.questions.map((q) => ({
                  id: q.id,
                  type: q.type,
                  text: q.text,
                  options: q.options.map((o) => ({ id: o.id, text: o.text })),
                })),
              }
            : null
        }
        lastAttempt={quizAttempts[0] ? { score: quizAttempts[0].score, passed: quizAttempts[0].passed } : null}
        assignment={
          activeLesson.assignment
            ? { id: activeLesson.assignment.id, instructions: activeLesson.assignment.instructions, allowedFileTypes: activeLesson.assignment.allowedFileTypes }
            : null
        }
        lastSubmission={
          assignmentSubmissions[0]
            ? { submittedAt: assignmentSubmissions[0].submittedAt.toISOString(), grade: assignmentSubmissions[0].grade, feedback: assignmentSubmissions[0].feedback }
            : null
        }
      />
    </div>
  );
}
