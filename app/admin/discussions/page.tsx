import { prisma } from "@/lib/prisma";
import { moderateDiscussion } from "@/actions/discussions";
import { PrimaryButton, GhostButton } from "@/components/ui";
import { Flag } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDiscussionsPage() {
  const reported = await prisma.discussion.findMany({
    where: { isReported: true },
    include: { student: true, course: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-9 sm:px-6">
      <h1 className="mb-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Reported discussions</h1>
      <p className="mb-7 text-inksoft">Posts flagged by users as inappropriate.</p>

      {reported.length === 0 ? (
        <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
          <Flag size={26} className="mx-auto mb-2.5 text-inksoft" />
          <p className="text-inksoft">Nothing reported right now.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {reported.map((d) => (
            <div key={d.id} className="rounded-xl border border-dangersoft bg-white p-5">
              <div className="mb-2 text-sm font-bold text-ink">{d.student.name} <span className="font-normal text-inksoft">on</span> {d.course.title}</div>
              <p className="mb-3 text-sm leading-relaxed text-ink">{d.body}</p>
              <div className="flex gap-2.5">
                <form action={moderateDiscussion.bind(null, d.id, "clear")}>
                  <PrimaryButton type="submit">Clear report (keep post)</PrimaryButton>
                </form>
                <form action={moderateDiscussion.bind(null, d.id, "delete")}>
                  <GhostButton danger type="submit">Delete post</GhostButton>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
