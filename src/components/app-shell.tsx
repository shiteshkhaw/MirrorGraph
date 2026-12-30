"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  LogIn,
  LogOut,
  NotebookPen,
  Settings,
  Sun,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { cn } from "cn";
import { signOutAction } from "@/app/auth/actions";
import { Logo } from "@/components/logo";
import { createClient } from "@/lib/supabase/client";
import { getLessonById, lessons } from "@/lib/curriculum";
import {
  DEFAULT_LESSON_ID,
  extractLessonIdFromPath,
  isNavItemActive,
  LAST_LESSON_STORAGE_KEY,
  NAV_ITEMS,
  resolveLessonHref,
  type NavItemId,
} from "@/lib/navigation";

function useAuthUser() {
  const [user, setUser] = React.useState<{ email?: string | null } | null>(null);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    let subscription: { unsubscribe: () => void } | null = null;
    try {
      const supabase = createClient();
      void supabase.auth.getUser().then(({ data }) => {
        if (!cancelled) {
          setUser(data.user ?? null);
          setLoaded(true);
        }
      });
      const res = supabase.auth.onAuthStateChange((_event, session) => {
        if (!cancelled) {
          setUser(session?.user ?? null);
        }
      });
      subscription = res.data.subscription;
    } catch {
      // Supabase env vars may be unconfigured (e.g. unit tests); keep user null.
    }
    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, []);

  return { user, loaded };
}

const NAV_ICONS: Record<NavItemId, React.ComponentType<{ className?: string }>> = {
  today: Sun,
  path: Compass,
  lesson: BookOpen,
  log: NotebookPen,
  circle: Users,
};

