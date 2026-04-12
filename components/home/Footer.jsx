"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const footerReveal = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const linkItem = {
  hidden: { opacity: 0, x: -8 },
  show: (i) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] },
  }),
};

/**
 * Footer with scroll-triggered stagger, animated link rows, and social hover motion
 */
export default function Footer({ footer }) {
  return (
    <footer id="pricing" className="overflow-hidden border-t border-gray-200 bg-white">
      <div id="login" className="scroll-mt-24" />
      <motion.div
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15, margin: "0px 0px -40px 0px" }}
        variants={footerReveal}
      >
        <div className="grid gap-10 lg:grid-cols-4">
          <motion.div className="lg:col-span-1" variants={fadeUp}>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="#top"
                className="inline-block text-lg font-bold tracking-tight text-gray-900 transition-colors hover:text-primary"
              >
                Lumiere
              </Link>
            </motion.div>
            <motion.p
              className="mt-3 max-w-xs text-sm leading-relaxed text-gray-600"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15, duration: 0.5 }}
            >
              {footer.tagline}
            </motion.p>
            <motion.div
              className="mt-5 flex gap-3"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
              }}
            >
              {[
                { label: "LinkedIn", text: "in" },
                { label: "X", text: "X" },
              ].map((s) => (
                <motion.a
                  key={s.label}
                  href="#"
                  aria-label={s.label}
                  variants={{
                    hidden: { opacity: 0, scale: 0.6, y: 8 },
                    show: {
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: { type: "spring", stiffness: 400, damping: 22 },
                    },
                  }}
                  whileHover={{
                    scale: 1.12,
                    y: -3,
                    borderColor: "rgba(29, 78, 216, 0.35)",
                    color: "#1D4ED8",
                    boxShadow: "0 8px 24px -8px rgba(29, 78, 216, 0.25)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-xs font-semibold text-gray-500 transition-colors"
                >
                  {s.text}
                </motion.a>
              ))}
            </motion.div>
          </motion.div>

          {footer.columns.map((col, colIndex) => (
            <motion.div key={col.heading} variants={fadeUp} custom={colIndex}>
              <motion.h3
                className="text-sm font-semibold text-gray-900"
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.05 * colIndex, duration: 0.4 }}
              >
                {col.heading}
              </motion.h3>
              <ul className="mt-4 space-y-2">
                {col.links.map((l, i) => (
                  <motion.li
                    key={l.label}
                    custom={i + colIndex * 3}
                    variants={linkItem}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.2 }}
                  >
                    <motion.div whileHover={{ x: 4 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                      <Link
                        href={l.href}
                        className="group inline-flex items-center gap-2 text-sm text-gray-600"
                      >
                        <span className="inline-block h-px w-0 bg-primary transition-all duration-300 group-hover:w-3" />
                        <span className="transition-colors group-hover:text-gray-900">{l.label}</span>
                      </Link>
                    </motion.div>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="relative mt-12 flex flex-col items-start justify-between gap-4 border-t border-gray-100 pt-8 sm:flex-row sm:items-center"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.span
            className="absolute left-0 top-0 h-px w-0 bg-gradient-to-r from-primary/60 via-primary/30 to-transparent"
            initial={{ width: "0%" }}
            whileInView={{ width: "100%" }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          />
          <motion.p
            className="text-sm text-gray-500"
            whileInView={{ opacity: [0.6, 1] }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {footer.copyright}
          </motion.p>
          <ul className="flex flex-wrap gap-6">
            {footer.legal.map((l, i) => (
              <motion.li
                key={l.label}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.08 * i, duration: 0.35 }}
              >
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    href={l.href}
                    className="relative text-sm text-gray-500 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-primary after:transition-all hover:text-gray-800 hover:after:w-full"
                  >
                    {l.label}
                  </Link>
                </motion.div>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </motion.div>
    </footer>
  );
}
