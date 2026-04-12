"use client";

import { motion } from "framer-motion";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 380, damping: 28 },
  },
};

/**
 * Feature-style card with hover lift, scale, and shadow micro-interaction.
 */
export default function SuccessCard({
  title,
  description,
  icon,
  accentClass = "bg-blue-50 text-[#0052CC]",
  className = "",
}) {
  return (
    <motion.article
      variants={cardVariants}
      whileHover={{
        scale: 1.025,
        y: -6,
        transition: { type: "spring", stiffness: 420, damping: 22 },
      }}
      whileTap={{ scale: 0.99 }}
      className={`group relative overflow-hidden rounded-2xl border border-gray-100/90 bg-white/95 p-6 shadow-soft backdrop-blur-sm transition-shadow duration-300 hover:border-gray-200/90 hover:shadow-card ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div
        className={`relative mb-4 inline-flex rounded-xl p-3 shadow-sm ring-1 ring-black/[0.04] ${accentClass}`}
      >
        <span className="transition-transform duration-300 group-hover:scale-110">
          {icon}
        </span>
      </div>
      <h3 className="relative text-base font-semibold tracking-tight text-gray-900">
        {title}
      </h3>
      <p className="relative mt-2 text-sm leading-relaxed text-gray-600">
        {description}
      </p>
    </motion.article>
  );
}
