"use client";

import { motion } from "framer-motion";
import { CalendarDays, Key, TrendingUp } from "lucide-react";

const features = [
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    description:
      "Automate room assignments and cleaning rotations with an algorithmic heart.",
    tone: "bg-[#E6F0FF] text-[#0052CC]",
  },
  {
    icon: Key,
    title: "Invisible Check-in",
    description:
      "Remove the friction of arrival with mobile keys and automated verification.",
    tone: "bg-violet-100 text-violet-700",
  },
  {
    icon: TrendingUp,
    title: "Revenue AI",
    description:
      "Predict demand and adjust rates in real-time to maximize yield per room.",
    tone: "bg-emerald-100 text-emerald-700",
  },
];

export default function FeaturesGrid() {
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

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, delay: 0.08 }}
        className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-700 via-indigo-600 to-slate-950 p-8 text-white shadow-card"
      >
        <div className="rounded-[1.75rem] bg-white/10 p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-[#93C5FD]">
            Customer story
          </p>
          <h3 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            “Lumiere didn’t just organize our bookings; it transformed our guest
            experience.”
          </h3>
          <p className="mt-4 text-sm leading-7 text-slate-200/90">
            We’ve seen a 40% increase in direct revenue with less manual work
            and smarter room operations.
          </p>

          <div className="mt-6 flex items-center gap-4 border-t border-white/10 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-white/15 text-white">
              MT
            </div>
            <div>
              <p className="font-semibold text-white">Marcus Thorne</p>
              <p className="text-sm text-slate-200/80">
                GM, The Obsidian Collection
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </aside>
  );
}
