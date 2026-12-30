"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export function SettingsActions() {
  const router = useRouter();
  const [confirmText, setConfirmText] = React.useState("");
  const [exportStatus, setExportStatus] = React.useState<string | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [isExporting, setIsExporting] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const canDelete = confirmText === "DELETE" && !isDeleting;

  async function handleExport() {
    setExportStatus(null);
    setIsExporting(true);
    try {
      const response = await fetch("/api/account/export", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        setExportStatus("Could not export your data right now.");
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "mirrorgraph-export.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
      setExportStatus("Export downloaded as mirrorgraph-export.json.");
    } catch {
      setExportStatus("Could not export your data right now.");
    } finally {
      setIsExporting(false);
    }
  }

  async function handleDelete(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (confirmText !== "DELETE") {
      return;
    }

    setDeleteError(null);
    setIsDeleting(true);

    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: confirmText }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setDeleteError(
          data?.error ?? "Could not delete your account right now."
        );
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setDeleteError("Could not delete your account right now.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="gap-4 p-6">
        <CardHeader className="gap-2">
          <h2 className="font-sans text-lg font-semibold text-text">
            Export your data
          </h2>
          <CardDescription>
            Download a JSON file containing your account metadata, private
            reflections, practice reps, and shared posts.
          </CardDescription>
        </CardHeader>
        <CardContent className="gap-3">
          <div>
            <Button
              type="button"
              variant="outline"
              disabled={isExporting}
              onClick={handleExport}
              className="min-h-11"
            >
              <Download className="size-4" aria-hidden="true" />
              {isExporting ? "Preparing export..." : "Export data (JSON)"}
            </Button>
          </div>
          {exportStatus ? (
            <p role="status" className="text-sm text-muted">
              {exportStatus}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="gap-4 p-6">
        <CardHeader className="gap-2">
          <h2 className="font-sans text-lg font-semibold text-text">
            Delete account
          </h2>
          <CardDescription>
            Permanently deletes your sign-in account and cascades deletion of
            all your entries, practice reps, and posts. This cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent className="gap-4">
          <form onSubmit={handleDelete} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="delete-confirmation"
                className="text-sm font-medium text-text"
              >
                Type DELETE to confirm
              </label>
              <input
                id="delete-confirmation"
                name="confirmation"
                type="text"
                autoComplete="off"
                value={confirmText}
                onChange={(event) => {
                  setConfirmText(event.target.value);
                  if (deleteError) {
                    setDeleteError(null);
                  }
                }}
                placeholder="DELETE"
                className="min-h-11 w-full max-w-xs rounded-card border border-border bg-bg px-4 text-base text-text placeholder:text-muted focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              />
            </div>

            {deleteError ? (
              <p role="alert" className="text-sm text-muted">
                {deleteError}
              </p>
            ) : null}

            <div>
              <Button
                type="submit"
                variant="outline"
                disabled={!canDelete}
                className="min-h-11"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {isDeleting ? "Deleting account..." : "Delete my account"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
