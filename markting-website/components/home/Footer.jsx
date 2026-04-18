"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import CommonFooter from "@/components/common/Footer";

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

export default function Footer({ footer }) {
  const [openModal, setOpenModal] = useState(null);

  const handleLegalClick = (id) => {
    setOpenModal(id);
  };

  return (
    <>
      <footer
        id="pricing"
        className="overflow-hidden border-t border-gray-200 bg-white"
      >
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
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  href="#top"
                  className="inline-block text-lg font-bold tracking-tight text-gray-900 transition-colors hover:text-primary"
                >
                  You-Inn
                </Link>
              </motion.div>
              <motion.p
                className="mt-3 max-w-xs text-sm leading-relaxed text-gray-600"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15, duration: 0.5 }}
              >
                {footer?.tagline}
              </motion.p>
              <motion.div
                className="mt-5 flex gap-3"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={{
                  hidden: {},
                  show: {
                    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
                  },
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
                        transition: {
                          type: "spring",
                          stiffness: 400,
                          damping: 22,
                        },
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

            {footer?.columns?.map((col, colIndex) => (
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
                  {col.links.map((l, i) => {
                    const isLegal =
                      l.label === "Privacy Policy" ||
                      l.label === "Terms of Service";
                    const modalId =
                      l.label === "Privacy Policy"
                        ? "privacy"
                        : l.label === "Terms of Service"
                          ? "terms"
                          : null;

                    return (
                      <motion.li
                        key={l.label}
                        custom={i + colIndex * 3}
                        variants={linkItem}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.2 }}
                      >
                        <motion.div
                          whileHover={{ x: 4 }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 25,
                          }}
                        >
                          {isLegal ? (
                            <button
                              onClick={() => handleLegalClick(modalId)}
                              className="group inline-flex items-center gap-2 text-sm text-gray-600 cursor-pointer"
                            >
                              <span className="inline-block h-px w-0 bg-primary transition-all duration-300 group-hover:w-3" />
                              <span className="transition-colors group-hover:text-gray-900">
                                {l.label}
                              </span>
                            </button>
                          ) : (
                            <Link
                              href={l.href}
                              className="group inline-flex items-center gap-2 text-sm text-gray-600"
                            >
                              <span className="inline-block h-px w-0 bg-primary transition-all duration-300 group-hover:w-3" />
                              <span className="transition-colors group-hover:text-gray-900">
                                {l.label}
                              </span>
                            </Link>
                          )}
                        </motion.div>
                      </motion.li>
                    );
                  })}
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
              transition={{
                duration: 0.9,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.15,
              }}
            />
            <motion.p
              className="text-sm text-gray-500"
              whileInView={{ opacity: [0.6, 1] }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              {footer?.copyright}
            </motion.p>
          </motion.div>
        </motion.div>
      </footer>

      {/* Privacy Modal */}
      <AnimatePresence>
        {openModal === "privacy" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Privacy Policy
                </h2>
                <button
                  onClick={() => setOpenModal(null)}
                  className="text-2xl text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4 text-gray-700 text-sm leading-relaxed">
                <p>
                  <strong>Last Updated: April 18, 2026</strong>
                </p>
                <p>
                  You-Inn ("we," "us," or "our") operates the You-Inn property
                  management system. This page informs you of our policies
                  regarding the collection, use, and disclosure of personal data
                  when you use our service.
                </p>
                <h3 className="mt-6 font-semibold text-gray-900">
                  1. Information Collection and Use
                </h3>
                <p>
                  We collect several different types of information for various
                  purposes to provide and improve our service to you.
                </p>
                <h3 className="font-semibold text-gray-900">
                  2. Types of Data Collected
                </h3>
                <ul className="list-disc pl-5 space-y-2">
                  <li>
                    Personal Data: Email address, name, phone number, address,
                    etc.
                  </li>
                  <li>
                    Usage Data: Browser type, IP address, pages visited, time
                    and date of visits.
                  </li>
                  <li>
                    Cookies and Tracking: We use cookies to track activity on
                    our service.
                  </li>
                </ul>
                <h3 className="font-semibold text-gray-900">3. Use of Data</h3>
                <p>
                  You-Inn uses the collected data for various purposes including
                  providing services, improving services, analyzing usage,
                  detecting fraud, and communicating with you.
                </p>
                <h3 className="font-semibold text-gray-900">
                  4. Security of Data
                </h3>
                <p>
                  We implement appropriate security measures to protect your
                  personal data. However, no method of transmission over the
                  Internet or electronic storage is 100% secure.
                </p>
                <h3 className="font-semibold text-gray-900">5. Contact Us</h3>
                <p>
                  If you have any questions about this Privacy Policy, please
                  contact us at privacy@you-inn.com.
                </p>
              </div>
              <button
                onClick={() => setOpenModal(null)}
                className="mt-6 w-full rounded-lg bg-primary px-4 py-2 text-white font-semibold hover:bg-primary/90"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terms Modal */}
      <AnimatePresence>
        {openModal === "terms" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Terms of Service
                </h2>
                <button
                  onClick={() => setOpenModal(null)}
                  className="text-2xl text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4 text-gray-700 text-sm leading-relaxed">
                <p>
                  <strong>Last Updated: April 18, 2026</strong>
                </p>
                <p>
                  Welcome to You-Inn. These Terms of Service ("Terms") govern
                  your use of our website and services. By accessing and using
                  You-Inn, you accept and agree to be bound by and comply with
                  these Terms.
                </p>
                <h3 className="mt-6 font-semibold text-gray-900">
                  1. Use License
                </h3>
                <p>
                  Permission is granted to temporarily download one copy of the
                  materials (information or software) on You-Inn for personal,
                  non-commercial transitory viewing only.
                </p>
                <h3 className="font-semibold text-gray-900">2. Disclaimer</h3>
                <p>
                  The materials on You-Inn are provided on an 'as is' basis.
                  You-Inn makes no warranties, expressed or implied, and hereby
                  disclaims and negates all other warranties.
                </p>
                <h3 className="font-semibold text-gray-900">3. Limitations</h3>
                <p>
                  In no event shall You-Inn or its suppliers be liable for any
                  damages (including, without limitation, damages for loss of
                  data or profit, or due to business interruption).
                </p>
                <h3 className="font-semibold text-gray-900">
                  4. Accuracy of Materials
                </h3>
                <p>
                  The materials appearing on You-Inn could include technical,
                  typographical, or photographic errors. You-Inn does not
                  warrant that any of the materials on our website are accurate
                  or complete.
                </p>
                <h3 className="font-semibold text-gray-900">5. Links</h3>
                <p>
                  You-Inn has not reviewed all of the sites linked to its
                  website and is not responsible for the contents of any such
                  linked site. The inclusion of any link does not imply
                  endorsement by You-Inn of the site.
                </p>
                <h3 className="font-semibold text-gray-900">
                  6. Modifications
                </h3>
                <p>
                  You-Inn may revise these Terms of Service at any time without
                  notice. By using this website, you are agreeing to be bound by
                  the then current version of these Terms of Service.
                </p>
              </div>
              <button
                onClick={() => setOpenModal(null)}
                className="mt-6 w-full rounded-lg bg-primary px-4 py-2 text-white font-semibold hover:bg-primary/90"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Common Footer with Legal Links */}
      <CommonFooter />
    </>
  );
}
