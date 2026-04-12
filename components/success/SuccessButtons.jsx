"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const btnBase =
  "relative inline-flex min-h-[48px] w-full items-center justify-center overflow-hidden rounded-2xl px-6 py-3 text-sm font-semibold tracking-tight transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-auto";

/**
 * Primary + secondary CTAs with hover/tap motion and soft glow on primary.
 */
export default function SuccessButtons({
  primaryHref = "/",
  secondaryHref = "/#platform",
  primaryLabel = "Return to Homepage",
  secondaryLabel = "Explore Features",
}) {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4">
      <motion.div
        className="w-full sm:w-auto"
        whileHover={{ scale: 1.03, y: -1 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 450, damping: 22 }}
      >
        <Link
          href={primaryHref}
          className={`group/primary ${btnBase} bg-[#0052CC] text-white shadow-lg shadow-[#0052CC]/35 ring-1 ring-white/10 hover:bg-[#0047B3] hover:shadow-xl hover:shadow-[#0052CC]/40`}
        >
          <span className="relative z-10">{primaryLabel}</span>
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity group-hover/primary:opacity-100"
          />
        </Link>
      </motion.div>

      <motion.div
        className="w-full sm:w-auto"
        whileHover={{ scale: 1.03, y: -1 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 450, damping: 22 }}
      >
        <Link
          href={secondaryHref}
          className={`${btnBase} border border-gray-200/90 bg-gray-50/90 text-gray-800 shadow-sm hover:border-gray-300 hover:bg-white hover:shadow-md`}
        >
          {secondaryLabel}
        </Link>
      </motion.div>
    </div>
  );
}
