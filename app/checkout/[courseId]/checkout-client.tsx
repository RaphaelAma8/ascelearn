"use client";

import { useState } from "react";
import { enrollInCourse } from "@/actions/courses";
import { Field, PrimaryButton } from "@/components/ui";
import { CheckCircle2, ShieldCheck } from "lucide-react";

export function CheckoutForm({ courseId, price }: { courseId: string; price: number }) {
  const [step, setStep] = useState<"form" | "processing" | "done">("form");
  const [card, setCard] = useState("");

  const formatCard = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStep("processing");
    setTimeout(async () => {
      setStep("done");
      setTimeout(() => enrollInCourse(courseId), 800);
    }, 1000);
  }

  if (step === "done") {
    return (
      <div className="py-8 text-center">
        <CheckCircle2 size={44} className="mx-auto mb-3.5 text-green" />
        <h2 className="mb-1.5 font-display text-xl font-semibold text-ink">Payment successful</h2>
        <p className="text-sm text-inksoft">Taking you to the course…</p>
      </div>
    );
  }

  return (
    <>
      <h1 className="mb-1 font-display text-xl font-semibold text-ink">Payment details</h1>
      <p className="mb-5.5 text-[13px] text-inksoft">Simulated checkout — no real card is charged.</p>
      <form onSubmit={handleSubmit}>
        <Field label="Name on card" placeholder="Jordan Lee" required />
        <Field label="Card number" value={card} onChange={(e) => setCard(formatCard(e.target.value))} placeholder="4242 4242 4242 4242" required />
        <div className="grid grid-cols-2 gap-3.5">
          <Field label="Expiry" placeholder="MM / YY" required />
          <Field label="CVC" placeholder="123" required />
        </div>
        <PrimaryButton type="submit" disabled={step === "processing"} className="mt-1 w-full">
          {step === "processing" ? "Processing…" : `Pay $${price}`}
        </PrimaryButton>
        <div className="mt-3.5 flex items-center gap-1.5 text-xs text-inksoft">
          <ShieldCheck size={14} /> Encrypted in a real deployment via a PCI-compliant processor
        </div>
      </form>
    </>
  );
}
