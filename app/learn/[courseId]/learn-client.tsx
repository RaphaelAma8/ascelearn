"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Circle, PlayCircle, FileText, HelpCircle, ClipboardList, ChevronDown, ArrowLeft, Menu, X } from "lucide-react";

type LessonNav = { id: string; title: string; type: string; isCompleted: boolean };
type SectionNav = { id: string; title: string; lessons: LessonNav[] };

const TYPE_ICON: Record<string, React.ReactNode> = {
  VIDEO: <PlayCircle size={14} />,
  TEXT: <FileText size={14} />,
  QUIZ: <HelpCircle size={14} />,
  ASSIGNMENT: <ClipboardList size={14} />,
};

function SidebarBody({ courseId, courseTitle, sections, activeLessonId, progressPct }: {
  courseId: string; courseTitle: string; sections: SectionNav[]; activeLessonId: string; progressPct: number;
}) {
  const [openSection, setOpenSection] = useState<string | null>(sections.find((s) => s.lessons.some((l) => l.id === activeLessonId))?.id || sections[0]?.id);

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-appborder p-4">
        <Link href={`/courses/${courseId}`} className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-inksoft hover:text-cobalt">
          <ArrowLeft size={13} /> Back to course page
        </Link>
        <div className="mb-2 truncate font-display text-[15px] font-semibold text-ink">{courseTitle}</div>
        <div className="h-1.5 overflow-hidden rounded-full bg-appborder">
          <div className="h-full bg-green" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="mt-1 text-xs font-semibold text-inksoft">{progressPct}% complete</div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sections.map((section) => (
          <div key={section.id} className="border-b border-appborder">
            <button
              onClick={() => setOpenSection(openSection === section.id ? null : section.id)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-ink hover:bg-appbg"
            >
              <span className="truncate">{section.title}</span>
              <ChevronDown size={15} className={`flex-shrink-0 transition-transform ${openSection === section.id ? "rotate-180" : ""}`} />
            </button>
            {openSection === section.id && (
              <div className="pb-2">
                {section.lessons.map((lesson) => (
                  <Link
                    key={lesson.id}
                    href={`/learn/${courseId}?lesson=${lesson.id}`}
                    className={`flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] ${
                      lesson.id === activeLessonId ? "bg-cobaltsoft font-bold text-cobaltdark" : "text-ink hover:bg-appbg"
                    }`}
                  >
                    {lesson.isCompleted ? <CheckCircle2 size={15} className="flex-shrink-0 text-green" /> : <Circle size={15} className="flex-shrink-0 text-inksoft" />}
                    <span className="flex-shrink-0 text-inksoft">{TYPE_ICON[lesson.type]}</span>
                    <span className="truncate">{lesson.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function LessonSidebar(props: { courseId: string; courseTitle: string; sections: SectionNav[]; activeLessonId: string; progressPct: number }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop */}
      <aside className="hidden border-r border-appborder lg:block" style={{ minHeight: "calc(100vh - 65px)" }}>
        <div className="sticky top-[65px]" style={{ height: "calc(100vh - 65px)" }}>
          <SidebarBody {...props} />
        </div>
      </aside>

      {/* Mobile toggle */}
      <div className="flex items-center justify-between border-b border-appborder bg-white px-4 py-3 lg:hidden">
        <span className="truncate font-display text-[15px] font-semibold text-ink">{props.courseTitle}</span>
        <button onClick={() => setMobileOpen(true)} className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-appborder" aria-label="Course menu">
          <Menu size={17} />
        </button>
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm">
            <div className="flex justify-end bg-white p-2">
              <button onClick={() => setMobileOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-lg" aria-label="Close menu"><X size={18} /></button>
            </div>
            <SidebarBody {...props} />
          </div>
        </div>
      )}
    </>
  );
}
