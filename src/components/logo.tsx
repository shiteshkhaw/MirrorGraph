"use client";

import Link from "next/link";
import { cn } from "cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-7", className)}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="12"
        fill="var(--color-bg)"
        stroke="var(--color-border-strong)"
        strokeWidth="1.5"
      />
      <path
        d="M14 30C18 20 22 16 24 16C26 16 30 20 34 30"
        stroke="var(--color-text)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M14 30C18 20 22 16 24 16C26 16 30 20 34 30"
        stroke="var(--color-stage-1)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="0 999"
        style={{ opacity: 0.45 }}
      />
      <circle cx="24" cy="24" r="4.5" fill="var(--color-stage-1)" />
      <path
        d="M10 24H38"
        stroke="var(--color-border)"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
    </svg>
  );
}

export function Logo({
  href = "/",
  className,
  showWordmark = true,
}: {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-10 items-center gap-2.5 tracking-tight text-text transition-opacity hover:opacity-85",
        className
      )}
    >
      <LogoMark className="size-8 shrink-0" />
      {showWordmark ? (
        <span className="font-[family-name:var(--font-display)] text-[1.35rem] font-normal leading-none tracking-[-0.02em]">
          Mirror<span className="italic text-[var(--color-stage-1)]">Graph</span>
        </span>
      ) : null}
    </Link>
  );
}