"use client";

import { motion } from "framer-motion";
import { CalendarDays, Key, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";

export default function FeaturesGrid() {
  const t = useTranslations("landing.features");

  const features = [
    {
      icon: CalendarDays,
      title: t("smartScheduling"),
      description: t("smartSchedulingDesc"),
      tone: "bg-[#E6F0FF] text-[#0052CC]",
    },
    {
      icon: Key,
      title: t("invisibleCheckin"),
      description: t("invisibleCheckinDesc"),
      tone: "bg-violet-100 text-violet-700",
    },
    {
      icon: TrendingUp,
      title: t("revenueAi"),
      description: t("revenueAiDesc"),
      tone: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <aside className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55 }}
        className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-card"
      >
        <div className="space-y-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${feature.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-slate-950">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </aside>
  );
}
