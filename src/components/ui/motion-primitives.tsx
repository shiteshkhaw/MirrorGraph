"use client";

import * as React from "react";
import { motion, useScroll, useSpring } from "motion/react";

const EASE_STANDARD = [0.22, 1, 0.36, 1] as const;

/**
 * Razor-thin stage-tinted reading progress hairline pinned to the top edge.
 * Strictly GPU-composited (`scaleX`) and automatically hidden at scroll top.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-[var(--stage-accent)]/85"
    />
  );
}

export interface SpotlightCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  accentColor?: string;
}

/**
 * Subtle cursor-following radial warm sheen inspired by 21st.dev editorial cards.
 * Uses CSS custom properties only (no React re-renders on pointer move).
 */
export function SpotlightCard({
  children,
  accentColor,
  className = "",
  style,
  onPointerMove,
  ...rest
}: SpotlightCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (el && event.pointerType === "mouse") {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
    }
    onPointerMove?.(event);
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`spotlight-card ${className}`}
      style={
        accentColor
          ? ({ ...style, "--spot-accent": accentColor } as React.CSSProperties)
          : style
      }
      {...rest}
    >
      {children}
    </div>
  );
}

export interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Consistent editorial entrance reveal respecting prefers-reduced-motion.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.44, delay, ease: EASE_STANDARD }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
