"use client";

import { useState } from "react";
import { ChevronDown, PlayCircle, Lock } from "lucide-react";

type Week = { id: string; title: string; lessons: { id: string; title: string }[] };

export function SyllabusAccordion({ weeks, enrolled }: { weeks: Week[]; enrolled: boolean }) {
  const [openWeek, setOpenWeek] = useState(0);
  return (
    <div className="overflow-hidden rounded-xl border border-appborder">
      {weeks.map((week, wi) => (
        <div key={week.id} className={wi < weeks.length - 1 ? "border-b border-appborder" : ""}>
          <button
            onClick={() => setOpenWeek(openWeek === wi ? -1 : wi)}
            className={`flex w-full items-center justify-between px-4.5 py-4 text-left text-[14.5px] font-bold text-ink ${openWeek === wi ? "bg-cobaltsoft" : "bg-white"}`}
          >
            <span>{week.title}</span>
            <ChevronDown size={17} className={`transition-transform ${openWeek === wi ? "rotate-180" : ""}`} />
          </button>
          {openWeek === wi && (
            <div className="px-4.5 pb-3.5 pt-1">
              {week.lessons.map((l, li) => (
                <div key={l.id} className={`flex items-center gap-2.5 py-2.5 ${li > 0 ? "border-t border-appborder" : ""}`}>
                  {enrolled ? <PlayCircle size={16} className="text-cobalt" /> : <Lock size={14} className="text-inksoft" />}
                  <span className="flex-1 text-sm text-ink">{l.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
