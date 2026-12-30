"use client";

import * as React from "react";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import { Check, Copy, LogOut, Plus, Send, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getLessonById, type Lesson } from "@/lib/curriculum";
import type { CirclePostRow } from "@/lib/schemas";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

interface CircleGroupMember {
  displayName: string;
  isYou: boolean;
  joinedAt: string;
}

interface CircleGroupItem {
  id: string;
  name: string;
  inviteCode: string;
  isCreator: boolean;
  createdAt: string;
  members: CircleGroupMember[];
}

export interface CircleViewProps {
  availableLessons: readonly Lesson[];
}

export function CircleView({ availableLessons }: CircleViewProps) {
  const [posts, setPosts] = React.useState<CirclePostRow[]>([]);
  const [groups, setGroups] = React.useState<CircleGroupItem[]>([]);
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [lessonId, setLessonId] = React.useState("");
  const [takeaway, setTakeaway] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const [newGroupName, setNewGroupName] = React.useState("");
  const [joinCode, setJoinCode] = React.useState("");
  const [groupMessage, setGroupMessage] = React.useState<string | null>(null);
  const [groupError, setGroupError] = React.useState<string | null>(null);
  const [groupBusy, setGroupBusy] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const loadAll = React.useCallback(async () => {
    try {
      const [postsRes, groupsRes] = await Promise.all([
        fetch("/api/circle", { cache: "no-store" }),
        fetch("/api/circle/groups", { cache: "no-store" }),
      ]);

      if (postsRes.ok) {
        const data = (await postsRes.json()) as {
          posts?: CirclePostRow[];
          currentUserId?: string;
        };
        setPosts(data.posts ?? []);
        setCurrentUserId(data.currentUserId ?? null);
      } else {
        const err = (await postsRes.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(err?.error ?? "Could not load Circle posts right now.");
      }

      if (groupsRes.ok) {
        const groupData = (await groupsRes.json()) as {
          groups?: CircleGroupItem[];
        };
        setGroups(groupData.groups ?? []);
      }
    } catch {
      setError("Could not load Circle posts right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const [postsRes, groupsRes] = await Promise.all([
          fetch("/api/circle", { cache: "no-store" }),
          fetch("/api/circle/groups", { cache: "no-store" }),
        ]);

        if (!cancelled && postsRes.ok) {
          const data = (await postsRes.json()) as {
            posts?: CirclePostRow[];
            currentUserId?: string;
          };
          setPosts(data.posts ?? []);
          setCurrentUserId(data.currentUserId ?? null);
        } else if (!cancelled) {
          const err = (await postsRes.json().catch(() => null)) as {
            error?: string;
          } | null;
          setError(err?.error ?? "Could not load Circle posts right now.");
        }

        if (!cancelled && groupsRes.ok) {
          const groupData = (await groupsRes.json()) as {
            groups?: CircleGroupItem[];
          };
          setGroups(groupData.groups ?? []);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load Circle posts right now.");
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
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/circle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, takeaway }),
      });
      const data = (await res.json().catch(() => null)) as {
        post?: CirclePostRow;
        error?: string;
      } | null;

      if (!res.ok || !data?.post) {
        setFormError(data?.error ?? "Could not share takeaway.");
        return;
      }

      setPosts((prev) => [data.post!, ...prev]);
      setTakeaway("");
      setLessonId("");
    } catch {
      setFormError("Could not share takeaway.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/circle/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPosts((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCreateGroup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGroupError(null);
    setGroupMessage(null);
    setGroupBusy(true);
    try {
      const res = await fetch("/api/circle/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newGroupName }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        setGroupError(data?.error ?? "Could not create group.");
        return;
      }
      setNewGroupName("");
      setGroupMessage("Group created. Share the invite code with your friends.");
      await loadAll();
    } catch {
      setGroupError("Could not create group.");
    } finally {
      setGroupBusy(false);
    }
  }

  async function handleJoinGroup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGroupError(null);
    setGroupMessage(null);
    setGroupBusy(true);
    try {
      const res = await fetch("/api/circle/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteCode: joinCode }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        setGroupError(data?.error ?? "Could not join group.");
        return;
      }
      setJoinCode("");
      setGroupMessage("Joined circle group.");
      await loadAll();
    } catch {
      setGroupError("Could not join group.");
    } finally {
      setGroupBusy(false);
    }
  }

  async function handleLeaveGroup(groupId: string) {
    setGroupError(null);
    setGroupMessage(null);
    setGroupBusy(true);
    try {
      const res = await fetch("/api/circle/leave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId }),
      });
      if (res.ok) {
        setGroupMessage("Left circle group.");
        await loadAll();
      }
    } finally {
      setGroupBusy(false);
    }
  }

  async function handleCopyCode(groupId: string, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(groupId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard may be unavailable; code remains visibly selectable.
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-12">
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_STANDARD }}
          className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6"
        >
          <div className="flex flex-col gap-2">
            <h1 className="text-text">Circle</h1>
            <p className="text-base text-muted">
              Optional shared takeaways inside small private groups — never raw
              private logs.
            </p>
          </div>
          <Badge variant="outline" className="bg-surface-elevated text-muted">
            <Users className="size-3.5" aria-hidden="true" />
            Private groups (up to 12)
          </Badge>
        </motion.header>

        {/* Private Groups Management */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: EASE_STANDARD }}
          aria-labelledby="circle-groups-heading"
          className="flex flex-col gap-5 rounded-[20px] border border-border bg-surface p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="circle-groups-heading"
              className="font-[family-name:var(--font-display)] text-[1.6rem] leading-tight text-text"
            >
              Your private circles
            </h2>
            <span className="text-sm text-muted">
              {groups.length} joined
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <form
              onSubmit={handleCreateGroup}
              className="flex flex-col gap-3 rounded-card border border-border bg-surface-elevated p-4 sm:flex-row sm:items-end"
            >
              <div className="flex flex-1 flex-col gap-1.5">
                <label
                  htmlFor="new-group-name"
                  className="text-sm font-medium text-text"
                >
                  Create a circle
                </label>
                <input
                  id="new-group-name"
                  type="text"
                  maxLength={60}
                  required
                  value={newGroupName}
                  onChange={(event) => setNewGroupName(event.target.value)}
                  placeholder="e.g., Sunday reflection crew"
                  className="min-h-11 w-full rounded-card border border-border-strong bg-bg px-3 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                />
              </div>
              <Button
                type="submit"
                disabled={groupBusy}
                className="min-h-11 shrink-0 bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
              >
                <Plus className="size-4" aria-hidden="true" />
                Create
              </Button>
            </form>

            <form
              onSubmit={handleJoinGroup}
              className="flex flex-col gap-3 rounded-card border border-border bg-surface-elevated p-4 sm:flex-row sm:items-end"
            >
              <div className="flex flex-1 flex-col gap-1.5">
                <label
                  htmlFor="join-group-code"
                  className="text-sm font-medium text-text"
                >
                  Join with invite code
                </label>
                <input
                  id="join-group-code"
                  type="text"
                  maxLength={16}
                  required
                  value={joinCode}
                  onChange={(event) =>
                    setJoinCode(event.target.value.toUpperCase())
                  }
                  placeholder="Enter 10-character code"
                  className="min-h-11 w-full rounded-card border border-border-strong bg-bg px-3 text-base uppercase text-text placeholder:normal-case placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                />
              </div>
              <Button
                type="submit"
                variant="outline"
                disabled={groupBusy}
                className="min-h-11 shrink-0 bg-bg"
              >
                Join
              </Button>
            </form>
          </div>

          {groupError ? (
            <p
              role="alert"
              className="rounded-card border border-[var(--color-stage-2)]/40 bg-bg p-3 text-sm text-text"
            >
              {groupError}
            </p>
          ) : null}
          {groupMessage ? (
            <p
              role="status"
              className="rounded-card border border-[var(--stage-accent)]/40 bg-bg p-3 text-sm text-text"
            >
              {groupMessage}
            </p>
          ) : null}

          {groups.length > 0 ? (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {groups.map((group) => (
                <li
                  key={group.id}
                  className="flex flex-col gap-3 rounded-card border border-border bg-bg p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-base font-semibold text-text">
                        {group.name}
                      </span>
                      <span className="text-sm text-muted">
                        {group.members.length}{" "}
                        {group.members.length === 1 ? "member" : "members"}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={groupBusy}
                      onClick={() => void handleLeaveGroup(group.id)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border px-3 text-sm text-muted transition-colors hover:border-border-strong hover:text-text"
                    >
                      <LogOut className="size-3.5" aria-hidden="true" />
                      Leave
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface px-3 py-2 text-sm">
                    <span className="font-mono text-text">
                      {group.inviteCode}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyCode(group.id, group.inviteCode)
                      }
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-pill px-2.5 text-sm font-medium text-[var(--stage-accent)] hover:bg-surface-elevated"
                    >
                      {copiedId === group.id ? (
                        <>
                          <Check className="size-3.5" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" aria-hidden="true" />
                          Copy code
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {group.members.map((member, idx) => (
                      <Badge
                        key={`${group.id}-m-${idx}`}
                        variant="outline"
                        className="bg-surface text-muted"
                      >
                        {member.isYou ? `${member.displayName} (you)` : member.displayName}
                      </Badge>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </motion.section>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Composer */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.04, ease: EASE_STANDARD }}
            aria-labelledby="circle-compose-heading"
            className="glass-panel flex flex-col gap-5 rounded-[20px] p-6 lg:col-span-5"
          >
            <div className="flex flex-col gap-1">
              <h2
                id="circle-compose-heading"
                className="font-[family-name:var(--font-display)] text-[1.75rem] leading-tight text-text"
              >
                Share 1 lesson
              </h2>
              <p className="text-sm text-muted">
                Keep it short and focused on what helped you pause or reframe.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="circle-lesson"
                  className="text-sm font-medium text-text"
                >
                  Related lesson{" "}
                  <span className="font-normal text-muted">(optional)</span>
                </label>
                <select
                  id="circle-lesson"
                  value={lessonId}
                  onChange={(event) => setLessonId(event.target.value)}
                  className="min-h-11 w-full rounded-card border border-border-strong bg-surface-elevated px-3 text-base text-text focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
                >
                  <option value="">None</option>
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
                    htmlFor="circle-takeaway"
                    className="text-sm font-medium text-text"
                  >
                    Takeaway
                  </label>
                  <span className="text-sm text-muted">
                    {takeaway.length}/280
                  </span>
                </div>
                <textarea
                  id="circle-takeaway"
                  rows={4}
                  maxLength={280}
                  required
                  value={takeaway}
                  onChange={(event) => setTakeaway(event.target.value)}
                  placeholder="One small insight worth sharing..."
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
                <Send className="size-4" aria-hidden="true" />
                {submitting ? "Sharing..." : "Share takeaway"}
              </Button>
            </form>
          </motion.section>

          {/* Feed */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: EASE_STANDARD }}
            aria-labelledby="circle-feed-heading"
            className="flex flex-col gap-5 lg:col-span-7"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="circle-feed-heading"
                className="font-[family-name:var(--font-display)] text-[1.75rem] leading-tight text-text"
              >
                Shared takeaways
              </h2>
              <span className="text-sm text-muted">
                {loading ? "Loading..." : `${posts.length} shared`}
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
                    className="h-24 rounded-[20px] border border-border bg-surface p-5"
                  />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="flex flex-col gap-3 rounded-[20px] border border-border bg-surface p-8 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-pill border border-border-strong bg-surface-elevated text-muted">
                  <Users className="size-5" aria-hidden="true" />
                </span>
                <h3 className="text-text">Nothing shared yet</h3>
                <p className="mx-auto max-w-md text-base leading-relaxed text-muted">
                  Share one takeaway on the left or join a friend&apos;s circle
                  above. Zero mock members or fake quotes.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-4">
                {posts.map((post) => {
                  const lesson = post.lesson_id
                    ? getLessonById(post.lesson_id)
                    : undefined;
                  const isOwn = currentUserId === post.user_id;
                  return (
                    <li
                      key={post.id}
                      className="flex flex-col gap-3 rounded-[20px] border border-border bg-surface p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="bg-surface-elevated text-text">
                            {isOwn ? "You" : "Circle member"}
                          </Badge>
                          {lesson ? (
                            <Link
                              href={`/lesson/${lesson.id}`}
                              className="rounded-pill border border-[var(--stage-accent)]/40 bg-surface-elevated px-3 py-1 text-sm font-medium text-[var(--stage-accent)] hover:opacity-85"
                            >
                              {lesson.id} · {lesson.skill}
                            </Link>
                          ) : null}
                          <span className="text-sm text-muted">
                            {new Date(post.created_at).toLocaleDateString(
                              undefined,
                              { month: "short", day: "numeric", year: "numeric" }
                            )}
                          </span>
                        </div>
                        {isOwn ? (
                          <button
                            type="button"
                            disabled={deletingId === post.id}
                            onClick={() => void handleDelete(post.id)}
                            aria-label="Delete shared takeaway"
                            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-pill border border-transparent text-muted transition-colors hover:border-border hover:bg-surface-elevated hover:text-text disabled:opacity-50"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                      <p className="text-base leading-relaxed text-text">
                        {post.takeaway}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
}
