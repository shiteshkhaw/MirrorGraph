"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useScroll,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  Download,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import { TrapCard } from "@/components/trap-card";
import {
  ScrollProgressBar,
  SpotlightCard,
} from "@/components/ui/motion-primitives";
import type { Lesson, StageMeta } from "@/lib/curriculum";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

const STORY_STEPS = [
  {
    number: "01",
    title: "Notice the Trap before the jargon",
    description:
      "Every lesson opens with a moment you actually recognize — replaying a comment after a meeting, saying yes when you meant no, or bracing when a reply feels short.",
  },
  {
    number: "02",
    title: "See the pattern clearly",
    description:
      "One crisp explanation grounded in behavioral psychology turns a frustrating autopilot habit into something understandable and workable.",
  },
  {
    number: "03",
    title: "Run one shift under two minutes",
    description:
      "No twenty-page workbook, no streak counter waiting to punish you for taking a weekend off. Just a single concrete experiment you can try today.",
  },
] as const;

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Row-level privacy",
    description:
      "Every private reflection and practice rep is scoped strictly to your account via Postgres Row Level Security.",
  },
  {
    icon: HeartHandshake,
    title: "No streaks, no guilt",
    description:
      "Step away for a week and return to a calm slate. MirrorGraph optimizes for real noticing, never daily app addiction.",
  },
  {
    icon: Sparkles,
    title: "AI only when you ask",
    description:
      "Nothing calls an AI model on page load. Mirror Coach runs only on explicit click with personal identifiers stripped first.",
  },
  {
    icon: Download,
    title: "Export or delete anytime",
    description:
      "Download everything as clean JSON or permanently delete your account straight from Settings in seconds.",
  },
] as const;

const PRODUCT_FEATURES = [
  {
    icon: Sun,
    label: "Today",
    title: "One calm micro-rep each day",
    description:
      "A single under-2-minute prompt plus a quick Caught Myself log button — zero dashboard clutter.",
    href: "/today",
    accent: "var(--color-stage-1)",
  },
  {
    icon: Compass,
    label: "Path",
    title: "6-stage map with fog of war",
    description:
      "Walk through 72 skills across human nature, habits, emotions, self-awareness, identity, and relationships.",
    href: "/path",
    accent: "var(--color-stage-3)",
  },
  {
    icon: BookOpen,
    label: "Log",
    title: "Private history & weekly patterns",
    description:
      "Spot which traps repeat most often across the past 7 days — visible strictly to you via RLS.",
    href: "/log",
    accent: "var(--color-stage-4)",
  },
  {
    icon: Users,
    label: "Circle",
    title: "Optional small-group takeaways",
    description:
      "Share one crisp lesson takeaway with an invite-only circle of 4 to 5 friends. Never raw journal entries.",
    href: "/circle",
    accent: "var(--color-stage-6)",
  },
] as const;

const FAQ_ITEMS = [
  {
    question: "Is MirrorGraph therapy or medical advice?",
    answer:
      "No. MirrorGraph is a self-reflection and skill-building tool grounded in behavioral psychology. It is not clinical therapy, diagnosis, or crisis care. If you ever express acute distress inside Mirror Coach, it immediately surfaces verified crisis resources instead of calling an AI model.",
  },
  {
    question: "How does Mirror Coach protect my privacy?",
    answer:
      "Mirror Coach never runs on page load or route change — only when you explicitly click Ask. Before anything leaves the server, emails, phone numbers, addresses, and known names are stripped automatically. Only timestamp metadata is saved for daily quota tracking.",
  },
  {
    question: "Do I need a password or credit card?",
    answer:
      "No credit card is ever required. MirrorGraph is built to run on free tiers (₹0 budget). When signing in or signing up, you can choose either Email + Password or a passwordless magic link.",
  },
  {
    question: "Why are there no streaks or badges?",
    answer:
      "Real self-awareness shouldn't turn into a chore you lose points for skipping. You can leave for a week, come back to a single quiet prompt, and pick up right where you are.",
  },
  {
    question: "Can I export or delete all of my data?",
    answer:
      "Yes. From Settings you can export your entire account history as clean JSON or permanently delete your account and all rows in one step.",
  },
] as const;

