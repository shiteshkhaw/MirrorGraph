import * as React from "react";
import Image from "next/image";
import { LoginForm } from "@/components/login-form";

function AuthFallback() {
  return (
    <div
      className="glass-panel flex flex-col gap-4 rounded-[20px] p-8"
      aria-busy="true"
    >
      <h1 className="text-text">Create your space</h1>
      <p className="text-base text-muted">Loading sign-up form...</p>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-10 px-6 py-10 md:py-16 lg:grid-cols-12 lg:gap-12">
      <div className="hidden overflow-hidden rounded-[20px] border border-border-strong bg-surface shadow-[var(--shadow-card)] lg:col-span-6 lg:block">
        <div className="relative aspect-[4/3] w-full">
          <Image
            src="/images/reflection-still.jpg"
            alt="Ceramic bowl holding still clear water with delicate ripples in warm morning sunlight"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent"
          />
        </div>
        <div className="flex flex-col gap-2 p-7">
          <span className="text-sm font-medium text-[var(--color-stage-1)]">
            Free to start
          </span>
          <p className="font-[family-name:var(--font-display)] text-[1.75rem] leading-[1.15] text-text">
            No passwords, no streaks,{" "}
            <span className="italic text-muted">no noise.</span>
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md lg:col-span-6 lg:max-w-lg">
        <React.Suspense fallback={<AuthFallback />}>
          <LoginForm initialMode="signup" />
        </React.Suspense>
      </div>
    </main>
  );
}
