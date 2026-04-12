"use client";

import { motion, useReducedMotion } from "framer-motion";

function LogoTile({ logo, index }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(4px)" }}
      whileInView={reduce ? false : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{
        scale: 1.04,
        y: -2,
        transition: { type: "spring", stiffness: 420, damping: 22 },
      }}
      className="group flex h-[48px] shrink-0 items-center gap-2.5 rounded-2xl border border-gray-200/70 bg-white/80 px-3.5 shadow-sm backdrop-blur-sm transition-shadow duration-300 hover:border-gray-300 hover:shadow-md"
    >
      <span className="flex h-7 min-w-[1.75rem] items-center justify-center rounded-lg bg-gray-900/[0.05] font-mono text-[9px] font-bold uppercase tracking-widest text-gray-400 ring-1 ring-inset ring-gray-900/[0.06] transition-colors group-hover:bg-[#0052CC]/10 group-hover:text-[#0052CC]">
        {logo.abbr}
      </span>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 transition-colors group-hover:text-gray-700">
        {logo.name}
      </span>
    </motion.div>
  );
}

export default function ThankYouTrustRow({ label, partnerLogos }) {
  if (!partnerLogos?.length) return null;
  return (
    <div className="mt-12 w-full max-w-3xl">
      <p className="text-center text-[11px] font-medium uppercase tracking-[0.22em] text-gray-400">
        {label}
      </p>
      <p className="sr-only">Partner marks: {partnerLogos.map((l) => l.name).join(", ")}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {partnerLogos.map((logo, i) => (
          <LogoTile key={`${logo.name}-${i}`} logo={logo} index={i} />
        ))}
      </div>
    </div>
  );
}
