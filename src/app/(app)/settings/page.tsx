import Link from "next/link";
import * as React from "react";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { LogOut, ShieldCheck, User } from "lucide-react";
import { signOutAction } from "@/app/auth/actions";
import { SettingsActions } from "@/components/settings-actions";
import { SettingsProfile } from "@/components/settings-profile";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

import { createClient } from "@/lib/supabase/server";

const NAV_ITEMS = [
  {
    href: "/settings",
    label: "Account",
    description: "Sign in details and session",
    icon: LogOut,
  },
  {
    href: "/settings?tab=profile",
    label: "Profile",
    description: "Display name and focus stage",
    icon: User,
  },
  {
    href: "/support",
    label: "Support & care",
    description: "Crisis resources and feedback",
    icon: ShieldCheck,
  },
] as const;

async function SettingsAccountSection() {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/settings");
  }

  return (
    <Card className="gap-4 p-6">
      <CardHeader className="gap-2">
        <h2 className="font-sans text-lg font-semibold text-text">Account</h2>
        <CardDescription>
          Signed in as <span className="text-text">{user.email}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={signOutAction}>
          <Button type="submit" variant="outline" className="min-h-11">
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function SettingsAccountFallback() {
  return (
    <Card className="gap-4 p-6 animate-pulse">
      <CardHeader className="gap-2">
        <h2 className="font-sans text-lg font-semibold text-text">Account</h2>
        <CardDescription className="h-5 w-1/3 bg-surface rounded" />
      </CardHeader>
      <CardContent className="h-20 w-3/4 bg-surface rounded" />
    </Card>
  );
}

function NavLink({
  href,
  label,
  description,
  icon: Icon,
  current,
}: {
  href: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  current: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="flex min-h-11 items-center gap-2.5 rounded-pill border px-4 py-2 text-base font-medium transition-colors"
      data-current={current ? "true" : "false"}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-[var(--stage-accent)]"
      >
        <Icon className="size-4" />
      </span>
      <span className="flex flex-col leading-tight">
        <span>{label}</span>
        <span className="text-sm font-normal text-muted">{description}</span>
      </span>
    </Link>
  );
}

function SettingsPageContent({
  tabPromise,
}: {
  tabPromise: Promise<{ tab?: string }>;
}) {
  const { tab } = React.use(tabPromise);
  const activeTab =
    tab === "profile" || tab === "support" ? tab : "account";

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-12">
      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <h1 className="text-text">Settings</h1>
        <p className="text-base text-muted">
          Manage your account, export your data, privacy controls, and delete
          your account.
        </p>
      </header>

      <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
        {/* Left-hand navigation */}
        <nav
          aria-label="Settings navigation"
          className="hidden w-[240px] shrink-0 flex-col gap-1.5 lg:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              description={item.description}
              icon={item.icon}
              current={
                item.href === "/settings"
                  ? activeTab === "account"
                  : item.href === "/settings?tab=profile"
                    ? activeTab === "profile"
                    : false
              }
            />
          ))}
        </nav>

        {/* Right-hand content */}
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <Suspense fallback={<SettingsAccountFallback />}>
            <SettingsAccountSection />
          </Suspense>

          {activeTab === "account" ? (
            <>
              <SettingsProfile />
              <SettingsActions />
            </>
          ) : null}

          <footer className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <p className="text-sm text-muted">
              MirrorGraph is a self-reflection tool, not clinical therapy.
            </p>
            <div className="flex items-center gap-4">
              <Link
                href="/privacy"
                className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-text"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-text"
              >
                Terms
              </Link>
            </div>
          </footer>
        </div>
      </div>
    </main>
  );
}

export default function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense fallback={<SettingsAccountFallback />}>
      <SettingsPageContent tabPromise={searchParams} />
    </Suspense>
  );
}