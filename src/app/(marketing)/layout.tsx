import * as React from "react";
import Link from "next/link";
import { io } from "next/cache";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { createClient } from "@/lib/supabase/server";

const getOptionalUser = React.cache(async () => {
  await io();
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
});

function HeaderAuthLinks({ signedIn }: { signedIn: boolean }) {
  if (signedIn) {
    return (
      <>
        <Link
          href="/today"
          className="inline-flex min-h-10 items-center rounded-pill px-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface-elevated/80 hover:text-text"
        >
          Open app
        </Link>
        <Link
          href="/settings"
          className="inline-flex min-h-10 items-center rounded-pill px-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface-elevated/80 hover:text-text"
        >
          Account
        </Link>
      </>
    );
  }

  return (
    <>
      <Link
        href="/login"
        className="inline-flex min-h-10 items-center rounded-pill px-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface-elevated/80 hover:text-text"
      >
        Sign in
      </Link>
      <Link
        href="/signup"
        className="inline-flex min-h-10 items-center gap-1.5 rounded-pill bg-[var(--color-stage-1)] px-4 text-sm font-medium text-surface-elevated transition-opacity hover:opacity-90"
      >
        Start free
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </>
  );
}

async function HeaderAuthActions() {
  const user = await getOptionalUser();
  return <HeaderAuthLinks signedIn={Boolean(user)} />;
}

function FooterAuthLink({ signedIn }: { signedIn: boolean }) {
  if (signedIn) {
    return (
      <Link
        href="/settings"
        className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-text"
      >
        Account
      </Link>
    );
  }

  return (
    <Link
      href="/login"
      className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-text"
    >
      Sign in
    </Link>
  );
}

async function FooterAuthAction() {
  const user = await getOptionalUser();
  return <FooterAuthLink signedIn={Boolean(user)} />;
}

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col text-text">
      {/* Floating glass pill navigation */}
      <header className="sticky top-0 z-50 px-4 pt-4">
        <div className="glass-nav mx-auto flex h-14 w-full max-w-4xl items-center justify-between gap-3 rounded-pill px-3 pl-5">
          <Logo href="/" />

          <nav
            aria-label="Marketing navigation"
            className="flex items-center gap-1 sm:gap-1.5"
          >
            <Link
              href="/#features"
              className="hidden min-h-10 items-center rounded-pill px-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface-elevated/80 hover:text-text md:inline-flex"
            >
              Features
            </Link>
            <Link
              href="/#coach"
              className="hidden min-h-10 items-center rounded-pill px-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface-elevated/80 hover:text-text md:inline-flex"
            >
              Coach
            </Link>
            <Link
              href="/#faq"
              className="hidden min-h-10 items-center rounded-pill px-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface-elevated/80 hover:text-text md:inline-flex"
            >
              FAQ
            </Link>
            <React.Suspense fallback={<HeaderAuthLinks signedIn={false} />}>
              <HeaderAuthActions />
            </React.Suspense>
          </nav>
        </div>
      </header>

      <div className="flex flex-1 flex-col">{children}</div>

      <footer className="relative border-t border-border/70 bg-bg">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-14">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="flex flex-col gap-3">
              <p className="font-[family-name:var(--font-display)] text-[2.5rem] leading-none tracking-[-0.02em] text-text/90 md:text-[3.5rem]">
                Mirror<span className="italic text-[var(--color-stage-1)]">Graph</span>
              </p>
              <p className="max-w-sm text-sm leading-relaxed text-muted">
                Self-reflection skill practice, grounded in behavioral
                psychology — never clinical therapy, never noisy streaks.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
              <Link
                href="/today"
                className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-text"
              >
                Today
              </Link>
              <Link
                href="/path"
                className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-text"
              >
                Path
              </Link>
              <React.Suspense fallback={<FooterAuthLink signedIn={false} />}>
                <FooterAuthAction />
              </React.Suspense>
              <Link
                href="/privacy"
                className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-text"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-text"
              >
                Terms
              </Link>
            </div>
          </div>
          <div className="border-t border-border/60 pt-6 text-sm text-muted">
            © MirrorGraph — private by default.
          </div>
        </div>
      </footer>
    </div>
  );
}
