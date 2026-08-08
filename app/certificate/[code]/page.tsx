import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Award, CheckCircle2, BookOpen, Calendar } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CertificatePage({ params }: { params: { code: string } }) {
  const certificate = await prisma.certificate.findUnique({
    where: { certificateCode: params.code.toUpperCase() },
    include: { enrollment: { include: { student: true, course: { include: { instructor: true } } } } },
  });

  if (!certificate) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="mb-2.5 font-display text-2xl font-semibold text-ink">Certificate not found</h1>
        <p className="text-inksoft">No certificate matches the code &ldquo;{params.code}&rdquo;. Double-check the code and try again.</p>
      </div>
    );
  }

  const { student, course } = certificate.enrollment;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center justify-center gap-2 text-sm font-bold text-green">
        <CheckCircle2 size={18} /> Verified certificate
      </div>

      <div className="relative overflow-hidden rounded-2xl border-2 border-cobalt bg-white p-10 shadow-lg sm:p-14">
        <div className="absolute inset-x-0 top-0 flex h-2">
          <div className="flex-[2] bg-cobalt" />
          <div className="flex-1 bg-gold" />
        </div>

        <div className="text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-cobaltsoft">
            <Award size={26} className="text-cobalt" />
          </div>
          <div className="mb-1 text-xs font-bold uppercase tracking-widest text-inksoft">Certificate of Completion</div>
          <div className="font-display text-sm font-semibold text-cobalt">AsceLearn</div>

          <div className="my-8">
            <div className="mb-2 text-sm text-inksoft">This certifies that</div>
            <div className="font-display text-3xl font-semibold text-ink">{student.name}</div>
            <div className="my-2 text-sm text-inksoft">has successfully completed</div>
            <div className="font-display text-2xl font-semibold text-cobaltdark">{course.title}</div>
          </div>

          <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-x-8 gap-y-2 border-t border-appborder pt-6 text-sm text-inksoft">
            <span className="flex items-center gap-1.5"><BookOpen size={14} /> Taught by {course.instructor.name}</span>
            <span className="flex items-center gap-1.5"><Calendar size={14} /> Issued {certificate.issuedAt.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span>
          </div>

          <div className="mt-6 font-mono text-xs tracking-wider text-inksoft">
            Certificate ID: {certificate.certificateCode}
          </div>
        </div>
      </div>

      <div className="mt-6 text-center text-sm text-inksoft">
        Anyone can verify this certificate at{" "}
        <span className="font-mono font-semibold text-ink">ascelearn.africa/certificate/{certificate.certificateCode}</span>
      </div>
      <div className="mt-4 text-center">
        <Link href="/courses" className="text-sm font-bold text-cobalt">Browse courses on AsceLearn →</Link>
      </div>
    </div>
  );
}
