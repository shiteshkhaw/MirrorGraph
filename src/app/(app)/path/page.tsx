import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PathClient } from "@/components/path-client";
import { Badge } from "@/components/ui/badge";
import { lessons, STAGES } from "@/lib/curriculum";

export default function PathPage() {
  return (
    <main
      className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-8 md:px-10 md:py-12"
      style={{ "--stage-accent": "var(--color-stage-1)" } as React.CSSProperties}
    >
      <header className="flex flex-col gap-4 border-b border-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge
            variant="outline"
            className="border-[var(--stage-accent)]/50 bg-surface-elevated text-[var(--stage-accent)]"
          >
            Stages 1 & 2 open · {lessons.length} of 72 lessons ready
          </Badge>
          <Link
            href="/today"
            className="inline-flex min-h-10 items-center gap-2 rounded-pill border border-border px-4 text-sm text-muted transition-colors hover:border-border-strong hover:text-text"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Today
          </Link>
        </div>
        <h1 className="text-text">Path</h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted">
          Six stages from noticing default reactions to navigating other people.
          Stages 1 and 2 are unlocked with 24 foundational lessons ready to read.
        </p>

        <div className="relative mt-2 aspect-[16/5] w-full overflow-hidden rounded-card border border-border-strong/70 bg-surface">
          <Image
            src="/images/stages-path.jpg"
            alt="Six ascending frosted-glass stages glowing in harmonious jewel tones"
            fill
            loading="eager"
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent to-transparent"
          />
        </div>
      </header>

      <PathClient stages={STAGES} lessons={lessons} unlockedStage={2} />
    </main>
  );
}
