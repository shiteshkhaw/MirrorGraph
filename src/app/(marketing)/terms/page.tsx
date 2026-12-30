import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function TermsPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-3 border-b border-border pb-6">
        <Badge variant="outline" className="text-muted">
          Draft placeholder
        </Badge>
        <h1 className="text-text">Terms of Service</h1>
        <p className="text-base text-muted">
          Placeholder terms — finalize with legal details before public launch.
        </p>
      </header>

      <section className="flex flex-col gap-6 text-base leading-relaxed text-muted">
        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-lg font-semibold text-text">
            Personal reflection tool, not therapy
          </h2>
          <p>
            MirrorGraph provides educational self-reflection exercises and
            behavioral psychology summaries. It is not medical care, mental
            health treatment, or a substitute for a licensed professional.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-lg font-semibold text-text">
            Accounts and acceptable use
          </h2>
          <p>
            You are responsible for keeping access to your sign-in email secure.
            Do not abuse authentication endpoints, attempt to access another
            user&apos;s data, or submit unlawful content.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-lg font-semibold text-text">
            Availability and changes
          </h2>
          <p>
            MirrorGraph is an evolving product hosted on free-tier
            infrastructure. Features and policies may change, and you may export
            your data or delete your account at any time from Settings.
          </p>
        </div>
      </section>

      <div>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </main>
  );
}
