import { getLessonById } from "@/lib/curriculum";

export const DEFAULT_LESSON_ID = "s1-01";
export const LAST_LESSON_STORAGE_KEY = "mirrorgraph:last-lesson-id";

export type NavItemId = "today" | "path" | "lesson" | "log" | "circle";

export interface NavItemConfig {
  id: NavItemId;
  label: string;
  href: string;
}

export const NAV_ITEMS: readonly NavItemConfig[] = [
  { id: "today", label: "Today", href: "/today" },
  { id: "path", label: "Path", href: "/path" },
  { id: "lesson", label: "Lesson", href: `/lesson/${DEFAULT_LESSON_ID}` },
  { id: "log", label: "Log", href: "/log" },
  { id: "circle", label: "Circle", href: "/circle" },
] as const;

export function getValidLessonId(candidate: string | null | undefined): string {
  if (candidate && getLessonById(candidate)) {
    return candidate;
  }
  return DEFAULT_LESSON_ID;
}

export function extractLessonIdFromPath(pathname: string): string | null {
  if (!pathname.startsWith("/lesson/")) {
    return null;
  }
  const segment = pathname.slice("/lesson/".length).split("/")[0];
  return segment && getLessonById(segment) ? segment : null;
}

export function resolveLessonHref(
  pathname: string,
  storedLessonId: string | null
): string {
  const fromPath = extractLessonIdFromPath(pathname);
  if (fromPath) {
    return `/lesson/${fromPath}`;
  }
  return `/lesson/${getValidLessonId(storedLessonId)}`;
}

export function isNavItemActive(id: NavItemId, pathname: string): boolean {
  switch (id) {
    case "today":
      return pathname === "/today" || pathname.startsWith("/today/");
    case "path":
      return pathname === "/path" || pathname.startsWith("/path/");
    case "lesson":
      return pathname === "/lesson" || pathname.startsWith("/lesson/");
    case "log":
      return pathname === "/log" || pathname.startsWith("/log/");
    case "circle":
      return pathname === "/circle" || pathname.startsWith("/circle/");
  }
}
