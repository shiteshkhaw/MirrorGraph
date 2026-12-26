export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-12">
      <div className="rounded-card border border-border bg-surface p-6">
        <p className="text-sm font-medium text-muted">MirrorGraph</p>
        <h1 className="mt-2 text-text">Project scaffold ready</h1>
        <p className="mt-3 text-base text-muted">
          Tailwind v4 design tokens, Geist typography, shadcn/ui, and Vitest are
          configured. Stage 1 vertical slice comes in Step 2.
        </p>
      </div>
    </main>
  );
}
