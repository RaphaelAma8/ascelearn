import { prisma } from "@/lib/prisma";
import { generateCertificateCode } from "@/lib/certificate";
import { notify } from "@/lib/notify";

/**
 * Recomputes an enrollment's progress percentage from actual LessonProgress
 * rows, rather than trusting a stored guess. Call this after any lesson
 * completion, quiz pass, or assignment submission that should count toward
 * course progress. Auto-issues a certificate the first time progress hits 100%.
 */
export async function recalcEnrollmentProgress(studentId: string, courseId: string) {
  const totalLessons = await prisma.lesson.count({
    where: { section: { courseId } },
  });
  if (totalLessons === 0) return;

  const completedLessons = await prisma.lessonProgress.count({
    where: { studentId, completed: true, lesson: { section: { courseId } } },
  });

  const progress = Math.round((completedLessons / totalLessons) * 100);

  const enrollment = await prisma.enrollment.update({
    where: { studentId_courseId: { studentId, courseId } },
    data: { progress },
  });

  if (progress >= 100) {
    await issueCertificateIfNeeded(enrollment.id);
  }

  return progress;
}

/** Issues a certificate for a completed enrollment, unless one already exists. Idempotent. */
export async function issueCertificateIfNeeded(enrollmentId: string) {
  const existing = await prisma.certificate.findUnique({ where: { enrollmentId } });
  if (existing) return existing;

  const enrollment = await prisma.enrollment.findUnique({ where: { id: enrollmentId }, include: { course: true } });

  // Retry on the (astronomically unlikely) chance of a code collision, since
  // certificateCode is unique in the schema.
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const certificate = await prisma.certificate.create({
        data: { enrollmentId, certificateCode: generateCertificateCode() },
      });
      if (enrollment) {
        await notify(
          enrollment.studentId,
          "certificate_issued",
          "Certificate earned!",
          `You completed "${enrollment.course.title}" — your certificate is ready.`,
          `/certificate/${certificate.certificateCode}`
        );
      }
      return certificate;
    } catch (e: any) {
      if (e?.code !== "P2002") throw e; // not a unique-constraint collision — rethrow
    }
  }
  throw new Error("Could not generate a unique certificate code after 5 attempts.");
}

/** Finds the first lesson a student hasn't completed yet, for "Continue learning". */
export async function findNextLesson(studentId: string, courseId: string) {
  const sections = await prisma.section.findMany({
    where: { courseId },
    orderBy: { order: "asc" },
    include: { lessons: { orderBy: { order: "asc" } } },
  });
  const allLessons = sections.flatMap((s) => s.lessons);
  if (allLessons.length === 0) return null;

  const progressRows = await prisma.lessonProgress.findMany({
    where: { studentId, lessonId: { in: allLessons.map((l) => l.id) }, completed: true },
    select: { lessonId: true },
  });
  const completedIds = new Set(progressRows.map((p) => p.lessonId));

  return allLessons.find((l) => !completedIds.has(l.id)) || allLessons[0];
}
