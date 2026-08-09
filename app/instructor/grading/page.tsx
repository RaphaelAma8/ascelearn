import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GradeForm } from "./grade-form";
import { Badge } from "@/components/ui";
import { FileText, Download } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function GradingPage() {
  const session = await getServerSession(authOptions);
  const instructorId = session!.user.id;

  const submissions = await prisma.assignmentSubmission.findMany({
    where: { assignment: { lesson: { section: { course: { instructorId } } } } },
    include: {
      student: true,
      assignment: { include: { lesson: { include: { section: { include: { course: true } } } } } },
    },
    orderBy: { submittedAt: "desc" },
  });

  const ungraded = submissions.filter((s) => s.grade == null);
  const graded = submissions.filter((s) => s.grade != null);

  return (
    <div className="mx-auto max-w-3xl px-4 py-9 sm:px-6">
      <h1 className="mb-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Grade submissions</h1>
      <p className="mb-7 text-inksoft">{ungraded.length} awaiting grade · {graded.length} graded</p>

      {submissions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
          <FileText size={26} className="mx-auto mb-2.5 text-inksoft" />
          <p className="text-inksoft">No assignment submissions yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {[...ungraded, ...graded].map((s) => (
            <div key={s.id} className="rounded-xl border border-appborder bg-white p-5">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-ink">{s.student.name}</div>
                  <div className="text-xs text-inksoft">{s.assignment.lesson.title} · {s.assignment.lesson.section.course.title}</div>
                </div>
                {s.grade != null ? <Badge tone="green">Graded: {s.grade}/100</Badge> : <Badge tone="gold">Awaiting grade</Badge>}
              </div>

              {s.textAnswer && <p className="mb-2 text-sm leading-relaxed text-ink">{s.textAnswer}</p>}
              {s.fileUrl && (
                <a href={s.fileUrl} className="mb-2 flex items-center gap-1.5 text-xs font-bold text-cobalt" download>
                  <Download size={13} /> Download submitted file
                </a>
              )}
              <div className="text-xs text-inksoft">Submitted {s.submittedAt.toLocaleDateString()}</div>

              <GradeForm submissionId={s.id} existingGrade={s.grade} existingFeedback={s.feedback} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
