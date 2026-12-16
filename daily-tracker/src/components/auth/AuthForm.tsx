"use client";
import Link from "next/link";
import { useActionState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { createClient } from "@/lib/supabase/client";
import type { AuthState } from "@/app/auth/actions";

type Props = {
  mode: "login" | "signup";
  action: (s: AuthState, f: FormData) => Promise<AuthState>;
};

export function AuthForm({ mode, action }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const isSignup = mode === "signup";

  async function google() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <GlassCard className="w-full max-w-sm space-y-4 p-6">
        <h1 className="text-2xl font-semibold">{isSignup ? "Buat akun" : "Masuk"}</h1>
        <form action={formAction} className="space-y-3">
          {isSignup && (
            <label className="block text-sm">
              Nama
              <input name="name" required className="field" autoComplete="name" />
            </label>
          )}
          <label className="block text-sm">
            Email
            <input name="email" type="email" required className="field" autoComplete="email" />
          </label>
          <label className="block text-sm">
            Kata sandi
            <input
              name="password"
              type="password"
              required
              minLength={8}
              className="field"
              autoComplete={isSignup ? "new-password" : "current-password"}
            />
          </label>
          {state?.error && (
            <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>
              {state.error}
            </p>
          )}
          {state?.info && <p role="status" className="text-sm">{state.info}</p>}
          <button disabled={pending} className="btn-primary w-full">
            {isSignup ? "Daftar" : "Masuk"}
          </button>
        </form>
        <button type="button" onClick={google} className="glass-pill w-full">
          Lanjut dengan Google
        </button>
        <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
          {isSignup ? "Sudah punya akun? " : "Belum punya akun? "}
          <Link href={isSignup ? "/login" : "/signup"} className="underline">
            {isSignup ? "Masuk" : "Daftar"}
          </Link>
        </p>
      </GlassCard>
    </main>
  );
}
