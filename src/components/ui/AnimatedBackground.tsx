"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { useMotionPreference } from "./MotionProvider";

interface PaletteConfig {
  id: string;
  orb1: string;
  orb2: string;
  orb3: string;
  orb4: string;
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
    return {
      id: "cybersecurity",
      orb1: "rgba(99, 102, 241, 0.24)",
      orb2: "rgba(59, 130, 246, 0.20)",
      orb3: "rgba(16, 185, 129, 0.16)",
      orb4: "rgba(168, 85, 247, 0.15)",
      spotlight: "rgba(99, 102, 241, 0.12)",
    };
  }
  if (dom === "devops") {
    return {
      id: "devops",
      orb1: "rgba(6, 182, 212, 0.24)",
      orb2: "rgba(14, 165, 233, 0.20)",
      orb3: "rgba(99, 102, 241, 0.15)",
      orb4: "rgba(20, 184, 166, 0.15)",
      spotlight: "rgba(6, 182, 212, 0.12)",
    };
  }
  if (dom === "ai-ml") {
    return {
      id: "ai-ml",
      orb1: "rgba(168, 85, 247, 0.24)",
      orb2: "rgba(236, 72, 153, 0.18)",
      orb3: "rgba(56, 189, 248, 0.15)",
      orb4: "rgba(99, 102, 241, 0.16)",
      spotlight: "rgba(168, 85, 247, 0.12)",
    };
  }
  if (dom === "software-development") {
    return {
      id: "software-development",
      orb1: "rgba(99, 102, 241, 0.24)",
      orb2: "rgba(56, 189, 248, 0.20)",
      orb3: "rgba(168, 85, 247, 0.15)",
      orb4: "rgba(16, 185, 129, 0.14)",
      spotlight: "rgba(99, 102, 241, 0.12)",
    };
  }
  if (dom === "fullstack") {
    return {
      id: "fullstack",
      orb1: "rgba(20, 184, 166, 0.24)",
      orb2: "rgba(16, 185, 129, 0.20)",
      orb3: "rgba(0, 165, 201, 0.16)",
      orb4: "rgba(110, 86, 255, 0.15)",
      spotlight: "rgba(20, 184, 166, 0.12)",
    };
  }
  if (pathname.startsWith("/admin") || pathname.startsWith("/company")) {
    return {
      id: "admin",
      orb1: "rgba(245, 158, 11, 0.20)",
      orb2: "rgba(99, 102, 241, 0.18)",
      orb3: "rgba(0, 165, 201, 0.15)",
      orb4: "rgba(236, 72, 153, 0.12)",
      spotlight: "rgba(245, 158, 11, 0.10)",
    };
  }
  return {
    id: "landing",
    orb1: "rgba(16, 185, 129, 0.22)",
    orb2: "rgba(110, 86, 255, 0.22)",
    orb3: "rgba(0, 165, 201, 0.18)",
    orb4: "rgba(236, 72, 153, 0.14)",
    spotlight: "rgba(0, 165, 201, 0.11)",
  };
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
  const springX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.45 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.45 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${springX}px ${springY}px, ${palette.spotlight}, transparent 68%)`;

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
      {/* Slow flowing ambient gradient wash */}
      <motion.div
        animate={shouldAnimate ? { opacity: [0.55, 0.85, 0.55], scale: [1, 1.04, 1] } : undefined}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background: `linear-gradient(125deg, ${palette.orb3} 0%, transparent 45%, ${palette.orb4} 100%)`,
          willChange: "transform, opacity",
        }}
        className="absolute inset-0"
      />

      {/* Cursor-following colour refraction spotlight (desktop only) */}
      {shouldAnimate && !isMobile && <motion.div className="absolute inset-0" style={{ background: spotlight }} />}

      {/* 4 Large drifting colour blobs for glass refraction */}
      <motion.div
        animate={shouldAnimate ? { x: [0, 56, -24, 0], y: [0, -34, 26, 0], scale: [1, 1.08, 0.96, 1] } : undefined}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background: `radial-gradient(circle, ${palette.orb1} 0%, transparent 68%)`,
          willChange: "transform",
        }}
        className="absolute -top-44 -left-36 h-[640px] w-[640px] rounded-full"
      />

      <motion.div
        animate={shouldAnimate ? { x: [0, -64, 32, 0], y: [0, 40, -24, 0], scale: [1, 0.94, 1.07, 1] } : undefined}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        style={{
          background: `radial-gradient(circle, ${palette.orb2} 0%, transparent 68%)`,
          willChange: "transform",
        }}
        className="absolute top-1/4 -right-44 h-[680px] w-[680px] rounded-full"
      />

      <motion.div
        animate={shouldAnimate ? { x: [0, 44, -36, 0], y: [0, -42, 20, 0] } : undefined}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 3 }}
        style={{
          background: `radial-gradient(circle, ${palette.orb3} 0%, transparent 70%)`,
          willChange: "transform",
        }}
        className="absolute -bottom-48 left-1/4 h-[580px] w-[580px] rounded-full"
      />

      <motion.div
        animate={shouldAnimate ? { x: [0, -32, 48, 0], y: [0, 30, -36, 0] } : undefined}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut", delay: 4 }}
        style={{
          background: `radial-gradient(circle, ${palette.orb4} 0%, transparent 70%)`,
          willChange: "transform",
        }}
        className="absolute top-2/3 -left-24 h-[520px] w-[520px] rounded-full"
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
