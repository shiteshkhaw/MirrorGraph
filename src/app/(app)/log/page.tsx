import * as React from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { LogView } from "@/components/log-view";
import { lessons } from "@/lib/curriculum";
import { createClient } from "@/lib/supabase/server";

async function AuthenticatedLog() {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/log");
  }

  return (
    <React.Suspense fallback={<LogFallback />}>
      <LogView availableLessons={lessons} />
    </React.Suspense>
  );
}

function LogFallback() {
  return (
    <main
      aria-busy="true"
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8 md:px-10 md:py-12"
    >
      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <h1 className="text-text">Log</h1>
        <p className="text-base text-muted">Loading your private log...</p>
      </header>
    </main>
  );
}

export default function LogPage() {
  return (
    <React.Suspense fallback={<LogFallback />}>
      <AuthenticatedLog />
    </React.Suspense>
  );
}
