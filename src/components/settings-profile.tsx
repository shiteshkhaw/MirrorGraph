"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { STAGES } from "@/lib/curriculum";

export function SettingsProfile() {
  const [displayName, setDisplayName] = React.useState("");
  const [dailyFocusStage, setDailyFocusStage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [status, setStatus] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (!res.ok) {
          return;
        }
        const data = (await res.json()) as {
          profile?: {
            display_name: string | null;
            daily_focus_stage: number;
          };
        };
        if (!cancelled && data.profile) {
          setDisplayName(data.profile.display_name ?? "");
          setDailyFocusStage(data.profile.daily_focus_stage ?? 1);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          dailyFocusStage,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        setError(data?.error ?? "Could not save profile right now.");
        return;
      }
      setStatus("Profile saved.");
    } catch {
      setError("Could not save profile right now.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="gap-4 p-6">
      <CardHeader className="gap-2">
        <h2 className="font-sans text-lg font-semibold text-text">Profile</h2>
        <CardDescription>
          Choose an optional display name for Circle groups and your preferred
          focus stage.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-display-name"
              className="text-sm font-medium text-text"
            >
              Display name{" "}
              <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="profile-display-name"
              type="text"
              maxLength={40}
              disabled={loading}
              value={displayName}
              onChange={(event) => {
                setDisplayName(event.target.value);
                setStatus(null);
              }}
              placeholder="How should Circle show your name?"
              className="min-h-11 w-full max-w-sm rounded-card border border-border-strong bg-bg px-4 text-base text-text placeholder:text-muted focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-focus-stage"
              className="text-sm font-medium text-text"
            >
              Focus stage
            </label>
            <select
              id="profile-focus-stage"
              disabled={loading}
              value={dailyFocusStage}
              onChange={(event) => {
                setDailyFocusStage(Number(event.target.value));
                setStatus(null);
              }}
              className="min-h-11 w-full max-w-sm rounded-card border border-border-strong bg-bg px-3 text-base text-text focus-visible:border-[var(--stage-accent)] focus-visible:outline-none"
            >
              {STAGES.map((stage) => (
                <option key={stage.stage} value={stage.stage}>
                  Stage {stage.stage} · {stage.title}
                </option>
              ))}
            </select>
          </div>

          {error ? (
            <p role="alert" className="text-sm text-[var(--color-stage-2)]">
              {error}
            </p>
          ) : null}
          {status ? (
            <p
              role="status"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--stage-accent)]"
            >
              <Check className="size-4" aria-hidden="true" />
              {status}
            </p>
          ) : null}

          <div>
            <Button
              type="submit"
              disabled={loading || saving}
              className="min-h-11 bg-[var(--stage-accent)] text-surface-elevated hover:opacity-92"
            >
              {saving ? "Saving..." : "Save profile"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
