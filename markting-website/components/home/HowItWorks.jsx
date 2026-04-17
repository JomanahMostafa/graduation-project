"use client";

import { motion } from "framer-motion";

const STEPS = [
  {
    number: "01",
    title: "Sign Up in Minutes",
    description:
      "Create your account, add your hotel details, and configure staff roles. Our wizard guides you every step of the way.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Set Up Your Rooms",
    description:
      "Add room types, set pricing rules, and import existing reservations via CSV. Most hotels go live within 2 hours.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Start Managing",
    description:
      "Reservations, housekeeping, billing, and reports — all in one dashboard. Your team can start from day one.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
        <path d="M3 3v18h18" />
        <path d="M7 14v4M12 10v8M17 6v12" />
      </svg>
    ),
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-xl text-center"
        >
          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">
            How It Works
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Up and running in{" "}
            <span className="text-primary">under 2 hours</span>
          </h2>
          <p className="mt-4 text-base text-gray-500">
            No IT teams, no long implementations. Three simple steps and your hotel is live.
          </p>
        </motion.div>

        <motion.div
          className="relative mx-auto mt-16 grid max-w-5xl gap-8 sm:grid-cols-3"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* Connector line (desktop) */}
          <div
            className="pointer-events-none absolute top-10 left-[calc(16.67%+1.5rem)] hidden h-px w-[calc(66.67%-3rem)] bg-gradient-to-r from-primary/30 via-primary/50 to-primary/30 sm:block"
            aria-hidden
          />

          {STEPS.map((step) => (
            <motion.div
              key={step.number}
              variants={item}
              whileHover={{ y: -4, transition: { type: "spring", stiffness: 400, damping: 20 } }}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-soft">
                {step.icon}
                <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-5 text-base font-bold text-gray-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">{step.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
