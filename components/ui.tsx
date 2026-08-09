import Link from "next/link";
import { Star, MapPin, CheckCircle2, XCircle, Hourglass, ShieldCheck } from "lucide-react";
import { SPINE_COLORS } from "@/lib/constants";

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "green" | "gold" | "danger" }) {
  const tones: Record<string, string> = {
    neutral: "bg-cobaltsoft text-cobaltdark",
    green: "bg-greensoft text-green",
    gold: "bg-goldsoft text-golddark",
    danger: "bg-dangersoft text-danger",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, { tone: "gold" | "green" | "danger"; icon: React.ReactNode; label: string }> = {
    PENDING: { tone: "gold", icon: <Hourglass size={12} />, label: "Pending review" },
    APPROVED: { tone: "green", icon: <CheckCircle2 size={12} />, label: "Approved" },
    VERIFIED: { tone: "green", icon: <CheckCircle2 size={12} />, label: "Verified" },
    REJECTED: { tone: "danger", icon: <XCircle size={12} />, label: "Rejected" },
    PAID: { tone: "green", icon: <CheckCircle2 size={12} />, label: "Paid" },
    PROCESSING: { tone: "gold", icon: <Hourglass size={12} />, label: "Processing" },
    FAILED: { tone: "danger", icon: <XCircle size={12} />, label: "Failed" },
    REFUNDED: { tone: "gold", icon: <Hourglass size={12} />, label: "Refunded" },
  };
  const m = map[status] || map.PENDING;
  return <Badge tone={m.tone}>{m.icon}{m.label}</Badge>;
}

export function PrimaryButton({ children, className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-cobaltdark disabled:bg-slate-300 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cobalt ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({ children, className = "", danger = false, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean }) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border-[1.5px] px-5 py-3 text-sm font-semibold min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
        danger
          ? "border-appborder text-danger hover:border-danger hover:bg-dangersoft focus-visible:ring-danger"
          : "border-appborder text-ink hover:border-cobalt hover:bg-cobaltsoft focus-visible:ring-cobalt"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function Field({ label, name, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="mb-4 block text-sm font-semibold text-ink">
      {label}
      <input
        name={name}
        {...props}
        className="mt-1.5 block w-full rounded-lg border-[1.5px] border-appborder px-3 py-2.5 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-cobalt"
      />
    </label>
  );
}

export function TextAreaField({ label, name, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="mb-4 block text-sm font-semibold text-ink">
      {label}
      <textarea
        name={name}
        {...props}
        className="mt-1.5 block w-full min-h-[90px] rounded-lg border-[1.5px] border-appborder px-3 py-2.5 text-[14.5px] leading-relaxed text-ink focus:outline-none focus:ring-2 focus:ring-cobalt"
      />
    </label>
  );
}

export function SelectField({ label, name, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className="mb-4 block text-sm font-semibold text-ink">
      {label}
      <select
        name={name}
        {...props}
        className="mt-1.5 block w-full rounded-lg border-[1.5px] border-appborder bg-white px-3 py-2.5 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-cobalt"
      >
        {children}
      </select>
    </label>
  );
}

export function Stars({ rating }: { rating: number }) {
  if (!rating) return <span className="text-xs text-inksoft">No ratings yet</span>;
  return (
    <span className="inline-flex items-center gap-1">
      <Star size={14} fill="#D9A441" color="#D9A441" />
      <span className="text-[13px] font-bold text-ink">{rating.toFixed(1)}</span>
    </span>
  );
}

export function Thumb({ spine, category, className = "" }: { spine: number; category: string; className?: string }) {
  const pairs = [["#1F4E9C","#0F2C5E"],["#D9A441","#8A6A1E"],["#1E8A5C","#0D4A31"],["#5C4C9C","#2E2660"],["#C1543A","#742A1E"],["#1E8A8A","#0D4A4A"]];
  const [a, b] = pairs[spine % pairs.length];
  return (
    <div
      className={`relative overflow-hidden rounded-t-xl ${className}`}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
    >
      <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(circle at 30% 30%, white 0%, transparent 45%)" }} />
      <div className="absolute bottom-3 left-3.5 right-3.5 font-display text-[15px] font-semibold text-white/95">{category}</div>
    </div>
  );
}

type CardCourse = {
  id: string; title: string; org?: string | null; instructorName?: string; country: string;
  category: string; level: string; rating: number; reviewCount: number; price: number; spine: number;
};

export function CourseCard({ course, enrolled = false }: { course: CardCourse; enrolled?: boolean }) {
  return (
    <Link href={`/courses/${course.id}`} className="group flex flex-col overflow-hidden rounded-xl border border-appborder bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <Thumb spine={course.spine} category={course.category} className="h-[150px]" />
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-cobalt">{course.org || "Independent"}</div>
        <h3 className="mb-1.5 font-display text-[17px] font-semibold leading-snug text-ink">{course.title}</h3>
        <div className="mb-2 flex items-center gap-1.5 text-xs text-inksoft">
          <MapPin size={12} /> {course.instructorName} · {course.country}
        </div>
        <div className="mb-2.5 flex items-center gap-2">
          <Stars rating={course.rating} />
          {course.reviewCount > 0 && <span className="text-xs text-inksoft">({course.reviewCount.toLocaleString()})</span>}
        </div>
        <div className="mt-auto flex items-center justify-between">
          <Badge>{course.level}</Badge>
          {enrolled ? (
            <span className="text-sm font-bold text-green">Enrolled</span>
          ) : (
            <span className="font-display text-lg font-bold text-ink">${course.price}</span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function VerifiedMark() {
  return (
    <Badge tone="green">
      <ShieldCheck size={11} /> Verified
    </Badge>
  );
}