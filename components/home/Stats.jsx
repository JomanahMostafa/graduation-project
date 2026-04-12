"use client";

import { motion } from "framer-motion";

const accent = {
  emerald: "text-emerald-400",
  sky: "text-sky-400",
};

/**
 * Dark stats band with large numerals
 */
export default function Stats({ stats }) {
  return (
    <section id="customers" className="bg-gray-900 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              whileHover={{ scale: 1.03 }}
              className="rounded-2xl border border-gray-800 bg-gray-950/40 px-6 py-8 text-center shadow-inner sm:text-left"
            >
              <p
                className={`text-4xl font-bold tracking-tight text-white sm:text-5xl ${accent[s.accent] || "text-white"}`}
              >
                {s.value}
              </p>
              <p className="mt-2 text-sm font-medium text-gray-400">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
