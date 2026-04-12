"use client";

import { motion } from "framer-motion";
import { FeatureIcon } from "./icons";

const iconShell = {
  cloud: "bg-blue-100 text-blue-700",
  support: "bg-violet-100 text-violet-700",
  layers: "bg-emerald-100 text-emerald-700",
  chart: "bg-sky-100 text-sky-700",
  plug: "bg-amber-100 text-amber-800",
  mobile: "bg-indigo-100 text-indigo-700",
};

/**
 * 3-column feature grid with staggered scroll animation
 */
export default function Features({ intro, features }) {
  return (
    <section id="platform" className="bg-surface-muted py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45 }}
        >
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            {intro.title}
          </h2>
          <p className="mt-4 text-lg text-gray-600">{intro.subtitle}</p>
        </motion.div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.article
              key={f.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              whileHover={{ scale: 1.05, y: -4 }}
              className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-soft transition-shadow hover:shadow-card"
            >
              <div
                className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${iconShell[f.iconName] || "bg-gray-100 text-gray-700"}`}
              >
                <FeatureIcon name={f.iconName} className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">{f.description}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
