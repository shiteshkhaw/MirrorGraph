import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { lessons } from "@/lib/curriculum";

export default function Home() {
  return (
    <main
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-12"
      style={{ "--stage-accent": "var(--color-stage-1)" } as React.CSSProperties}
    >
      <Card className="gap-6 p-6">
        <CardHeader className="gap-3">
          <Badge
            variant="outline"
            className="border-[var(--stage-accent)] text-[var(--stage-accent)]"
          >
            Stage 1 · Vertical Slice
          </Badge>
          <h1 className="text-text">MirrorGraph</h1>
          <CardDescription>
            Notice default reactions in real situations and practice one small
            upgrade at a time.
          </CardDescription>
        </CardHeader>

        <CardContent className="gap-4">
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              className="bg-[var(--stage-accent)] text-bg hover:opacity-90"
            >
              <Link href="/path">
                Open Path
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            {lessons.map((lesson) => (
              <Button key={lesson.id} asChild variant="outline">
                <Link href={`/lesson/${lesson.id}`}>
                  {lesson.id}: {lesson.skill}
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
