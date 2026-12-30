import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-3 border-b border-border pb-6">
        <Badge variant="outline" className="text-muted">
          Draft placeholder
        </Badge>
        <h1 className="text-text">Privacy Policy</h1>
        <p className="text-base text-muted">
          Placeholder policy — finalize with legal details before public launch.
        </p>
      </header>

      <section className="flex flex-col gap-6 text-base leading-relaxed text-muted">
        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-lg font-semibold text-text">
            What data MirrorGraph collects
          </h2>
          <p>
            MirrorGraph stores your email address for magic-link sign-in via
            Supabase Auth. When personal logging and practice tracking are
            enabled, reflections, micro-rep attempts, and optional shared
            takeaways will be stored in Postgres protected by Row Level
            Security.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-lg font-semibold text-text">
            AI and privacy
          </h2>
          <p>
            AI features are not enabled yet. When Mirror Coach is introduced, it
            will run only when you explicitly click a button, and personal
            identifiers (names, emails, phone numbers, and addresses) will be
            redacted before any text is sent.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-lg font-semibold text-text">
            Your data controls
          </h2>
          <p>
            Signed-in users can export their account data as JSON or permanently
            delete their account directly from Settings.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-sans text-lg font-semibold text-text">
            Not clinical therapy
          </h2>
          <p>
            MirrorGraph is a personal self-reflection and skill-building tool,
            not medical advice, diagnosis, or clinical therapy.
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
