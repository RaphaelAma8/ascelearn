"use client";

import { useState } from "react";
import { ChevronDown, PlayCircle, Lock } from "lucide-react";

type Section = { id: string; title: string; lessons: { id: string; title: string }[] };

export function SyllabusAccordion({ sections, enrolled }: { sections: Section[]; enrolled: boolean }) {
  const [openSection, setOpenSection] = useState(0);
  return (
    <div className="overflow-hidden rounded-xl border border-appborder">
      {sections.map((section, wi) => (
        <div key={section.id} className={wi < sections.length - 1 ? "border-b border-appborder" : ""}>
          <button
            onClick={() => setOpenSection(openSection === wi ? -1 : wi)}
            className={`flex w-full items-center justify-between px-4.5 py-4 text-left text-[14.5px] font-bold text-ink ${openSection === wi ? "bg-cobaltsoft" : "bg-white"}`}
          >
            <span>{section.title}</span>
            <ChevronDown size={17} className={`transition-transform ${openSection === wi ? "rotate-180" : ""}`} />
          </button>
          {openSection === wi && (
            <div className="px-4.5 pb-3.5 pt-1">
              {section.lessons.map((l, li) => (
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
