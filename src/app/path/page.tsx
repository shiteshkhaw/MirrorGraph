import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StageMap } from "@/components/stage-map";
import { lessons, STAGES } from "@/lib/curriculum";

export default function PathPage() {
  return (
    <main
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8"
      style={{ "--stage-accent": "var(--color-stage-1)" } as React.CSSProperties}
    >
      <header className="flex flex-col gap-3">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 rounded-pill border border-border px-4 py-1.5 text-sm text-muted transition-colors hover:border-muted hover:text-text"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </Link>
        <h1 className="text-text">Path</h1>
        <p className="text-base text-muted">
          Six stages from noticing default reactions to navigating other people.
          Stage 1 is open with two starter traps.
        </p>
      </header>

      <StageMap stages={STAGES} lessons={lessons} unlockedStage={1} />
    </main>
  );
}
