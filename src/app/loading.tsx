"use client";

import { motion } from "framer-motion";

export default function Loading() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center select-none">
      <div className="overflow-hidden">
        <motion.div
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
          className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tighter text-white"
        >
          AEGISHUB
        </motion.div>
      </div>
      <motion.div
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        className="mt-4 text-xs font-mono uppercase tracking-[0.28em] text-emerald-400"
      >
        Loading Workspace...
      </motion.div>
    </div>
  );
}
