"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { env } from "@/lib/env";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      // Unverified email is finished on the main site (no OTP flow here).
      setError(
        error.code === "email_not_confirmed"
          ? "Please verify your email on easehome.app first, then sign in here."
          : "Invalid email or password.",
      );
      setPending(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink">Email</span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={pending}
          placeholder="you@example.com"
          className="h-12 rounded-xl border border-line bg-white px-3.5 text-[15px] text-ink outline-none transition-colors focus:border-accent"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink">Password</span>
        <div className="flex items-center rounded-xl border border-line bg-white pr-3 transition-colors focus-within:border-accent">
          <input
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={pending}
            placeholder="Enter your password"
            className="h-12 flex-1 rounded-xl bg-transparent px-3.5 text-[15px] text-ink outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            disabled={pending}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="text-body transition-colors hover:text-ink disabled:opacity-50"
          >
            {showPassword ? (
              <EyeOff className="size-5" />
            ) : (
              <Eye className="size-5" />
            )}
          </button>
        </div>
      </label>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="flex justify-end">
        <a
          href={`${env.NEXT_PUBLIC_MAIN_SITE_URL}/auth/reset-password`}
          className="text-sm font-semibold text-accent hover:underline"
        >
          Forgot password?
        </a>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3.5 text-base font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        Sign in
        {pending ? (
          <Loader2 className="size-5 animate-spin" />
        ) : (
          <ArrowRight className="size-5" />
        )}
      </button>
    </form>
  );
}
