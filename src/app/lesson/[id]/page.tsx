import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { TrapCard } from "@/components/trap-card";
import { getLessonById, getStageMeta, lessons } from "@/lib/curriculum";

export function generateStaticParams() {
  return lessons.map((lesson) => ({ id: lesson.id }));
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lesson = getLessonById(id);

  if (!lesson) {
    notFound();
  }

  const stageMeta = getStageMeta(lesson.stage);
  if (!stageMeta) {
    notFound();
  }

  const currentIndex = lessons.findIndex((item) => item.id === lesson.id);
  const previousLesson =
    currentIndex > 0 ? lessons[currentIndex - 1] : undefined;
  const nextLesson =
    currentIndex >= 0 && currentIndex + 1 < lessons.length
      ? lessons[currentIndex + 1]
      : undefined;

  return (
    <main
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8"
      style={{ "--stage-accent": stageMeta.accentVar } as React.CSSProperties}
    >
      <nav
        aria-label="Lesson navigation"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        {previousLesson ? (
          <Link
            href={`/lesson/${previousLesson.id}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 py-2 text-sm text-muted transition-colors hover:border-[var(--stage-accent)] hover:text-text"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Previous: {previousLesson.skill}
          </Link>
        ) : (
          <span />
        )}

        {nextLesson ? (
          <Link
            href={`/lesson/${nextLesson.id}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 py-2 text-sm text-muted transition-colors hover:border-[var(--stage-accent)] hover:text-text"
          >
            Next: {nextLesson.skill}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </nav>

      <TrapCard lesson={lesson} stageMeta={stageMeta} />
    </main>
  );
}
