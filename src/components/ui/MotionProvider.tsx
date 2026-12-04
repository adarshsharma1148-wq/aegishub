"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { BrandCurtainLoader } from "./BrandCurtainLoader";

interface MotionPreferenceContextValue {
  reducedMotion: boolean;
  userReducedPref: boolean;
  setUserReducedPref: (val: boolean) => void;
  isTabVisible: boolean;
}

const MotionPreferenceContext = createContext<MotionPreferenceContextValue>({
  reducedMotion: false,
  userReducedPref: false,
  setUserReducedPref: () => {},
  isTabVisible: true,
});

export function useMotionPreference() {
  return useContext(MotionPreferenceContext);
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const systemReduced = useReducedMotion();
  const [userReducedPref, setUserReducedPrefState] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("aegishub-reduced-motion");
      if (saved === "true") setUserReducedPrefState(true);
    } catch {
      // ignore storage errors
    }

    const onVisibility = () => setIsTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const setUserReducedPref = (val: boolean) => {
    setUserReducedPrefState(val);
    try {
      localStorage.setItem("aegishub-reduced-motion", String(val));
    } catch {
      // ignore storage errors
    }
  };

  const reducedMotion = Boolean(systemReduced || userReducedPref);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  return (
    <MotionPreferenceContext.Provider
      value={{ reducedMotion, userReducedPref, setUserReducedPref, isTabVisible }}
    >
      {!reducedMotion && (
        <motion.div
          style={{ scaleX }}
          className="fixed top-0 left-0 right-0 h-[2px] origin-left z-50 bg-gradient-to-r from-[#92eb00] via-[#00a5c9] to-[#6e56ff] pointer-events-none"
        />
      )}
      <BrandCurtainLoader />
      {children}
    </MotionPreferenceContext.Provider>
  );
}
