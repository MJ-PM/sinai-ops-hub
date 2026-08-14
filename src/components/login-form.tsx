"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signIn, type SignInResult } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/brand";
import { ShieldCheck, ArrowRight } from "lucide-react";

const initialState: SignInResult | null = null;

export function LoginForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(signIn, initialState);

  useEffect(() => {
    if (state?.ok && !pending) {
      router.push("/dashboard");
      router.refresh();
    }
  }, [state, pending, router]);

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="hidden w-[44%] flex-col justify-between bg-brand p-10 lg:flex">
        <Logo />
        <div>
          <p className="font-heading text-4xl font-semibold leading-tight text-white">
            Everything for the{" "}
            <span className="bg-white/15 px-2 rounded-lg">care business</span>
            <br />
            in one place.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80">
            Staff records, training expiries, client care-plan reviews, risk
            assessments and policy dates - no more chasing spreadsheets before an
            audit. One dashboard, always audit-ready.
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-white/75">
          <ShieldCheck className="h-5 w-5" />
          CQC-aware compliance tracking · Kent, UK · Nurse-led
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo tone="dark" />
          </div>
          <h1 className="font-heading text-2xl font-semibold text-heading">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-slate-brand">
            Sign in to the Sinai Healthcare operations workspace.
          </p>

          <form action={formAction} className="mt-8 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-heading">
                Work email
              </label>
              <Input
                name="email"
                type="email"
                defaultValue="demo@sinaihealthcare.co.uk"
                autoComplete="email"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-heading">
                Password
              </label>
              <Input
                name="password"
                type="password"
                defaultValue="sinai123"
                autoComplete="current-password"
                required
              />
            </div>

            {state && !state.ok && state.error && (
              <p className="rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">
                {state.error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending ? "Signing in…" : "Enter demo workspace"}
              {!pending && <ArrowRight className="h-4 w-4" />}
            </Button>

            <p className="text-center text-xs text-slate-brand/80">
              Demonstration build · pre-filled credentials · sample data only
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}