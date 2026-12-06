"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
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

  return (
    <MotionPreferenceContext.Provider
      value={{ reducedMotion, userReducedPref, setUserReducedPref, isTabVisible }}
    >
      <BrandCurtainLoader />
      {children}
    </MotionPreferenceContext.Provider>
  );
}
