"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { useMotionPreference } from "./MotionProvider";

interface PaletteConfig {
  id: string;
  orb1: string;
  orb2: string;
  spotlight: string;
}

function resolvePalette(pathname: string, domainQuery: string | null): PaletteConfig {
  const dom =
    pathname.includes("/dashboard/cybersecurity") || domainQuery === "cybersecurity"
      ? "cybersecurity"
      : pathname.includes("/dashboard/devops") || domainQuery === "devops" || pathname.includes("cloud-devops")
      ? "devops"
      : pathname.includes("/dashboard/ai-ml") || domainQuery === "ai-ml" || pathname.includes("ai-machine-learning")
      ? "ai-ml"
      : pathname.includes("/dashboard/software-development") || domainQuery === "software-development" || pathname.includes("data-structures")
      ? "software-development"
      : pathname.includes("/dashboard/fullstack") || domainQuery === "fullstack" || pathname.includes("web-development")
      ? "fullstack"
      : null;

  if (dom === "cybersecurity") {
    return { id: "cybersecurity", orb1: "rgba(99, 102, 241, 0.14)", orb2: "rgba(59, 130, 246, 0.11)", spotlight: "rgba(99, 102, 241, 0.08)" };
  }
  if (dom === "devops") {
    return { id: "devops", orb1: "rgba(6, 182, 212, 0.14)", orb2: "rgba(14, 165, 233, 0.11)", spotlight: "rgba(6, 182, 212, 0.08)" };
  }
  if (dom === "ai-ml") {
    return { id: "ai-ml", orb1: "rgba(168, 85, 247, 0.14)", orb2: "rgba(236, 72, 153, 0.09)", spotlight: "rgba(168, 85, 247, 0.08)" };
  }
  if (dom === "software-development") {
    return { id: "software-development", orb1: "rgba(99, 102, 241, 0.14)", orb2: "rgba(56, 189, 248, 0.1)", spotlight: "rgba(99, 102, 241, 0.08)" };
  }
  if (dom === "fullstack") {
    return { id: "fullstack", orb1: "rgba(20, 184, 166, 0.14)", orb2: "rgba(16, 185, 129, 0.11)", spotlight: "rgba(20, 184, 166, 0.08)" };
  }
  if (pathname.startsWith("/admin") || pathname.startsWith("/company")) {
    return { id: "admin", orb1: "rgba(245, 158, 11, 0.11)", orb2: "rgba(99, 102, 241, 0.1)", spotlight: "rgba(245, 158, 11, 0.07)" };
  }
  if (pathname.startsWith("/login") || pathname.startsWith("/domain-selection")) {
    return { id: "auth", orb1: "rgba(16, 185, 129, 0.13)", orb2: "rgba(99, 102, 241, 0.11)", spotlight: "rgba(16, 185, 129, 0.08)" };
  }
  return { id: "landing", orb1: "rgba(16, 185, 129, 0.12)", orb2: "rgba(110, 86, 255, 0.11)", spotlight: "rgba(0, 165, 201, 0.075)" };
}

function AnimatedBackgroundInner() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const domainQuery = searchParams?.get("domain") ?? null;
  const { reducedMotion, isTabVisible } = useMotionPreference();
  const [isMobile, setIsMobile] = useState(false);

  const palette = useMemo(() => resolvePalette(pathname, domainQuery), [pathname, domainQuery]);

  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);
  const springX = useSpring(mouseX, { stiffness: 140, damping: 28, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 140, damping: 28, mass: 0.4 });
  const spotlight = useMotionTemplate`radial-gradient(480px circle at ${springX}px ${springY}px, ${palette.spotlight}, transparent 70%)`;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setIsMobile(mq.matches);
    const listener = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    if (reducedMotion || isMobile) return;
    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [mouseX, mouseY, reducedMotion, isMobile]);

  const shouldAnimate = !reducedMotion && isTabVisible;

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden cyber-grid-bg" aria-hidden="true">
      {/* Lightweight cursor spotlight (desktop only) */}
      {shouldAnimate && !isMobile && <motion.div className="absolute inset-0" style={{ background: spotlight }} />}

      {/* GPU-friendly radial gradient mesh orbs (no heavy blur filter passes) */}
      <motion.div
        animate={shouldAnimate ? { x: [0, 36, -18, 0], y: [0, -24, 18, 0] } : undefined}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background: `radial-gradient(circle, ${palette.orb1} 0%, transparent 70%)`,
          willChange: "transform",
        }}
        className="absolute -top-40 -left-32 h-[560px] w-[560px] rounded-full"
      />

      <motion.div
        animate={shouldAnimate ? { x: [0, -40, 24, 0], y: [0, 28, -16, 0] } : undefined}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        style={{
          background: `radial-gradient(circle, ${palette.orb2} 0%, transparent 70%)`,
          willChange: "transform",
        }}
        className="absolute top-1/4 -right-40 h-[620px] w-[620px] rounded-full"
      />
    </div>
  );
}

export function AnimatedBackground() {
  return (
    <React.Suspense fallback={<div className="pointer-events-none fixed inset-0 -z-10 cyber-grid-bg" />}>
      <AnimatedBackgroundInner />
    </React.Suspense>
  );
}