function subscribeToLastLesson(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === LAST_LESSON_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

function readStoredLessonId(): string | null {
  try {
    return window.localStorage.getItem(LAST_LESSON_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerStoredLessonId(): string | null {
  return null;
}

function AccountMenuLinks({
  onNavigate,
  user,
}: {
  onNavigate: () => void;
  user: { email?: string | null } | null;
}) {
  return (
    <>
      <Link
        href="/settings"
        onClick={onNavigate}
        className="flex min-h-11 items-center gap-2 rounded-pill border border-border bg-bg px-4 text-sm font-medium text-text transition-colors hover:border-border-strong hover:bg-surface"
      >
        <Settings className="size-4 shrink-0" aria-hidden="true" />
        Settings
      </Link>
      {user ? (
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex min-h-11 w-full items-center gap-2 rounded-pill border border-border bg-bg px-4 text-sm font-medium text-muted transition-colors hover:border-border-strong hover:text-text"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            Sign out
          </button>
        </form>
      ) : (
        <>
          <Link
            href="/login"
            onClick={onNavigate}
            className="flex min-h-11 items-center gap-2 rounded-pill border border-border bg-bg px-4 text-sm font-medium text-text transition-colors hover:border-border-strong hover:bg-surface"
          >
            <LogIn className="size-4 shrink-0" aria-hidden="true" />
            Sign in
          </Link>
          <Link
            href="/signup"
            onClick={onNavigate}
            className="flex min-h-11 items-center gap-2 rounded-pill bg-[var(--stage-accent)] px-4 text-sm font-medium text-surface-elevated transition-opacity hover:opacity-90"
          >
            <UserPlus className="size-4 shrink-0" aria-hidden="true" />
            Sign up
          </Link>
        </>
      )}
    </>
  );
}

function AppShellNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/today";
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const { user } = useAuthUser();
  const storedLessonId = React.useSyncExternalStore(
    subscribeToLastLesson,
    readStoredLessonId,
    getServerStoredLessonId
  );

  React.useEffect(() => {
    const activeLessonId = extractLessonIdFromPath(pathname);
    if (!activeLessonId) {
      return;
    }
    try {
      window.localStorage.setItem(LAST_LESSON_STORAGE_KEY, activeLessonId);
    } catch {
      // Storage may be unavailable in restricted contexts; fall back to s1-01.
    }
  }, [pathname]);

  const lessonHref = resolveLessonHref(pathname, storedLessonId);
  const currentLessonId = lessonHref.slice("/lesson/".length);
  const currentLesson = getLessonById(currentLessonId) ?? lessons[0];
  const currentLessonIndex = currentLesson
    ? lessons.findIndex((item) => item.id === currentLesson.id)
    : -1;
  const upNextLesson =
    currentLessonIndex >= 0 && currentLessonIndex + 1 < lessons.length
      ? lessons[currentLessonIndex + 1]
      : undefined;

  const getHref = (id: NavItemId, fallback: string) =>
    id === "lesson" ? lessonHref : fallback;

  return (
    <MotionConfig reducedMotion="user">
    <div className="flex min-h-screen w-full flex-col bg-bg text-text md:flex-row">
      {/* Desktop left sidebar */}
      <aside
        aria-label="Sidebar"
        className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-surface md:px-4 md:py-6"
      >
        <Logo href="/" className="mb-8 px-3" />

        <nav aria-label="Primary navigation" className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const active = isNavItemActive(item.id, pathname);
            return (
              <Link
                key={item.id}
                href={getHref(item.id, item.href)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "tactile-press relative flex min-h-11 items-center gap-3 rounded-pill px-4 py-2 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "text-text"
                    : "text-muted hover:bg-surface-elevated/60 hover:text-text"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="desktopActiveNavPill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-pill border border-border-strong bg-surface-elevated shadow-sm"
                  />
                ) : null}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="relative z-10 size-1.5 shrink-0 rounded-pill bg-[var(--stage-accent)]"
                  />
                ) : (
                  <span aria-hidden="true" className="relative z-10 size-1.5 shrink-0" />
                )}
                <Icon className="relative z-10 size-4 shrink-0" aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Continue reading card — fills sidebar dead zone with real navigation */}
        {currentLesson ? (
          <div className="mt-6 flex flex-col gap-3 rounded-card border border-border bg-surface-elevated p-4">
            <span className="text-sm font-medium text-muted">Continue</span>
            <Link
              href={`/lesson/${currentLesson.id}`}
              className="group flex flex-col gap-1 rounded-card border border-border bg-bg p-3 transition-colors hover:border-[var(--stage-accent)]/60"
            >
              <span className="text-sm font-medium text-[var(--stage-accent)]">
                {currentLesson.id}
              </span>
              <span className="flex items-center justify-between gap-2 text-sm font-semibold text-text">
                <span className="truncate">{currentLesson.skill}</span>
                <ArrowRight
                  className="size-3.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-text"
                  aria-hidden="true"
                />
              </span>
            </Link>
            {upNextLesson ? (
              <Link
                href={`/lesson/${upNextLesson.id}`}
                className="flex flex-col gap-0.5 border-t border-border pt-2.5 text-sm text-muted transition-colors hover:text-text"
              >
                <span>Up next</span>
                <span className="truncate font-medium text-text">
                  {upNextLesson.id} · {upNextLesson.skill}
                </span>
              </Link>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
          {settingsOpen ? (
            <div
              id="desktop-settings-panel"
              role="region"
              aria-label="Settings and account"
              className="flex flex-col gap-2 rounded-card border border-border-strong bg-surface-elevated p-3"
              style={{ boxShadow: "var(--shadow-popover)" }}
            >
              <AccountMenuLinks onNavigate={() => setSettingsOpen(false)} user={user} />
            </div>
          ) : null}

          <button
            type="button"
            aria-expanded={settingsOpen}
            aria-controls="desktop-settings-panel"
            onClick={() => setSettingsOpen((open) => !open)}
            className="flex min-h-11 w-full items-center gap-3 rounded-pill border border-transparent px-3 py-2 text-left text-sm text-muted transition-colors hover:border-border hover:bg-surface-elevated/70 hover:text-text"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-pill border border-border-strong bg-surface-elevated text-text">
              <User className="size-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-medium text-text">Settings</span>
              <span className="text-sm text-muted">Account</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile compact header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-surface-elevated/90 px-4 backdrop-blur-md md:hidden">
        <Logo href="/" className="px-0" />
        <button
          type="button"
          aria-expanded={settingsOpen}
          aria-controls="mobile-settings-panel"
          aria-label="Settings and account"
          onClick={() => setSettingsOpen((open) => !open)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill border border-border-strong bg-surface-elevated text-text transition-colors hover:bg-surface"
        >
          <User className="size-4" aria-hidden="true" />
        </button>

        {settingsOpen ? (
          <div
            id="mobile-settings-panel"
            role="region"
            aria-label="Settings and account"
            className="absolute top-14 right-4 z-50 flex w-60 flex-col gap-2 rounded-card border border-border-strong bg-surface-elevated p-3"
            style={{ boxShadow: "var(--shadow-popover)" }}
          >
            <AccountMenuLinks onNavigate={() => setSettingsOpen(false)} user={user} />
          </div>
        ) : null}
      </header>

      {/* Main page content */}
      <div className="flex min-w-0 flex-1 flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-12">
        {children}
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface-elevated/95 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const active = isNavItemActive(item.id, pathname);
            return (
              <li key={item.id}>
                <Link
                  href={getHref(item.id, item.href)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-14 flex-col items-center justify-center gap-1 px-0.5 py-2 text-sm font-medium tracking-[-0.01em] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                    active
                      ? "bg-surface/65 text-text"
                      : "text-muted hover:text-text"
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="mobileActiveNavIndicator"
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                      aria-hidden="true"
                      className="absolute inset-x-4 top-0 h-0.5 rounded-pill bg-[var(--stage-accent)]"
                    />
                  ) : null}
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="leading-none">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
    </MotionConfig>
  );
}

function AppShellFallback({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-bg text-text md:flex-row">
      <aside
        aria-label="Sidebar"
        className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-surface md:px-4 md:py-6"
      >
        <Logo href="/" className="mb-8 px-3" />
        <nav aria-label="Primary navigation" className="flex flex-1 flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const href =
              item.id === "lesson" ? `/lesson/${DEFAULT_LESSON_ID}` : item.href;
            return (
              <Link
                key={item.id}
                href={href}
                className="flex min-h-11 items-center gap-3 rounded-pill px-4 py-2 text-base font-medium text-muted"
              >
                <span aria-hidden="true" className="size-1.5 shrink-0" />
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-12">
        {children}
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <React.Suspense fallback={<AppShellFallback>{children}</AppShellFallback>}>
      <AppShellNav>{children}</AppShellNav>
    </React.Suspense>
  );
}