export interface MarketingLandingProps {
  featuredLessons: readonly Lesson[];
  allStageOneSkills: readonly { id: string; skill: string }[];
  stageOneMeta: StageMeta;
  stages: readonly StageMeta[];
  stageOneCount: number;
}

export function MarketingLanding({
  featuredLessons,
  allStageOneSkills,
  stageOneMeta,
  stages,
  stageOneCount,
}: MarketingLandingProps) {
  const [activeLessonId, setActiveLessonId] = React.useState(
    featuredLessons[0]?.id ?? "s1-01"
  );
  const [activeStageNumber, setActiveStageNumber] = React.useState(1);
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);

  const heroRef = React.useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageY = useTransform(heroProgress, [0, 1], [0, 72]);
  const heroImageScale = useTransform(heroProgress, [0, 1], [1, 1.06]);
  const heroTextY = useTransform(heroProgress, [0, 1], [0, 32]);

  const storyRef = React.useRef<HTMLElement | null>(null);
  const { scrollYProgress: storyProgress } = useScroll({
    target: storyRef,
    offset: ["start end", "end start"],
  });
  const storyImageY = useTransform(storyProgress, [0, 1], [-18, 26]);

  const activeLesson =
    featuredLessons.find((lesson) => lesson.id === activeLessonId) ??
    featuredLessons[0];
  const activeStage =
    stages.find((stage) => stage.stage === activeStageNumber) ?? stages[0];

  const marqueeItems = [...allStageOneSkills, ...allStageOneSkills];

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="relative flex flex-1 flex-col overflow-x-clip"
        style={{ "--stage-accent": stageOneMeta.accentVar } as React.CSSProperties}
      >
        <ScrollProgressBar />
        {/* 1. Full-Bleed Cinematic Hero */}
        <section
          ref={heroRef}
          className="relative -mt-[72px] flex min-h-[92vh] w-full items-center justify-center overflow-hidden pt-[112px] pb-20"
        >
          {/* Background parallax artwork */}
          <motion.div
            aria-hidden="true"
            style={{ y: heroImageY, scale: heroImageScale }}
            className="pointer-events-none absolute inset-0"
          >
            <Image
              src="/images/hero-mirror.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center opacity-70"
            />
          </motion.div>

          {/* Subtle architectural grid & sunlit parchment scrims */}
          <div
            aria-hidden="true"
            className="editorial-grid pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="ambient-hero-glow pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/70 via-bg/35 to-bg"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_22%,var(--color-bg)_88%)]"
          />

          {/* Centered editorial hero copy */}
          <motion.div
            style={{ y: heroTextY }}
            className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center gap-7 px-6 text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_STANDARD }}
            >
              <Link
                href="/path"
                className="glass-nav inline-flex min-h-10 items-center gap-2.5 rounded-pill px-4 text-sm text-text transition-colors hover:border-[var(--color-stage-1)]/50"
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-pill bg-[var(--color-stage-1)]"
                />
                <span>Stage 1 · Human Nature — {stageOneCount} lessons open</span>
                <ArrowUpRight
                  className="size-3.5 text-muted"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06, ease: EASE_STANDARD }}
              className="text-[3.1rem] leading-[1.01] tracking-[-0.025em] text-text sm:text-[4.5rem] lg:text-[5.5rem]"
            >
              Notice the{" "}
              <span className="italic text-[var(--color-stage-1)]">
                reaction
              </span>{" "}
              before it runs the day.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EASE_STANDARD }}
              className="max-w-xl text-base leading-relaxed text-muted sm:text-lg"
            >
              A quiet, private instrument for catching everyday mental patterns
              and practicing one under-2-minute upgrade at a time.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE_STANDARD }}
              className="flex flex-wrap items-center justify-center gap-3 pt-2"
            >
              <motion.div whileTap={{ scale: 0.985 }} transition={{ duration: 0.12 }}>
                <Link
                  href="/signup"
                  className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-[var(--color-stage-1)] px-7 text-base font-medium text-surface-elevated shadow-[0_12px_28px_-10px_rgba(154,91,19,0.45)] transition-opacity hover:opacity-92"
                >
                  Start free
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </motion.div>

              <motion.div whileTap={{ scale: 0.985 }} transition={{ duration: 0.12 }}>
                <Link
                  href="/today"
                  className="glass-nav inline-flex min-h-12 items-center gap-2 rounded-pill px-7 text-base font-medium text-text transition-colors hover:border-border-strong"
                >
                  Try today&apos;s rep
                </Link>
              </motion.div>
            </motion.div>

            {/* Calm trust bar */}
            <motion.ul
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: EASE_STANDARD }}
              className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-sm text-muted"
            >
              {[
                "Free forever · no card",
                "Under 2 minutes a day",
                "Private by row-level security",
              ].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check
                    className="size-4 text-[var(--color-stage-1)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </motion.ul>

            {/* Subtle vertical scroll cue */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              aria-hidden="true"
              className="mt-8 flex flex-col items-center gap-2"
            >
              <span className="text-sm text-muted/80">Scroll to explore</span>
              <span className="h-10 w-px bg-gradient-to-b from-[var(--color-stage-1)]/70 to-transparent" />
            </motion.div>
          </motion.div>
        </section>

        {/* 2. Real Stage 1 Skill Marquee */}
        <section
          aria-label="Stage 1 skills"
          className="border-y border-border/70 bg-bg/90 py-5"
        >
          <div className="marquee-mask mx-auto w-full overflow-hidden">
            <div className="marquee-track flex w-max items-center gap-3 pr-3">
              {marqueeItems.map((item, idx) => (
                <Link
                  key={`${item.id}-${idx}`}
                  href={`/lesson/${item.id}`}
                  className="inline-flex min-h-10 shrink-0 items-center gap-2.5 rounded-pill border border-border bg-surface/80 px-4 text-sm text-muted transition-colors hover:border-[var(--color-stage-1)]/60 hover:text-text"
                >
                  <span className="text-[var(--color-stage-1)]">{item.id}</span>
                  <span>{item.skill}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Interactive App Window Playground */}
        <section
          aria-labelledby="playground-heading"
          className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20 md:py-28"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE_STANDARD }}
            className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center"
          >
            <span className="text-sm font-medium text-[var(--color-stage-1)]">
              Interactive preview
            </span>
            <h2
              id="playground-heading"
              className="font-[family-name:var(--font-display)] text-[2.5rem] leading-[1.06] text-text sm:text-[3.25rem]"
            >
              Catch a real pattern,{" "}
              <span className="italic text-[var(--color-stage-1)]">
                right here.
              </span>
            </h2>
            <p className="text-base leading-relaxed text-muted">
              Switch between four real Stage 1 lessons and walk through Trap,
              Insight, and Challenge without creating an account.
            </p>
          </motion.div>

          {/* Animated segmented skill switcher */}
          <div
            role="tablist"
            aria-label="Preview Stage 1 lessons"
            className="mx-auto flex flex-wrap justify-center gap-2 rounded-card border border-border bg-surface/80 p-1.5 sm:rounded-pill"
          >
            {featuredLessons.map((lesson) => {
              const selected = lesson.id === activeLesson?.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveLessonId(lesson.id)}
                  className="relative min-h-11 rounded-pill px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {selected ? (
                    <motion.span
                      layoutId="activeTrapTab"
                      transition={{ duration: 0.28, ease: EASE_STANDARD }}
                      className="absolute inset-0 rounded-pill border border-[var(--color-stage-1)]/50 bg-surface-elevated"
                    />
                  ) : null}
                  <span
                    className={
                      selected
                        ? "relative z-10 text-text"
                        : "relative z-10 text-muted hover:text-text"
                    }
                  >
                    {lesson.skill}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Elevated frosted app window frame */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.55, ease: EASE_STANDARD }}
            className="glass-panel relative overflow-hidden rounded-[20px] p-2 sm:p-3"
          >
            <div className="flex items-center justify-between gap-4 border-b border-border/80 px-4 pt-2 pb-3.5">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="size-2.5 rounded-pill bg-border-strong" />
                <span className="size-2.5 rounded-pill bg-border-strong" />
                <span className="size-2.5 rounded-pill bg-border-strong" />
              </div>
              <span className="rounded-pill border border-border bg-bg/80 px-4 py-1 text-sm text-muted">
                mirrorgraph / lesson / {activeLesson?.id}
              </span>
              <Link
                href={`/lesson/${activeLesson?.id ?? "s1-01"}`}
                className="hidden items-center gap-1 text-sm text-muted transition-colors hover:text-text sm:inline-flex"
              >
                Open
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mx-auto max-w-3xl px-2 py-5 sm:px-6 sm:py-8">
              <AnimatePresence mode="wait">
                {activeLesson ? (
                  <motion.div
                    key={activeLesson.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_STANDARD }}
                  >
                    <TrapCard
                      lesson={activeLesson}
                      stageMeta={stageOneMeta}
                      headingLevel="h2"
                      layout="embedded"
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </motion.div>
        </section>

        {/* 4. Asymmetric Sticky-Parallax Editorial Story */}
        <section
          ref={storyRef}
          aria-labelledby="story-heading"
          className="border-t border-border/70 py-20 md:py-28"
        >
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-12 px-6 lg:grid-cols-12 lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <div className="overflow-hidden rounded-[20px] border border-border-strong bg-surface shadow-[var(--shadow-card)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <motion.div
                    style={{ y: storyImageY }}
                    className="relative -inset-y-6 h-[calc(100%+48px)] w-full"
                  >
                    <Image
                      src="/images/reflection-still.jpg"
                      alt="Concentric ripples on obsidian water inside a dark matte bowl catching a quiet diagonal beam of golden light"
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                  </motion.div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-surface/90 via-transparent to-transparent"
                  />
                </div>
                <div className="flex flex-col gap-1.5 p-6">
                  <span className="text-sm font-medium text-[var(--color-stage-1)]">
                    The method
                  </span>
                  <p className="font-[family-name:var(--font-display)] text-[1.75rem] leading-[1.15] text-text">
                    Less noise.{" "}
                    <span className="italic text-muted">Clearer noticing.</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-10 lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, ease: EASE_STANDARD }}
                className="flex flex-col gap-3"
              >
                <span className="text-sm font-medium text-muted">
                  How MirrorGraph works
                </span>
                <h2
                  id="story-heading"
                  className="font-[family-name:var(--font-display)] text-[2.5rem] leading-[1.06] text-text sm:text-[3.25rem]"
                >
                  Designed to be finished in{" "}
                  <span className="italic text-[var(--color-stage-1)]">
                    two quiet minutes.
                  </span>
                </h2>
              </motion.div>

              <div className="flex flex-col">
                {STORY_STEPS.map((step, index) => (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.06,
                      ease: EASE_STANDARD,
                    }}
                    className="grid grid-cols-1 gap-3 border-t border-border py-9 sm:grid-cols-12 sm:items-baseline"
                  >
                    <span className="font-[family-name:var(--font-display)] text-[3.5rem] leading-none text-[var(--color-stage-1)]/45 sm:col-span-3 sm:text-[4rem]">
                      {step.number}
                    </span>
                    <div className="flex flex-col gap-2.5 sm:col-span-9">
                      <h3 className="text-[1.25rem] font-semibold tracking-tight text-text">
                        {step.title}
                      </h3>
                      <p className="text-base leading-relaxed text-muted">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Cinematic Interactive Six-Stage Showcase */}
        <section
          aria-labelledby="stages-heading"
          className="border-t border-border/70 bg-surface/25 py-20 md:py-28"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: EASE_STANDARD }}
              className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
            >
              <div className="flex flex-col gap-3">
                <span className="text-sm font-medium text-muted">
                  The 6-stage curriculum
                </span>
                <h2
                  id="stages-heading"
                  className="font-[family-name:var(--font-display)] text-[2.5rem] leading-[1.06] text-text sm:text-[3.25rem]"
                >
                  Six stages.{" "}
                  <span className="italic" style={{ color: activeStage.accentVar }}>
                    Seventy-two skills.
                  </span>
                </h2>
              </div>
              <Link
                href="/path"
                className="glass-nav inline-flex min-h-11 w-fit items-center gap-2 rounded-pill px-5 text-sm font-medium text-text transition-colors hover:border-border-strong"
              >
                Open Path map
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </motion.div>

            {/* Panoramic visual stage artwork with live stage-tinted glow */}
            <div
              className="relative overflow-hidden rounded-[20px] border bg-bg transition-colors duration-500"
              style={{
                borderColor: `color-mix(in srgb, ${activeStage.accentVar} 45%, var(--color-border))`,
                boxShadow: `0 24px 64px -32px color-mix(in srgb, ${activeStage.accentVar} 28%, transparent)`,
              }}
            >
              <div className="relative aspect-[16/7] w-full">
                <Image
                  src="/images/stages-path.jpg"
                  alt="Six ascending frosted-glass monolith steps glowing sequentially from warm champagne through terracotta, seafoam sage, iris, moss, and cerulean"
                  fill
                  sizes="(max-width: 1200px) 100vw, 1152px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-bg via-bg/20 to-transparent"
                />
              </div>

              {/* Stage selector bar embedded at bottom of panoramic card */}
              <div className="relative border-t border-border/70 bg-bg/85 p-4 backdrop-blur-xl sm:p-6">
                <div
                  role="tablist"
                  aria-label="Explore the 6 stages"
                  className="flex flex-wrap gap-2 pb-5"
                >
                  {stages.map((stage) => {
                    const selected = stage.stage === activeStage.stage;
                    return (
                      <button
                        key={stage.stage}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveStageNumber(stage.stage)}
                        className="relative inline-flex min-h-11 items-center gap-2 rounded-pill px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {selected ? (
                          <motion.span
                            layoutId="activeStagePill"
                            transition={{ duration: 0.26, ease: EASE_STANDARD }}
                            className="absolute inset-0 rounded-pill border bg-surface-elevated"
                            style={{ borderColor: stage.accentVar }}
                          />
                        ) : null}
                        <span
                          aria-hidden="true"
                          className="relative z-10 size-2 rounded-pill"
                          style={{ backgroundColor: stage.accentVar }}
                        />
                        <span
                          className={
                            selected
                              ? "relative z-10 text-text"
                              : "relative z-10 text-muted hover:text-text"
                          }
                        >
                          Stage {stage.stage}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.stage}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_STANDARD }}
                    className="flex flex-col justify-between gap-4 border-t border-border/70 pt-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className="text-sm font-medium"
                          style={{ color: activeStage.accentVar }}
                        >
                          Stage {activeStage.stage}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                          {activeStage.stage > 1 ? (
                            <Lock className="size-3.5" aria-hidden="true" />
                          ) : null}
                          {activeStage.stage === 1
                            ? `${stageOneCount} of ${activeStage.totalSkills} skills have lessons`
                            : "Upcoming — fog of war"}
                        </span>
                      </div>
                      <h3 className="font-[family-name:var(--font-display)] text-[2rem] font-normal leading-tight text-text">
                        {activeStage.title}
                      </h3>
                      <p className="text-base text-muted">
                        {activeStage.subtitle}
                      </p>
                    </div>

                    {activeStage.stage === 1 ? (
                      <Link
                        href="/lesson/s1-01"
                        className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-pill px-5 text-sm font-medium text-bg transition-opacity hover:opacity-90"
                        style={{ backgroundColor: activeStage.accentVar }}
                      >
                        Read Stage 1
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-pill border border-border px-5 text-sm text-muted">
                        <Lock className="size-4" aria-hidden="true" />
                        Locked for now
                      </span>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Architectural Hairline Cross-Grid Principles */}
        <section
          id="features"
          aria-labelledby="features-heading"
          className="border-t border-border/70 py-20 md:py-28"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: EASE_STANDARD }}
              className="flex flex-col gap-3"
            >
              <span className="text-sm font-medium text-[var(--color-stage-1)]">
                Everything inside MirrorGraph
              </span>
              <h2
                id="features-heading"
                className="font-[family-name:var(--font-display)] text-[2.5rem] leading-[1.06] text-text sm:text-[3.25rem]"
              >
                Five calm screens.{" "}
                <span className="italic text-muted">Zero busywork.</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {PRODUCT_FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.label}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.42,
                      delay: index * 0.05,
                      ease: EASE_STANDARD,
                    }}
                  >
                    <SpotlightCard
                      accentColor={feature.accent}
                      className="h-full rounded-[18px] border border-border bg-surface-elevated hover:border-border-strong"
                    >
                      <Link
                        href={feature.href}
                        className="group relative z-10 flex h-full flex-col justify-between gap-6 p-7"
                      >
                        <div className="flex flex-col gap-4">
                          <div className="flex items-center justify-between gap-3">
                            <span
                              className="inline-flex size-10 items-center justify-center rounded-card border border-border bg-bg transition-transform duration-200 group-hover:-translate-y-0.5"
                              style={{ color: feature.accent }}
                            >
                              <Icon className="size-5" aria-hidden="true" />
                            </span>
                            <span className="text-sm font-medium text-muted">
                              {feature.label}
                            </span>
                          </div>
                          <h3 className="font-[family-name:var(--font-display)] text-[1.75rem] font-normal leading-tight text-text">
                            {feature.title}
                          </h3>
                          <p className="text-base leading-relaxed text-muted">
                            {feature.description}
                          </p>
                        </div>
                        <span
                          className="inline-flex items-center gap-1.5 text-sm font-medium transition-transform group-hover:translate-x-0.5"
                          style={{ color: feature.accent }}
                        >
                          Open {feature.label}
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </span>
                      </Link>
                    </SpotlightCard>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Mirror Coach Static Spotlight */}
        <section
          id="coach"
          aria-labelledby="coach-heading"
          className="border-t border-border/70 bg-surface/35 py-20 md:py-28"
        >
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-14">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: EASE_STANDARD }}
              className="flex flex-col gap-5 lg:col-span-5"
            >
              <span className="inline-flex w-fit items-center gap-1.5 rounded-pill border border-[var(--color-stage-1)]/45 bg-surface-elevated px-3.5 py-1 text-sm font-medium text-[var(--color-stage-1)]">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Mirror Coach · on-demand drawer
              </span>
              <h2
                id="coach-heading"
                className="font-[family-name:var(--font-display)] text-[2.5rem] leading-[1.06] text-text sm:text-[3.1rem]"
              >
                A sharper second look,{" "}
                <span className="italic text-[var(--color-stage-1)]">
                  only when you ask.
                </span>
              </h2>
              <p className="text-base leading-relaxed text-muted">
                Open the Mirror Coach drawer from any Lesson or Log entry.
                Personal identifiers are stripped on the server before it
                responds with one blind spot, three distinct reframes, and one
                concrete micro-rep.
              </p>
              <ul className="flex flex-col gap-2.5 text-sm text-text">
                {[
                  "Never runs on page load or route transition",
                  "Names, emails, phones, and addresses redacted first",
                  "Validated against a strict structured JSON schema",
                  "Crisis language bypasses AI and shows real helplines",
                ].map((point) => (
                  <li key={point} className="inline-flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-[var(--color-stage-1)]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: EASE_STANDARD }}
              className="glass-panel flex flex-col gap-4 rounded-[20px] p-6 sm:p-8 lg:col-span-7"
            >
              <div className="flex flex-col gap-1.5 rounded-card border border-border bg-bg p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-muted">
                    Example reflection (PII stripped)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-pill border border-border bg-surface px-2.5 py-0.5 text-sm text-muted">
                    <ShieldCheck
                      className="size-3.5 text-[var(--color-stage-1)]"
                      aria-hidden="true"
                    />
                    Private
                  </span>
                </div>
                <p className="text-base text-text">
                  &ldquo;[NAME] sent a one-word reply after my demo and I spent
                  an hour replaying everything I said wrong.&rdquo;
                </p>
              </div>

              <div className="flex flex-col gap-4 rounded-card border border-[var(--color-stage-1)]/40 bg-surface-elevated p-5">
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-[var(--color-stage-1)]">
                    Possible blind spot
                  </span>
                  <p className="text-base leading-relaxed text-text">
                    You&apos;re treating a brief message as proof of disapproval
                    when the other person may simply be between meetings.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2 border-t border-border pt-4 sm:grid-cols-3">
                  {[
                    {
                      lens: "01 · Fact check",
                      text: "A short reply carries zero explicit criticism.",
                    },
                    {
                      lens: "02 · Perspective",
                      text: "Most people write quickly when busy, not angry.",
                    },
                    {
                      lens: "03 · Curiosity",
                      text: "A calm follow-up beats an hour of guessing.",
                    },
                  ].map((item) => (
                    <div
                      key={item.lens}
                      className="flex flex-col gap-1 rounded-card border border-border bg-bg p-3 text-sm"
                    >
                      <span className="font-medium text-[var(--color-stage-1)]">
                        {item.lens}
                      </span>
                      <span className="text-text">{item.text}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-1 border-t border-border pt-4">
                  <span className="text-sm font-medium text-[var(--color-stage-1)]">
                    Next small rep
                  </span>
                  <p className="text-base text-text">
                    Write one neutral fact about the demo before sending any
                    follow-up message.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 8. Architectural Hairline Cross-Grid Principles */}
        <section
          aria-labelledby="principles-heading"
          className="border-t border-border/70 py-20 md:py-28"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: EASE_STANDARD }}
              className="flex flex-col gap-3"
            >
              <span className="text-sm font-medium text-muted">
                Built with restraint
              </span>
              <h2
                id="principles-heading"
                className="font-[family-name:var(--font-display)] text-[2.5rem] leading-[1.06] text-text sm:text-[3.25rem]"
              >
                Private by default.{" "}
                <span className="italic text-muted">Honest by design.</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 border-y border-border sm:grid-cols-2">
              {PRINCIPLES.map((item, index) => {
                const Icon = item.icon;
                const isRightCol = index % 2 === 1;
                const isBottomRow = index >= 2;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.05,
                      ease: EASE_STANDARD,
                    }}
                    className={`flex flex-col gap-4 py-9 sm:px-8 ${
                      isRightCol ? "sm:border-l sm:border-border" : ""
                    } ${isBottomRow ? "border-t border-border" : ""}`}
                  >
                    <Icon
                      className="size-6 text-[var(--color-stage-1)]"
                      aria-hidden="true"
                    />
                    <h3 className="text-[1.2rem] font-semibold tracking-tight text-text">
                      {item.title}
                    </h3>
                    <p className="max-w-md text-base leading-relaxed text-muted">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Simple Free Access Card */}
        <section
          id="access"
          aria-labelledby="access-heading"
          className="border-t border-border/70 bg-surface/25 py-20 md:py-24"
        >
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6">
            <div className="glass-panel flex flex-col gap-6 rounded-[22px] p-8 sm:p-10">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-6">
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-[var(--color-stage-1)]">
                    Simple, honest access
                  </span>
                  <h2
                    id="access-heading"
                    className="font-[family-name:var(--font-display)] text-[2.25rem] leading-tight text-text sm:text-[2.75rem]"
                  >
                    Free while you practice.
                  </h2>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-[family-name:var(--font-display)] text-[3rem] leading-none text-text">
                    ₹0
                  </span>
                  <span className="text-sm text-muted">/ forever</span>
                </div>
              </div>

              <ul className="grid grid-cols-1 gap-3 text-base text-text sm:grid-cols-2">
                {[
                  "Daily micro-rep on Today",
                  "Interactive Trap → Insight → Challenge lessons",
                  "Private Log with weekly pattern counts",
                  "On-demand Mirror Coach (10 prompts / day)",
                  "Invite-only Circle for 4–5 friends",
                  "One-click JSON export & account deletion",
                ].map((perk) => (
                  <li key={perk} className="inline-flex items-start gap-2.5">
                    <Check
                      className="mt-1 size-4 shrink-0 text-[var(--color-stage-1)]"
                      aria-hidden="true"
                    />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/signup"
                  className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-[var(--color-stage-1)] px-7 text-base font-medium text-surface-elevated transition-opacity hover:opacity-92"
                >
                  Create free account
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-12 items-center rounded-pill border border-border-strong bg-bg px-7 text-base font-medium text-text transition-colors hover:bg-surface"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 10. Interactive FAQ Accordion */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="border-t border-border/70 py-20 md:py-28"
        >
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-6">
            <div className="flex flex-col gap-2 text-center">
              <span className="text-sm font-medium text-[var(--color-stage-1)]">
                Questions
              </span>
              <h2
                id="faq-heading"
                className="font-[family-name:var(--font-display)] text-[2.5rem] leading-[1.06] text-text"
              >
                Clear answers,{" "}
                <span className="italic text-muted">no fine print.</span>
              </h2>
            </div>

            <div className="flex flex-col divide-y divide-border border-y border-border">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={item.question} className="flex flex-col">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left text-base font-medium text-text transition-colors hover:text-[var(--color-stage-1)]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`size-5 shrink-0 text-muted transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[var(--color-stage-1)]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: EASE_STANDARD }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 text-base leading-relaxed text-muted">
                            {item.answer}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Monumental Closing Invitation */}
        <section className="relative overflow-hidden border-t border-border/70 py-24 md:py-32">
          <div
            aria-hidden="true"
            className="ambient-hero-glow pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="editorial-grid pointer-events-none absolute inset-0 opacity-70"
          />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EASE_STANDARD }}
            className="relative mx-auto flex max-w-3xl flex-col items-center gap-7 px-6 text-center"
          >
            <h2 className="font-[family-name:var(--font-display)] text-[3rem] leading-[1.03] tracking-[-0.02em] text-text sm:text-[4.25rem]">
              One quiet rep{" "}
              <span className="italic text-[var(--color-stage-1)]">
                changes the week.
              </span>
            </h2>
            <p className="max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Explore every Stage 1 lesson free today, or sign in with a
              passwordless email link when you are ready.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <motion.div whileTap={{ scale: 0.985 }} transition={{ duration: 0.12 }}>
                <Link
                  href="/today"
                  className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-[var(--color-stage-1)] px-7 text-base font-medium text-surface-elevated shadow-[0_12px_28px_-10px_rgba(154,91,19,0.45)] transition-opacity hover:opacity-92"
                >
                  Try today&apos;s rep
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </motion.div>
              <motion.div whileTap={{ scale: 0.985 }} transition={{ duration: 0.12 }}>
                <Link
                  href="/login"
                  className="glass-nav inline-flex min-h-12 items-center gap-2 rounded-pill px-7 text-base font-medium text-text transition-colors hover:border-border-strong"
                >
                  Sign in
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </section>
      </main>
    </MotionConfig>
  );
}
