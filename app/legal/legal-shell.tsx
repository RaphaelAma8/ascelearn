import Link from "next/link";
import { AlertTriangle } from "lucide-react";

const LEGAL_PAGES = [
  { href: "/legal/terms", label: "Terms of Service" },
  { href: "/legal/privacy", label: "Privacy Policy" },
  { href: "/legal/refund-policy", label: "Refund Policy" },
  { href: "/legal/instructor-agreement", label: "Instructor Agreement" },
  { href: "/legal/community-guidelines", label: "Community Guidelines" },
];

export function LegalPageShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-9 sm:px-6">
      <div className="mb-7 flex items-start gap-3 rounded-xl border border-goldsoft bg-goldsoft p-4">
        <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-[#8C6A1E]" />
        <p className="text-xs leading-relaxed text-[#8C6A1E]">
          <strong>Placeholder content.</strong> This page is a structural draft, not real legal advice or a
          binding policy. It has not been reviewed by a qualified lawyer and must not be treated as final
          before launch — see spec section 51.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_180px]">
        <div>
          <h1 className="mb-6 font-display text-2xl font-semibold text-ink sm:text-3xl">{title}</h1>
          <div className="flex flex-col gap-4 text-[14.5px] leading-relaxed text-ink">{children}</div>
        </div>
        <nav className="h-fit rounded-xl border border-appborder bg-white p-4 text-sm">
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-inksoft">Legal</div>
          <div className="flex flex-col gap-2">
            {LEGAL_PAGES.map((p) => (
              <Link key={p.href} href={p.href} className="text-cobalt hover:underline">{p.label}</Link>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
