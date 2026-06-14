"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const partners = ["Villa Rossa", "LumiHaven", "AZURE"];

export default function TrustSection() {
  const t = useTranslations("landing.trust");

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <motion.div
        className="rounded-[2rem] border border-slate-200 bg-slate-50 px-6 py-8 shadow-card sm:px-8 sm:py-10"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.35 }}
        variants={reveal}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-500">
              {t("badge")}
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              {t("title")}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-slate-700">
            {partners.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
