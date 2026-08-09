"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Field, PrimaryButton } from "@/components/ui";
import { BookOpen } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = params.get("redirect") || "/";
  const justReset = params.get("reset") === "success";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      // NextAuth's default behavior is to redact most credential errors to a
      // generic message (to avoid leaking whether an email exists). We want
      // that generic behavior for wrong passwords, but the rate-limit message
      // is safe and useful to show directly -- it's not leaking anything an
      // attacker doesn't already know from having just tried 5 times.
      setError(res.error.startsWith("Too many login attempts") ? res.error : "No matching account. Check your email and password.");
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] rounded-2xl border border-appborder bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt">
            <BookOpen size={20} color="#fff" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink">Welcome back</h1>
        </div>
        {justReset && (
          <div className="mb-4.5 rounded-lg bg-greensoft px-3.5 py-2.5 text-sm font-semibold text-green">
            Your password has been reset. Log in with your new password.
          </div>
        )}
        <form onSubmit={onSubmit}>
          <Field label="Email" name="email" type="email" placeholder="you@example.com" required />
          <Field label="Password" name="password" type="password" placeholder="Your password" required />
          <div className="-mt-2.5 mb-4 text-right">
            <Link href="/forgot-password" className="text-xs font-bold text-cobalt">Forgot password?</Link>
          </div>
          {error && <div className="mb-3.5 rounded-lg bg-dangersoft px-3 py-2.5 text-sm font-semibold text-danger">{error}</div>}
          <PrimaryButton type="submit" disabled={loading} className="w-full">{loading ? "Logging in…" : "Log in"}</PrimaryButton>
        </form>
        <p className="mt-4.5 text-center text-sm text-inksoft">
          New to AsceLearn?{" "}
          <Link href="/signup" className="font-bold text-cobalt">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
