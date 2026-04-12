"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Success badge with spring pop, optional pulse rings, and SVG check path draw.
 */
export default function AnimatedSuccessIcon({ className = "" }) {
  const reduce = useReducedMotion();

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {!reduce && (
        <>
          <motion.span
            aria-hidden
            className="absolute h-28 w-28 rounded-full border-2 border-emerald-500/25"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: [1, 1.35], opacity: [0.45, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.span
            aria-hidden
            className="absolute h-28 w-28 rounded-full border border-emerald-400/20"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: [1, 1.2], opacity: [0.3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 0.4 }}
          />
        </>
      )}

      <motion.div
        initial={{ scale: 0, rotate: -8 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 22,
          mass: 0.8,
        }}
        className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#00875A] shadow-xl shadow-emerald-700/20 ring-4 ring-white/90"
      >
        <svg
          viewBox="0 0 48 48"
          className="h-[52px] w-[52px]"
          fill="none"
          aria-hidden
        >
          <motion.path
            d="M14 24.5l6.5 6.5L34 17"
            stroke="white"
            strokeWidth="3.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: {
                duration: reduce ? 0 : 0.55,
                delay: reduce ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              },
            }}
          />
        </svg>
      </motion.div>
    </div>
  );
}
