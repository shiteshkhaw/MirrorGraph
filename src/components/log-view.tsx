"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  Check,
  MessageSquareText,
  Pencil,
  Plus,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { MirrorCoachDrawer } from "@/components/mirror-coach-drawer";
import { Button } from "@/components/ui/button";
import { getLessonById, type Lesson } from "@/lib/curriculum";
import type { DrillRow, EntryRow } from "@/lib/schemas";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

type LogTab = "entries" | "reps";

export interface LogViewProps {
  availableLessons: readonly Lesson[];
}

export function LogView({ availableLessons }: LogViewProps) {
  const searchParams = useSearchParams();
  const initialSkillParam = searchParams.get("skill");
  const validInitialSkill =
    initialSkillParam && availableLessons.some((l) => l.id === initialSkillParam)
      ? initialSkillParam
      : availableLessons[0]?.id ?? "s1-01";

  const [tab, setTab] = React.useState<LogTab>("entries");

  // Entries state
  const [entries, setEntries] = React.useState<EntryRow[]>([]);
  const [hasMore, setHasMore] = React.useState(false);
  const [nextOffset, setNextOffset] = React.useState<number | null>(null);
  const [filterSkill, setFilterSkill] = React.useState<string>("");
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Composer state
  const [skillId, setSkillId] = React.useState(validInitialSkill);
  const [situation, setSituation] = React.useState("");
  const [defaultReaction, setDefaultReaction] = React.useState("");
  const [upgradeMove, setUpgradeMove] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editSituation, setEditSituation] = React.useState("");
  const [editReaction, setEditReaction] = React.useState("");
  const [editUpgrade, setEditUpgrade] = React.useState("");
  const [savingEdit, setSavingEdit] = React.useState(false);

  // Drills state
  const [drills, setDrills] = React.useState<DrillRow[]>([]);
  const [drillsLoaded, setDrillsLoaded] = React.useState(false);
  const [updatingDrillId, setUpdatingDrillId] = React.useState<string | null>(
    null
  );

  // Mirror Coach drawer state
  const [coachTarget, setCoachTarget] = React.useState<{
    lessonId: string;
    skill: string;
    situation: string;
    reaction: string;
  } | null>(null);

  const loadEntries = React.useCallback(
    async (skill: string, offset = 0, append = false) => {
      try {
        const params = new URLSearchParams({
          limit: "20",
          offset: String(offset),
        });
        if (skill) {
          params.set("skillId", skill);
        }
        const res = await fetch(`/api/entries?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          setError(data?.error ?? "Could not load your log right now.");
          return;
        }
        const data = (await res.json()) as {
          entries?: EntryRow[];
          hasMore?: boolean;
          nextOffset?: number | null;
        };
        const rows = data.entries ?? [];
        setEntries((prev) => (append ? [...prev, ...rows] : rows));
        setHasMore(Boolean(data.hasMore));
        setNextOffset(data.nextOffset ?? null);
        setError(null);
      } catch {
        setError("Could not load your log right now.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  React.useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const params = new URLSearchParams({ limit: "20", offset: "0" });
        if (filterSkill) {
          params.set("skillId", filterSkill);
        }
        const res = await fetch(`/api/entries?${params.toString()}`, {
          cache: "no-store",
        });
        if (!cancelled && res.ok) {
          const data = (await res.json()) as {
            entries?: EntryRow[];
            hasMore?: boolean;
            nextOffset?: number | null;
          };
          setEntries(data.entries ?? []);
          setHasMore(Boolean(data.hasMore));
          setNextOffset(data.nextOffset ?? null);
          setError(null);
        } else if (!cancelled) {
          const data = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          setError(data?.error ?? "Could not load your log right now.");
        }
      } catch {
        if (!cancelled) {
          setError("Could not load your log right now.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [filterSkill]);

  React.useEffect(() => {
    if (tab !== "reps" || drillsLoaded) {
      return;
    }
    let cancelled = false;
    async function loadDrills() {
      try {
        const res = await fetch("/api/drills?limit=50", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { drills?: DrillRow[] };
          if (!cancelled) {
            setDrills(data.drills ?? []);
            setDrillsLoaded(true);
          }
        }
      } catch {
        // Leave drills empty on error
      }
    }
    void loadDrills();
    return () => {
      cancelled = true;
    };
  }, [tab, drillsLoaded]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillId,
          situation,
          defaultReaction,
          upgradeMove,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        entry?: EntryRow;
        error?: string;
      } | null;

      if (!res.ok || !data?.entry) {
        setFormError(data?.error ?? "Could not save your reflection.");
        return;
      }

      if (!filterSkill || filterSkill === data.entry.skill_id) {
        setEntries((prev) => [data.entry!, ...prev]);
      }
      setSituation("");
      setDefaultReaction("");
      setUpgradeMove("");
    } catch {
      setFormError("Could not save your reflection.");
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(entry: EntryRow) {
    setEditingId(entry.id);
    setEditSituation(entry.situation ?? "");
    setEditReaction(entry.default_reaction ?? "");
    setEditUpgrade(entry.upgrade_move ?? "");
  }

  async function saveEdit(id: string) {
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/entries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          situation: editSituation,
          defaultReaction: editReaction,
          upgradeMove: editUpgrade,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        entry?: EntryRow;
      } | null;
      if (res.ok && data?.entry) {
        setEntries((prev) =>
          prev.map((item) => (item.id === id ? data.entry! : item))
        );
        setEditingId(null);
      }
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/entries/${id}`, { method: "DELETE" });
      if (res.ok) {
        setEntries((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDrillFeedback(drillId: string, wasInsightful: boolean) {
    setUpdatingDrillId(drillId);
    try {
      const res = await fetch(`/api/drills/${drillId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wasInsightful }),
      });
      const data = (await res.json().catch(() => null)) as {
        drill?: DrillRow;
      } | null;
      if (res.ok && data?.drill) {
        setDrills((prev) =>
          prev.map((item) => (item.id === drillId ? data.drill! : item))
        );
      }
    } finally {
      setUpdatingDrillId(null);
    }
  }

  const [weekCutoffMs] = React.useState(
    () => (typeof window === "undefined" ? 0 : Date.now() - 7 * 86_400_000)
  );

  // Real last-7-days patterns computed strictly from user's saved entries.
  const weeklyPatterns = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of entries) {
      if (new Date(entry.created_at).getTime() >= weekCutoffMs) {
        counts.set(entry.skill_id, (counts.get(entry.skill_id) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [entries, weekCutoffMs]);

  return (
    <MotionConfig reducedMotion="user">
      <MirrorCoachDrawer
        open={coachTarget !== null}
        onClose={() => setCoachTarget(null)}
        lessonId={coachTarget?.lessonId ?? "s1-01"}
        lessonSkill={coachTarget?.skill ?? "Mirror Coach"}
        initialSituation={coachTarget?.situation ?? ""}
        initialReaction={coachTarget?.reaction ?? ""}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-12">
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_STANDARD }}
          className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6"
        >
          <div className="flex flex-col gap-2">
            <h1 className="text-text">Log</h1>
            <p className="text-base text-muted">
              Private history of Caught Myself moments, recurring patterns, and
              reps you tried.
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Log view"
            className="flex gap-1 rounded-pill border border-border bg-surface p-1"
          >
            {(
              [
                { id: "entries", label: "Reflections" },
                { id: "reps", label: "Practice reps" },
              ] as const
            ).map((item) => {
              const selected = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(item.id)}
                  className={
                    selected
                      ? "min-h-10 rounded-pill border border-border-strong bg-surface-elevated px-4 text-sm font-medium text-text shadow-sm"
                      : "min-h-10 rounded-pill px-4 text-sm font-medium text-muted hover:text-text"
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </motion.header>

        {tab === "reps" ? (
          <section
            aria-label="Practice reps history"
            className="flex flex-col gap-5"
          >
            <p className="text-base text-muted">
              Quick optional check-in on reps you chose to try. No streaks, no
              scores.
            </p>

            {drills.length === 0 ? (
              <div className="rounded-[20px] border border-border bg-surface p-8 text-center">
                <h2 className="font-[family-name:var(--font-display)] text-[1.75rem] text-text">
                  No saved reps yet
                </h2>
                <p className="mt-2 text-base text-muted">
                  Choose &ldquo;I&apos;ll try this today&rdquo; at the end of a
                  lesson to keep track of it here.
                </p>
                <div className="mt-4">
                  <Button asChild variant="outline" className="min-h-11 bg-surface-elevated">
                    <Link href="/path">
                      Browse Path
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {drills.map((drill) => {
                  const lesson = getLessonById(drill.lesson_id);
                  return (
                    <li
                      key={drill.id}
                      className="flex flex-col justify-between gap-4 rounded-[20px] border border-border bg-surface p-5"
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Link
                            href={`/lesson/${drill.lesson_id}`}
                            className="text-sm font-medium text-[var(--stage-accent)] hover:underline"
                          >
                            {drill.lesson_id} · {lesson?.skill ?? "Lesson"}
                          </Link>
                          <span className="text-sm text-muted">
                            {new Date(drill.created_at).toLocaleDateString(
                              undefined,
                              { month: "short", day: "numeric" }
                            )}
                          </span>
                        </div>
                        {lesson?.challenge ? (
                          <p className="text-sm leading-relaxed text-muted">
                            {lesson.challenge}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                        <span className="mr-1 text-sm text-muted">
                          Did this help?
                        </span>
                        <button
                          type="button"
                          disabled={updatingDrillId === drill.id}
                          onClick={() =>
                            void handleDrillFeedback(drill.id, true)
                          }
                          className={
                            drill.was_insightful === true
                              ? "inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-[var(--stage-accent)] bg-[var(--stage-accent)] px-3.5 text-sm font-medium text-surface-elevated"
                              : "inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border bg-bg px-3.5 text-sm text-muted hover:text-text"
                          }
                        >
                          <ThumbsUp className="size-3.5" aria-hidden="true" />
                          Helpful
                        </button>
                        <button
                          type="button"
                          disabled={updatingDrillId === drill.id}
                          onClick={() =>
                            void handleDrillFeedback(drill.id, false)
                          }
                          className={
                            drill.was_insightful === false
                              ? "inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border-strong bg-surface-elevated px-3.5 text-sm font-medium text-text"
                              : "inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border bg-bg px-3.5 text-sm text-muted hover:text-text"
                          }
                        >
                          <ThumbsDown className="size-3.5" aria-hidden="true" />
                          Not really
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Composer */}
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.04, ease: EASE_STANDARD }}
              aria-labelledby="log-form-heading"
              className="glass-panel flex flex-col gap-5 rounded-[20px] p-6 lg:col-span-5"
            >
              <div className="flex flex-col gap-1">
                <h2
                  id="log-form-heading"
                  className="font-[family-name:var(--font-display)] text-[1.75rem] leading-tight text-text"
                >
                  Catch a moment
                </h2>
                <p className="text-sm text-muted">
                  Saved privately to your account. Max 280 characters per note.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="entry-skill"
                    className="text-sm font-medium text-text"
                  >
                    Skill pattern
                  </label>
                  <select
                    id="entry-skill"
                    value={skillId}
                    onChange={(event) => setSkillId(event.target.value)}
                    className="min-h-11 w-full rounded-card border border-border-strong bg-surface-elevated px-3 text-base text-text focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                  >
                    {availableLessons.map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>
                        {lesson.id} · {lesson.skill}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="entry-situation"
                      className="text-sm font-medium text-text"
                    >
                      Situation
                    </label>
                    <span className="text-sm text-muted">
                      {situation.length}/280
                    </span>
                  </div>
                  <textarea
                    id="entry-situation"
                    rows={2}
                    maxLength={280}
                    value={situation}
                    onChange={(event) => setSituation(event.target.value)}
                    placeholder="What happened just before the reaction?"
                    className="w-full rounded-card border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="entry-reaction"
                      className="text-sm font-medium text-text"
                    >
                      Default reaction
                    </label>
                    <span className="text-sm text-muted">
                      {defaultReaction.length}/280
                    </span>
                  </div>
                  <textarea
                    id="entry-reaction"
                    rows={2}
                    maxLength={280}
                    value={defaultReaction}
                    onChange={(event) => setDefaultReaction(event.target.value)}
                    placeholder="What did autopilot push you to think or do?"
                    className="w-full rounded-card border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="entry-upgrade"
                      className="text-sm font-medium text-text"
                    >
                      Small upgrade move
                    </label>
                    <span className="text-sm text-muted">
                      {upgradeMove.length}/280
                    </span>
                  </div>
                  <textarea
                    id="entry-upgrade"
                    rows={2}
                    maxLength={280}
                    value={upgradeMove}
                    onChange={(event) => setUpgradeMove(event.target.value)}
                    placeholder="One calmer shift you want to try next time."
                    className="w-full rounded-card border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                  />
                </div>

                {formError ? (
                  <p
                    role="alert"
                    className="rounded-card border border-[var(--color-stage-2)]/40 bg-surface p-3 text-sm text-text"
                  >
                    {formError}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  disabled={submitting}
                  className="min-h-11 w-fit bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {submitting ? "Saving..." : "Save entry"}
                </Button>
              </form>
            </motion.section>

            {/* History list + weekly pattern summary + filters */}
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08, ease: EASE_STANDARD }}
              aria-labelledby="log-history-heading"
              className="flex flex-col gap-6 lg:col-span-7"
            >
              {weeklyPatterns.length > 0 ? (
                <div className="flex flex-col gap-3 rounded-[20px] border border-border bg-surface p-5">
                  <h3 className="text-text">This week&apos;s patterns</h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLoading(true);
                        setFilterSkill("");
                      }}
                      className={
                        filterSkill === ""
                          ? "min-h-10 rounded-pill border border-[var(--stage-accent)] bg-[var(--stage-accent)] px-4 text-sm font-medium text-surface-elevated"
                          : "min-h-10 rounded-pill border border-border-strong bg-surface-elevated px-4 text-sm text-text hover:border-[var(--stage-accent)]"
                      }
                    >
                      All
                    </button>
                    {weeklyPatterns.map(([id, count]) => {
                      const lesson = getLessonById(id);
                      const selected = filterSkill === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setLoading(true);
                            setFilterSkill(selected ? "" : id);
                          }}
                          className={
                            selected
                              ? "inline-flex min-h-10 items-center gap-2 rounded-pill border border-[var(--stage-accent)] bg-[var(--stage-accent)] px-4 text-sm font-medium text-surface-elevated"
                              : "inline-flex min-h-10 items-center gap-2 rounded-pill border border-border-strong bg-surface-elevated px-4 text-sm text-text transition-colors hover:border-[var(--stage-accent)]"
                          }
                        >
                          <span
                            className={
                              selected
                                ? "font-semibold"
                                : "font-medium text-[var(--stage-accent)]"
                            }
                          >
                            {count}×
                          </span>
                          <span>{lesson?.skill ?? id}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-2">
                <h2
                  id="log-history-heading"
                  className="font-[family-name:var(--font-display)] text-[1.75rem] leading-tight text-text"
                >
                  Saved reflections
                </h2>
                <span className="text-sm text-muted">
                  {loading
                    ? "Loading..."
                    : `${entries.length}${hasMore ? "+" : ""} shown`}
                </span>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="rounded-card border border-[var(--color-stage-2)]/40 bg-surface p-5 text-sm text-text"
                >
                  {error}
                </div>
              ) : loading ? (
                <div className="flex flex-col gap-3" aria-busy="true">
                  {[0, 1].map((idx) => (
                    <div
                      key={idx}
                      className="h-28 rounded-[20px] border border-border bg-surface p-5"
                    />
                  ))}
                </div>
              ) : entries.length === 0 ? (
                <div className="overflow-hidden rounded-[20px] border border-border bg-surface">
                  <div className="relative aspect-[16/6] w-full">
                    <Image
                      src="/images/reflection-still.jpg"
                      alt="Still water ceramic bowl in soft morning sunlight"
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent"
                    />
                  </div>
                  <div className="flex flex-col gap-3 p-6">
                    <h3 className="text-text">No entries yet</h3>
                    <p className="text-base leading-relaxed text-muted">
                      {filterSkill
                        ? "No entries match this filter yet."
                        : "Your first reflection appears here as soon as you log a moment on the left."}
                    </p>
                    <div className="pt-1">
                      <Button asChild variant="outline" className="min-h-11 bg-surface-elevated">
                        <Link href="/today">
                          Open Today&apos;s rep
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <ul className="flex flex-col gap-4">
                    {entries.map((entry) => {
                      const lesson = getLessonById(entry.skill_id);
                      const isEditing = editingId === entry.id;
                      return (
                        <li
                          key={entry.id}
                          className="flex flex-col gap-3 rounded-[20px] border border-border bg-surface p-6"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/lesson/${entry.skill_id}`}
                                className="inline-flex items-center gap-2 rounded-pill border border-[var(--stage-accent)]/45 bg-surface-elevated px-3 py-1 text-sm font-medium text-[var(--stage-accent)] hover:opacity-85"
                              >
                                {entry.skill_id} · {lesson?.skill ?? "Skill"}
                              </Link>
                              <span className="text-sm text-muted">
                                {new Date(entry.created_at).toLocaleDateString(
                                  undefined,
                                  {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  }
                                )}
                              </span>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setCoachTarget({
                                    lessonId: entry.skill_id,
                                    skill: lesson?.skill ?? entry.skill_id,
                                    situation: entry.situation ?? "",
                                    reaction: entry.default_reaction ?? "",
                                  })
                                }
                                aria-label="Ask Mirror Coach about this entry"
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border px-3 text-sm text-muted transition-colors hover:border-[var(--stage-accent)] hover:text-text"
                              >
                                <MessageSquareText
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                Coach
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  isEditing
                                    ? setEditingId(null)
                                    : startEdit(entry)
                                }
                                aria-label="Edit entry"
                                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-pill border border-transparent text-muted transition-colors hover:border-border hover:bg-surface-elevated hover:text-text"
                              >
                                {isEditing ? (
                                  <X className="size-4" aria-hidden="true" />
                                ) : (
                                  <Pencil className="size-4" aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                disabled={deletingId === entry.id}
                                onClick={() => void handleDelete(entry.id)}
                                aria-label="Delete entry"
                                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-pill border border-transparent text-muted transition-colors hover:border-border hover:bg-surface-elevated hover:text-text disabled:opacity-50"
                              >
                                <Trash2 className="size-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="flex flex-col gap-3 pt-1">
                              <textarea
                                rows={2}
                                maxLength={280}
                                value={editSituation}
                                onChange={(e) =>
                                  setEditSituation(e.target.value)
                                }
                                placeholder="Situation"
                                className="w-full rounded-card border border-border-strong bg-bg px-3 py-2 text-base text-text"
                              />
                              <textarea
                                rows={2}
                                maxLength={280}
                                value={editReaction}
                                onChange={(e) =>
                                  setEditReaction(e.target.value)
                                }
                                placeholder="Default reaction"
                                className="w-full rounded-card border border-border-strong bg-bg px-3 py-2 text-base text-text"
                              />
                              <textarea
                                rows={2}
                                maxLength={280}
                                value={editUpgrade}
                                onChange={(e) =>
                                  setEditUpgrade(e.target.value)
                                }
                                placeholder="Small upgrade move"
                                className="w-full rounded-card border border-border-strong bg-bg px-3 py-2 text-base text-text"
                              />
                              <div className="flex gap-2">
                                <Button
                                  type="button"
                                  disabled={savingEdit}
                                  onClick={() => void saveEdit(entry.id)}
                                  className="min-h-10 bg-[var(--stage-accent)] text-surface-elevated"
                                >
                                  <Check className="size-4" aria-hidden="true" />
                                  {savingEdit ? "Saving..." : "Save"}
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => setEditingId(null)}
                                  className="min-h-10"
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              {entry.situation ? (
                                <p className="text-base leading-relaxed text-text">
                                  <span className="font-semibold">
                                    Situation:{" "}
                                  </span>
                                  {entry.situation}
                                </p>
                              ) : null}
                              {entry.default_reaction ? (
                                <p className="text-base leading-relaxed text-muted">
                                  <span className="font-semibold text-text">
                                    Default reaction:{" "}
                                  </span>
                                  {entry.default_reaction}
                                </p>
                              ) : null}
                              {entry.upgrade_move ? (
                                <p className="rounded-card border border-[var(--stage-accent)]/35 bg-surface-elevated px-4 py-3 text-base leading-relaxed text-text">
                                  <span className="font-semibold text-[var(--stage-accent)]">
                                    Upgrade move:{" "}
                                  </span>
                                  {entry.upgrade_move}
                                </p>
                              ) : null}
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {hasMore && nextOffset !== null ? (
                    <div>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={loadingMore}
                        onClick={() => {
                          setLoadingMore(true);
                          void loadEntries(filterSkill, nextOffset, true);
                        }}
                        className="min-h-11 bg-surface-elevated"
                      >
                        {loadingMore ? "Loading..." : "Load more"}
                      </Button>
                    </div>
                  ) : null}
                </>
              )}
            </motion.section>
          </div>
        )}
      </main>
    </MotionConfig>
  );
}
