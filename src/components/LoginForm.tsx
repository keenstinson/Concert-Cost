"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError } from "@/lib/auth-errors";
import { FormField } from "@/components/forms/FormField";

const inputClass = "input input-bordered input-primary w-full";

export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      setLoading(false);
      if (error) {
        toast.error(friendlyAuthError(error.message));
        return;
      }
      toast.success(
        "Account created! Check your email to confirm, then log in.",
      );
      setMode("login");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      toast.error(friendlyAuthError(error.message));
      return;
    }
    toast.success("Welcome back!");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="card page-enter w-full max-w-md border border-base-300/50 bg-base-100/90 shadow-xl backdrop-blur-md">
      <div className="card-body">
        <h2 className="text-2xl font-bold">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h2>
        <p className="text-sm text-base-content/70">
          {mode === "login"
            ? "Log in to track your concert spending and fun scores."
            : "Sign up free and start logging every show you attend."}
        </p>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <FormField label="Email" htmlFor="email" required>
            <input
              id="email"
              type="email"
              className={inputClass}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              disabled={loading}
            />
          </FormField>
          <FormField
            label="Password"
            htmlFor="password"
            helper="At least 6 characters"
            required
          >
            <input
              id="password"
              type="password"
              className={inputClass}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              disabled={loading}
            />
          </FormField>

          <button
            type="submit"
            className="btn btn-primary btn-md w-full"
            disabled={loading}
          >
            {loading && (
              <span className="loading loading-spinner loading-sm" aria-hidden />
            )}
            {loading
              ? "Please wait…"
              : mode === "login"
                ? "Log in"
                : "Sign up"}
          </button>
        </form>

        <p className="text-center text-sm">
          {mode === "login" ? (
            <>
              New here?{" "}
              <button
                type="button"
                className="link link-primary font-medium"
                onClick={() => setMode("signup")}
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                className="link link-primary font-medium"
                onClick={() => setMode("login")}
              >
                Log in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
