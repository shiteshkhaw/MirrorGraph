import * as React from "react";
import Image from "next/image";
import { LoginForm } from "@/components/login-form";

function AuthFallback() {
  return (
    <div
      className="glass-panel flex flex-col gap-4 rounded-[20px] p-8"
      aria-busy="true"
    >
      <h1 className="text-text">Welcome back</h1>
      <p className="text-base text-muted">Loading sign-in form...</p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-10 px-6 py-10 md:py-16 lg:grid-cols-12 lg:gap-12">
      <div className="hidden overflow-hidden rounded-[20px] border border-border-strong bg-surface shadow-[var(--shadow-card)] lg:col-span-6 lg:block">
        <div className="relative aspect-[4/3] w-full">
          <Image
            src="/images/hero-mirror.jpg"
            alt="Curved amber frosted glass sculpture above travertine limestone in soft daylight"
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
            Private by design
          </span>
          <p className="font-[family-name:var(--font-display)] text-[1.75rem] leading-[1.15] text-text">
            One quiet pause,{" "}
            <span className="italic text-muted">saved only for you.</span>
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md lg:col-span-6 lg:max-w-lg">
        <React.Suspense fallback={<AuthFallback />}>
          <LoginForm initialMode="signin" />
        </React.Suspense>
      </div>
    </main>
  );
}
