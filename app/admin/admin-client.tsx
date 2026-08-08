"use client";

import { useState } from "react";
import { verifyInstructor, reviewCourse } from "@/actions/admin";
import { StatusPill, PrimaryButton, GhostButton } from "@/components/ui";
import { MapPin, ClipboardCheck } from "lucide-react";

type PendingInstructor = { id: string; name: string; email: string; country: string | null; expertise: string | null; bio: string | null };
type PendingCourse = { id: string; title: string; instructorName: string; country: string; category: string; description: string; price: number; level: string; sectionCount: number };

export function AdminTabs({ pendingInstructors, pendingCourses }: { pendingInstructors: PendingInstructor[]; pendingCourses: PendingCourse[] }) {
  const [tab, setTab] = useState<"instructors" | "courses">("instructors");

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2.5">
        <button
          onClick={() => setTab("instructors")}
          className={`rounded-full border-[1.5px] px-4 py-2 text-sm font-bold ${tab === "instructors" ? "border-cobalt bg-cobalt text-white" : "border-appborder bg-white text-ink"}`}
        >
          Instructor applications {pendingInstructors.length > 0 && `(${pendingInstructors.length})`}
        </button>
        <button
          onClick={() => setTab("courses")}
          className={`rounded-full border-[1.5px] px-4 py-2 text-sm font-bold ${tab === "courses" ? "border-cobalt bg-cobalt text-white" : "border-appborder bg-white text-ink"}`}
        >
          Course submissions {pendingCourses.length > 0 && `(${pendingCourses.length})`}
        </button>
      </div>

      {tab === "instructors" && (
        pendingInstructors.length === 0 ? (
          <EmptyQueue label="No instructor applications waiting for review." />
        ) : (
          <div className="flex flex-col gap-3">
            {pendingInstructors.map((u) => (
              <div key={u.id} className="rounded-xl border border-appborder bg-white p-5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-[15.5px] text-ink">{u.name}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-inksoft"><MapPin size={12} />{u.country} · {u.email}</div>
                  </div>
                  <StatusPill status="PENDING" />
                </div>
                <Row label="Teaches" value={u.expertise || ""} />
                <Row label="Credentials & experience" value={u.bio || ""} />
                <div className="mt-2.5 flex gap-2.5">
                  <form action={verifyInstructor.bind(null, u.id, "VERIFIED")}>
                    <PrimaryButton type="submit">Approve instructor</PrimaryButton>
                  </form>
                  <form action={verifyInstructor.bind(null, u.id, "REJECTED")}>
                    <GhostButton danger type="submit">Reject</GhostButton>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === "courses" && (
        pendingCourses.length === 0 ? (
          <EmptyQueue label="No courses waiting for review." />
        ) : (
          <div className="flex flex-col gap-3">
            {pendingCourses.map((c) => (
              <div key={c.id} className="rounded-xl border border-appborder bg-white p-5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-[15.5px] text-ink">{c.title}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-inksoft"><MapPin size={12} />{c.instructorName} · {c.country} · {c.category}</div>
                  </div>
                  <StatusPill status="PENDING" />
                </div>
                <p className="mb-2.5 text-sm leading-relaxed text-ink">{c.description}</p>
                <div className="mb-3.5 text-xs text-inksoft">{c.sectionCount} section{c.sectionCount !== 1 ? "s" : ""} · ${c.price} · {c.level}</div>
                <div className="flex gap-2.5">
                  <form action={reviewCourse.bind(null, c.id, "APPROVED")}>
                    <PrimaryButton type="submit">Approve course</PrimaryButton>
                  </form>
                  <form action={reviewCourse.bind(null, c.id, "REJECTED")}>
                    <GhostButton danger type="submit">Reject</GhostButton>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-2.5">
      <div className="text-xs font-bold uppercase tracking-wide text-inksoft">{label}</div>
      <div className="text-sm leading-relaxed text-ink">{value}</div>
    </div>
  );
}
function EmptyQueue({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
      <ClipboardCheck size={26} className="mx-auto mb-2.5 text-inksoft" />
      <p className="text-inksoft">{label}</p>
    </div>
  );
}
