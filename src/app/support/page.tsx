"use client";

import * as React from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import { Mail, ShieldCheck, Sparkles, Users, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SupportPage() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 px-6 py-10 md:px-10 md:py-12">
        <header className="flex flex-col gap-3 border-b border-border pb-8">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-pill border border-[var(--color-stage-1)]/45 bg-surface px-3.5 py-1 text-sm font-medium text-[var(--color-stage-1)]">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Safe space
          </span>
          <h1 className="font-[family-name:var(--font-display)] text-[2.75rem] leading-[1.04] text-text sm:text-[3.75rem]">
            Support & care
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted">
            MirrorGraph is built for quiet noticing, not crisis care. Below are
            verified helplines and resources if you ever need to talk to a real
            human right now.
          </p>
        </header>

        <section
          aria-labelledby="immediate-heading"
          className="flex flex-col gap-4 rounded-[20px] border border-[var(--color-stage-2)]/40 bg-surface p-6 md:p-8"
        >
          <h2 id="immediate-heading" className="text-text">
            If you are in distress right now
          </h2>
          <p className="text-base leading-relaxed text-muted">
            Mirror Coach automatically skips AI and shows verified resources
            whenever it detects acute distress language.
          </p>
          <div className="mt-4 flex flex-col gap-3 md:grid md:grid-cols-2 md:gap-4">
            {[
              {
                region: "India",
                name: "iCall Psychological Counselling",
                contact: "+91 9152987821",
                note: "Telephone & chat counselling",
              },
              {
                region: "India",
                name: "Vandrevala Foundation",
                contact: "+91 9999666555",
                note: "24x7 emotional support",
              },
              {
                region: "India",
                name: "Snehi",
                contact: "+91 9582208181",
                note: "Helpline for emotional distress",
              },
              {
                region: "India",
                name: "iCALL (chat)",
                contact: "icallhelpline.org",
                note: "Online counselling & resources",
              },
            ].map((resource) => (
              <div
                key={`${resource.region}-${resource.name}`}
                className="flex flex-col gap-1 rounded-card border border-border bg-bg p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-1 size-5 text-[var(--color-stage-1)]">
                    <Sparkles />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-text">
                      {resource.region} · {resource.name}
                    </span>
                    <span className="text-base font-semibold text-text">
                      {resource.contact}
                    </span>
                  </div>
                </div>
                <span className="text-sm text-muted">{resource.note}</span>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="about-heading"
          className="flex flex-col gap-4 rounded-[20px] border border-border bg-surface p-6 md:p-8"
        >
          <h2 id="about-heading" className="text-text">
            About MirrorGraph (welfare project)
          </h2>
          <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-6">
            <div className="flex flex-col gap-3">
              <h3 className="text-text">What we believe in</h3>
              <ul className="flex flex-col gap-2 text-base text-muted">
                {[
                  "Self-awareness is a skill anyone can practice — not a luxury.",
                  "You should never pay to feel better about yourself.",
                  "Your reflections belong only to you.",
                  "No streaks, badges, or guilt for stepping away.",
                ].map((item, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-[var(--color-stage-1)]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-text">Who can use it</h3>
              <ul className="flex flex-col gap-2 text-base text-muted">
                {[
                  "Anyone over 13 years old.",
                  "Students, professionals, caregivers, or anyone noticing repetitive reactions.",
                  "Not a substitute for therapy, diagnosis, or medication.",
                ].map((item, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <Users className="mt-0.5 size-4 shrink-0 text-[var(--color-stage-1)]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="contact-heading"
          className="flex flex-col gap-4 rounded-[20px] border border-border bg-surface p-6 md:p-8"
        >
          <h2 id="contact-heading" className="text-text">
            Get in touch
          </h2>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-4 rounded-card border border-border bg-bg p-4">
              <span className="size-5 shrink-0 text-[var(--color-stage-1)]">
                <Mail />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-medium text-text">Hello</span>
                <span className="text-base text-text">hello@mirrorgraph.org</span>
              </div>
            </div>
            <p className="text-base leading-relaxed text-muted">
              We respond to safety and accessibility concerns within 5 working
              days. For emergencies, contact a helpline above or your local
              emergency number.
            </p>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <Button
              asChild
              variant="outline"
              className="min-h-11"
            >
              <Link href="/">Return to MirrorGraph</Link>
            </Button>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}
