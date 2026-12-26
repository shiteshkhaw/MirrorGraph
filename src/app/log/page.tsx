import Link from "next/link";
import { ArrowRight, NotebookPen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export default function LogPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-12">
      <Card className="gap-6 p-6">
        <CardHeader className="gap-3">
          <Badge variant="outline" className="text-muted">
            <NotebookPen className="size-3.5" aria-hidden="true" />
            Coming soon
          </Badge>
          <h1 className="text-text">Log</h1>
          <CardDescription>
            Your private history of Caught Myself moments and recurring
            patterns will live here once private storage is connected.
          </CardDescription>
        </CardHeader>

        <CardContent className="gap-4">
          <p className="text-base leading-relaxed text-muted">
            Nothing is recorded or stored yet. There are no sample entries or
            synthetic charts here.
          </p>
          <div>
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/">
                Back to Today
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
