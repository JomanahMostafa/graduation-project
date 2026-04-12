"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { FeatureIcon } from "./icons";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const tintStyles = {
  blue: "bg-blue-100 text-blue-700",
  purple: "bg-violet-100 text-violet-700",
  green: "bg-emerald-100 text-emerald-700",
};

/** Single partner tile: monospace badge + name, premium hover */
function PartnerLogoTile({ logo, index, variant = "marquee" }) {
  const isStatic = variant === "static";
  return (
    <motion.div
      initial={
        isStatic ? { opacity: 0, y: 14, filter: "blur(4px)" } : undefined
      }
      whileInView={
        isStatic ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined
      }
      viewport={isStatic ? { once: true, amount: 0.4 } : undefined}
      transition={
        isStatic
          ? { duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }
          : undefined
      }
      whileHover={{
        scale: 1.04,
        y: -3,
        transition: { type: "spring", stiffness: 420, damping: 22 },
      }}
      whileTap={{ scale: 0.98 }}
      className="group relative flex h-[52px] shrink-0 items-center gap-3 rounded-2xl border border-gray-200/80 bg-white/90 px-4 shadow-sm backdrop-blur-sm transition-shadow duration-300 hover:border-primary/25 hover:shadow-md hover:shadow-primary/5"
    >
      <motion.span
        className="flex h-8 min-w-[2rem] items-center justify-center rounded-lg bg-gray-900/[0.06] font-mono text-[10px] font-bold uppercase tracking-widest text-gray-500 ring-1 ring-inset ring-gray-900/[0.06]"
        whileHover={{
          scale: 1.08,
          backgroundColor: "rgba(29, 78, 216, 0.08)",
          color: "#1d4ed8",
        }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
      >
        {logo.abbr}
      </motion.span>
      <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 transition-colors duration-300 group-hover:text-gray-800">
        {logo.name}
      </span>
    </motion.div>
  );
}

function PartnerLogosRow({ trustedBy, partnerLogos }) {
  const reduceMotion = useReducedMotion();
  const labels = partnerLogos.map((l) => l.name).join(", ");

  if (reduceMotion) {
    return (
      <motion.div
        className="mx-auto mt-14 max-w-5xl"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45 }}
      >
        <p className="text-center text-sm font-medium text-gray-500">
          {trustedBy}
        </p>
        <p className="sr-only">Trusted partners: {labels}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          {partnerLogos.map((logo, index) => (
            <PartnerLogoTile
              key={logo.name}
              logo={logo}
              index={index}
              variant="static"
            />
          ))}
        </div>
      </motion.div>
    );
  }

  const loop = [...partnerLogos, ...partnerLogos];

  return (
    <motion.div
      className="mx-auto mt-14 max-w-6xl"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="text-center text-sm font-medium text-gray-500">
        {trustedBy}
      </p>
      <p className="sr-only">Trusted partners: {labels}</p>

      <div className="relative mt-8">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white via-white/95 to-transparent sm:w-20"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white via-white/95 to-transparent sm:w-20"
          aria-hidden
        />

        <div className="overflow-hidden py-1">
          <div className="partner-marquee-track flex w-max items-center gap-4 sm:gap-8">
            {loop.map((logo, i) => (
              <PartnerLogoTile
                key={`${logo.name}-${i}`}
                logo={logo}
                index={i}
                variant="marquee"
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Hero({ hero, partnerLogos, heroHighlights }) {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-white pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(59,130,246,0.15),transparent)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={item}>
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
              {hero.badge}
            </span>
          </motion.div>

          <motion.h1
            variants={item}
            className="mt-6 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl"
          >
            {hero.title}{" "}
            <span className="text-primary">{hero.titleHighlight}</span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 text-lg leading-relaxed text-gray-600 sm:text-xl"
          >
            {hero.subtitle}
          </motion.p>

          <motion.div
            variants={item}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
              <Link
                id="demo"
                href="/landing"
                className="inline-flex min-w-[180px] items-center justify-center rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-shadow hover:shadow-xl hover:shadow-primary/35"
              >
                {hero.primaryCta}
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="#platform"
                className="inline-flex min-w-[180px] items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 px-6 py-3.5 text-sm font-semibold text-gray-800 transition-colors hover:border-gray-300 hover:bg-white"
              >
                {hero.secondaryCta}
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>

        <PartnerLogosRow
          trustedBy={hero.trustedBy}
          partnerLogos={partnerLogos}
        />

        <motion.div
          className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-3"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
        >
          {heroHighlights.map((h) => (
            <motion.div
              key={h.id}
              variants={item}
              whileHover={{ scale: 1.05, y: -2 }}
              className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-soft"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tintStyles[h.tint] || tintStyles.blue}`}
              >
                <FeatureIcon name={h.iconName} className="h-6 w-6" />
              </div>
              <div className="text-left">
                <p className="text-2xl font-bold tracking-tight text-gray-900">
                  {h.value}
                </p>
                <p className="text-sm text-gray-500">{h.label}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
