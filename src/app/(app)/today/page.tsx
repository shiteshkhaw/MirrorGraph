import { TodayView } from "@/components/today-view";
import { getLessonsByStage, getStageMeta } from "@/lib/curriculum";

export default function Home() {
  const stageLessons = getLessonsByStage(1);
  const stageMeta = getStageMeta(1);

  if (!stageMeta) {
    throw new Error("Stage 1 metadata is missing");
  }

  return <TodayView stageLessons={stageLessons} stageMeta={stageMeta} />;
}
