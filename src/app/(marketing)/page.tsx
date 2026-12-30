import { MarketingLanding } from "@/components/marketing-landing";
import {
  getLessonById,
  getLessonsByStage,
  getStageMeta,
  STAGES,
} from "@/lib/curriculum";

const FEATURED_IDS = ["s1-01", "s1-02", "s1-07", "s1-09"] as const;

export default function LandingPage() {
  const stageOneMeta = getStageMeta(1);
  const stageOneLessons = getLessonsByStage(1);
  const featuredLessons = FEATURED_IDS.map((id) => getLessonById(id)).filter(
    (item): item is NonNullable<typeof item> => Boolean(item)
  );

  if (!stageOneMeta || featuredLessons.length === 0) {
    throw new Error("Stage 1 landing lesson metadata is missing");
  }

  return (
    <MarketingLanding
      featuredLessons={featuredLessons}
      allStageOneSkills={stageOneLessons.map((lesson) => ({
        id: lesson.id,
        skill: lesson.skill,
      }))}
      stageOneMeta={stageOneMeta}
      stages={STAGES}
      stageOneCount={stageOneLessons.length}
    />
  );
}
