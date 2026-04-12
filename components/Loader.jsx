"use client";

import { motion } from "framer-motion";

/**
 * Inner visuals for the full-screen loader (parent supplies motion wrapper for AnimatePresence).
 */
export default function Loader({
  message = "Preparing your experience…",
  subMessage,
}) {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(59,130,246,0.18),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_80%_60%,rgba(139,92,246,0.12),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_15%_70%,rgba(59,130,246,0.1),transparent_45%)]" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[min(520px,90vw)] w-[min(520px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[min(380px,70vw)] w-[min(380px,70vw)] -translate-x-1/2 -translate-y-[45%] rounded-full bg-violet-500/10 blur-[80px]" />

      <div className="relative flex flex-col items-center px-6">
        <motion.div
          className="relative mb-10 h-[72px] w-[72px] sm:h-20 sm:w-20"
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="absolute inset-0 rounded-full p-[3px] sm:p-[3.5px] shadow-lg shadow-blue-500/15"
            style={{
              background:
                "conic-gradient(from 0deg, #3b82f6, #6366f1, #8b5cf6, #a78bfa, #60a5fa, #3b82f6)",
            }}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.35, ease: "linear" }}
          >
            <div className="flex h-full w-full items-center justify-center rounded-full bg-white/95 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-sm">
              <motion.div
                className="h-2 w-2 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 opacity-90 shadow-md shadow-blue-500/30"
                animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </motion.div>
        </motion.div>

        <motion.p
          className="max-w-sm text-center text-[15px] font-medium tracking-tight text-gray-700 sm:text-base"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {message}
        </motion.p>

        {subMessage ? (
          <motion.p
            className="mt-2 max-w-xs text-center text-sm text-gray-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.28, duration: 0.4 }}
          >
            {subMessage}
          </motion.p>
        ) : null}

        <div className="mt-8 flex items-center gap-2" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 shadow-sm shadow-blue-500/40"
              animate={{
                scale: [1, 1.35, 1],
                opacity: [0.35, 1, 0.35],
              }}
              transition={{
                duration: 1.15,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.18,
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
