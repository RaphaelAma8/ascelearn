import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

export default function VerifyPage() {
  async function lookup(formData: FormData) {
    "use server";
    const code = String(formData.get("code") || "").trim();
    if (code) redirect(`/certificate/${encodeURIComponent(code)}`);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
      <ShieldCheck size={36} className="mx-auto mb-4 text-cobalt" />
      <h1 className="mb-2.5 font-display text-2xl font-semibold text-ink">Verify a certificate</h1>
      <p className="mb-7 text-inksoft">Enter a certificate ID to confirm it was genuinely issued by AsceLearn.</p>
      <form action={lookup} className="flex gap-2.5">
        <input
          name="code"
          placeholder="ASCE-XXXX-XXXX"
          required
          className="flex-1 rounded-lg border-[1.5px] border-appborder px-4 py-3 text-center font-mono text-sm tracking-wider focus:outline-none focus:ring-2 focus:ring-cobalt"
        />
        <button type="submit" className="rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white hover:bg-cobaltdark">
          Verify
        </button>
      </form>
    </div>
  );
}
