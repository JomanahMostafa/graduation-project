"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-white pb-16 pt-10 sm:pb-20 sm:pt-14"
    >
      <div
        className="absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-[#E6F0FF] via-white/80 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute right-0 top-8 hidden h-80 w-80 translate-x-10 rounded-full bg-[#DBE9FF]/60 blur-3xl md:block"
        aria-hidden="true"
      />
      <div
        className="absolute left-0 top-24 hidden h-64 w-64 rounded-full bg-violet-200/40 blur-3xl lg:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
        >
          <span className="inline-flex items-center rounded-full border border-[#D5E6FF] bg-[#E6F0FF] px-4 py-2 text-xs font-semibold uppercase tracking-[0.34em] text-[#0052CC]">
            The digital concierge experience
          </span>
          <h1 className="mt-8 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            See how <span className="text-slate-950">Lumiere</span> transforms
            your <span className="text-[#0052CC]">hotel operations</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            Join 500+ boutique properties redefining hospitality with our
            all-in-one platform. Simple, sophisticated, and silent.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-5">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="#form"
                className="inline-flex items-center justify-center rounded-full bg-[#0052CC] px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#0052CC]/25 transition hover:bg-[#0047B3]"
              >
                Request a Demo
              </Link>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="#solutions"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Explore Solutions
              </Link>
            </motion.div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            <div className="inline-flex items-center gap-3 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/10">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />{" "}
              Trusted by 500+ GMs
            </div>
            <div className="flex items-center gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <span
                  key={index}
                  className="h-9 w-9 rounded-full border border-white bg-slate-900/10 ring-1 ring-slate-200"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
