import { notFound } from "next/navigation";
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
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-8 md:px-10 md:py-12"
      style={{ "--stage-accent": stageMeta.accentVar } as React.CSSProperties}
    >
      <TrapCard
        lesson={lesson}
        stageMeta={stageMeta}
        layout="page"
        previousLesson={
          previousLesson
            ? { id: previousLesson.id, skill: previousLesson.skill }
            : undefined
        }
        nextLesson={
          nextLesson
            ? { id: nextLesson.id, skill: nextLesson.skill }
            : undefined
        }
      />
    </main>
  );
}
