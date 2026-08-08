"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Field, TextAreaField, SelectField, PrimaryButton } from "@/components/ui";
import { registerUser } from "@/actions/auth";
import { AFRICAN_COUNTRIES } from "@/lib/constants";
import { BookOpen, ClipboardCheck } from "lucide-react";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [role, setRole] = useState(params.get("role") === "instructor" ? "INSTRUCTOR" : "STUDENT");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.set("role", role);

    const result = await registerUser(formData);
    if (!result.success) {
      setError(result.error || "Something went wrong.");
      setLoading(false);
      return;
    }

    const signInRes = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });
    setLoading(false);
    if (signInRes?.error) {
      router.push("/login");
      return;
    }
    router.push(role === "INSTRUCTOR" ? "/instructor/dashboard" : "/student/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-[460px] rounded-2xl border border-appborder bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt">
            <BookOpen size={20} color="#fff" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink">Create your account</h1>
        </div>

        <div className="mb-4.5 flex rounded-lg border-[1.5px] border-appborder p-1">
          {(["STUDENT", "INSTRUCTOR"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 rounded-md py-2 text-sm font-bold ${role === r ? "bg-cobalt text-white" : "text-ink"}`}
            >
              {r === "STUDENT" ? "Student" : "Instructor"}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit}>
          <Field label="Full name" name="name" placeholder="Jordan Lee" required />
          <Field label="Email" name="email" type="email" placeholder="you@example.com" required />
          <Field label="Password" name="password" type="password" placeholder="At least 6 characters" minLength={6} required />

          {role === "INSTRUCTOR" && (
            <>
              <SelectField label="Country" name="country" required>
                {AFRICAN_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </SelectField>
              <Field label="What can you teach?" name="expertise" placeholder="e.g. Data Science, Frontend Development" required />
              <TextAreaField label="Credentials & experience" name="bio" placeholder="Briefly describe your background, qualifications, and relevant experience — this is what our review team checks before verifying you." required />
              <div className="mb-4 flex items-start gap-2 rounded-lg bg-goldsoft px-3 py-2.5 text-xs text-[#8C6A1E]">
                <ClipboardCheck size={15} className="mt-0.5 flex-shrink-0" />
                Instructor accounts are reviewed before you can publish courses. You&rsquo;ll see a &ldquo;Verification pending&rdquo; status right after signing up.
              </div>
            </>
          )}

          {error && <div className="mb-3.5 rounded-lg bg-dangersoft px-3 py-2.5 text-sm font-semibold text-danger">{error}</div>}
          <PrimaryButton type="submit" disabled={loading} className="w-full">
            {loading ? "Creating account…" : role === "INSTRUCTOR" ? "Apply as instructor" : "Sign up"}
          </PrimaryButton>
        </form>

        <p className="mt-4.5 text-center text-sm text-inksoft">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-cobalt">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
