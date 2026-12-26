import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export default function CirclePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-12">
      <Card className="gap-6 p-6">
        <CardHeader className="gap-3">
          <Badge variant="outline" className="text-muted">
            <Users className="size-3.5" aria-hidden="true" />
            Coming soon
          </Badge>
          <h1 className="text-text">Circle</h1>
          <CardDescription>
            Optional shared takeaways from your 4 to 5 friends will appear here
            in a later milestone.
          </CardDescription>
        </CardHeader>

        <CardContent className="gap-4">
          <p className="text-base leading-relaxed text-muted">
            Nothing is shared or connected yet. Sharing will always stay
            opt-in once accounts and privacy controls are built.
          </p>
          <div>
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/path">
                Explore Path
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
