"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_CURTAIN } from "@/lib/motion";
import { useMotionPreference } from "./MotionProvider";

/**
 * Big-scale typography-only initial loader inspired by 6Minded.
 * Plays once per session, respects Reduced Motion, and never blocks navigation.
 */
export function BrandCurtainLoader() {
  const { reducedMotion } = useMotionPreference();
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;

    try {
      if (sessionStorage.getItem("aegishub-intro-shown") === "1") return;
      sessionStorage.setItem("aegishub-intro-shown", "1");
    } catch {
      // ignore storage errors
    }

    setVisible(true);
    const duration = 620;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setPercent(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setExiting(true), 80);
        setTimeout(() => setVisible(false), 520);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="big-text-loader"
        initial={{ y: "0%" }}
        animate={{ y: exiting ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE_CURTAIN }}
        className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#050212] text-white px-6 py-10 sm:px-14 sm:py-14 pointer-events-none select-none overflow-hidden"
      >
        <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.25em] text-slate-400">
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            AEGISHUB PLATFORM
          </motion.span>
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.05 }}>
            5 SPECIALISED DOMAINS
          </motion.span>
        </div>

        {/* Big-scale masked text animation */}
        <div className="my-auto overflow-hidden">
          <motion.h1
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 0.48, ease: EASE_CURTAIN }}
            className="text-6xl sm:text-8xl md:text-[9.5rem] font-bold tracking-tighter leading-none text-white"
          >
            AEGISHUB
          </motion.h1>
          <div className="overflow-hidden mt-3">
            <motion.p
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.48, delay: 0.08, ease: EASE_CURTAIN }}
              className="text-lg sm:text-2xl md:text-3xl font-medium tracking-tight text-slate-400"
            >
              Build. Secure. Deploy.
            </motion.p>
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-white/15 pt-6">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-400">
            Loading Workspace
          </span>
          <span className="font-mono text-5xl sm:text-7xl font-bold tracking-tighter tabular-nums text-white">
            {String(percent).padStart(2, "0")}%
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
