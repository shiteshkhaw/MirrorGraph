"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  NotebookPen,
  Sun,
  User,
  Users,
} from "lucide-react";
import { cn } from "cn";
import {
  DEFAULT_LESSON_ID,
  extractLessonIdFromPath,
  isNavItemActive,
  LAST_LESSON_STORAGE_KEY,
  NAV_ITEMS,
  resolveLessonHref,
  type NavItemId,
} from "@/lib/navigation";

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

function AppShellNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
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

  const getHref = (id: NavItemId, fallback: string) =>
    id === "lesson" ? lessonHref : fallback;

  return (
    <div className="flex min-h-screen w-full flex-col bg-bg text-text md:flex-row">
      {/* Desktop left sidebar */}
      <aside
        aria-label="Sidebar"
        className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-surface md:px-4 md:py-6"
      >
        <Link
          href="/"
          className="mb-8 inline-flex min-h-11 items-center px-3 text-lg font-semibold tracking-tight text-text transition-colors hover:opacity-90"
        >
          MirrorGraph
        </Link>

        <nav aria-label="Primary navigation" className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const active = isNavItemActive(item.id, pathname);
            return (
              <Link
                key={item.id}
                href={getHref(item.id, item.href)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 items-center gap-3 rounded-pill px-4 py-2 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "bg-bg text-text"
                    : "text-muted hover:bg-bg/50 hover:text-text"
                )}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-pill bg-[var(--stage-accent)]"
                  />
                ) : (
                  <span aria-hidden="true" className="size-1.5 shrink-0" />
                )}
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-border pt-4">
          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Settings and privacy will be available once accounts are connected"
            className="flex min-h-11 w-full items-center gap-3 rounded-pill px-3 py-2 text-left text-sm text-muted opacity-75"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-pill border border-border bg-bg text-muted">
              <User className="size-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-medium text-text">Settings</span>
              <span className="text-sm text-muted">Coming soon</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile compact header */}
      <header className="flex h-14 items-center justify-between border-b border-border bg-surface px-4 md:hidden">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight text-text"
        >
          MirrorGraph
        </Link>
        <button
          type="button"
          disabled
          aria-disabled="true"
          aria-label="Settings and privacy (coming soon)"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill border border-border bg-bg text-muted opacity-75"
        >
          <User className="size-4" aria-hidden="true" />
        </button>
      </header>

      {/* Main page content */}
      <div className="flex min-w-0 flex-1 flex-col pb-24 md:pb-8">
        {children}
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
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
                    "relative flex min-h-11 flex-col items-center justify-center gap-1 px-1 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                    active ? "text-text" : "text-muted hover:text-text"
                  )}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 top-0 h-0.5 rounded-pill bg-[var(--stage-accent)]"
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
  );
}

function AppShellFallback({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-bg text-text md:flex-row">
      <aside
        aria-label="Sidebar"
        className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-surface md:px-4 md:py-6"
      >
        <Link
          href="/"
          className="mb-8 inline-flex min-h-11 items-center px-3 text-lg font-semibold tracking-tight text-text"
        >
          MirrorGraph
        </Link>
        <nav aria-label="Primary navigation" className="flex flex-1 flex-col gap-1">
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
      <div className="flex min-w-0 flex-1 flex-col pb-24 md:pb-8">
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
