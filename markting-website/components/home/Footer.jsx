"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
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
  const t = useTranslations("legal");
  const locale = useLocale();
  const isAr = locale === "ar";
  const linkAlign = isAr ? "text-right" : "text-left";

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
                  EELU-HOTEL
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
                  className={`text-sm font-semibold text-gray-900 ${linkAlign}`}
                  initial={{ opacity: 0, y: 6 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.05 * colIndex, duration: 0.4 }}
                >
                  {col.heading}
                </motion.h3>
                <ul className="mt-4 space-y-2">
                  {col.links.map((l, i) => {
                    const isLegal = l.href === "/privacy" || l.href === "/terms";
                    const modalId = l.href === "/privacy"
                      ? "privacy"
                      : l.href === "/terms"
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
                              className={`group block w-full text-sm text-gray-600 ${linkAlign} cursor-pointer`}
                            >
                              {l.label}
                            </button>
                          ) : (
                            <Link
                              href={l.href}
                              className={`group block w-full text-sm text-gray-600 ${linkAlign}`}
                            >
                              {l.label}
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
                  {t("privacyPolicy")}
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
                  <strong>{t("lastUpdated")}</strong>
                </p>
                <p>{t("privacyIntro")}</p>
                <h3 className="mt-6 font-semibold text-gray-900">
                  {t("informationCollectionTitle")}
                </h3>
                <p>{t("informationCollectionText")}</p>
                <h3 className="font-semibold text-gray-900">
                  {t("typesOfDataTitle")}
                </h3>
                <ul className="list-disc pl-5 space-y-2">
                  <li>{t("personalData")}</li>
                  <li>{t("usageData")}</li>
                  <li>{t("cookiesTracking")}</li>
                </ul>
                <h3 className="font-semibold text-gray-900">
                  {t("useOfDataTitle")}
                </h3>
                <p>{t("useOfDataText")}</p>
                <h3 className="font-semibold text-gray-900">
                  {t("securityTitle")}
                </h3>
                <p>{t("securityText")}</p>
                <h3 className="font-semibold text-gray-900">
                  {t("contactUsTitle")}
                </h3>
                <p>{t("contactUsText")}</p>
              </div>
              <button
                onClick={() => setOpenModal(null)}
                className="mt-6 w-full rounded-lg bg-primary px-4 py-2 text-white font-semibold hover:bg-primary/90"
              >
                {t("close")}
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
                  {t("termsOfService")}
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
                  <strong>{t("lastUpdated")}</strong>
                </p>
                <p>{t("termsIntro")}</p>
                <h3 className="mt-6 font-semibold text-gray-900">
                  {t("useLicenseTitle")}
                </h3>
                <p>{t("useLicenseText")}</p>
                <h3 className="font-semibold text-gray-900">
                  {t("disclaimerTitle")}
                </h3>
                <p>{t("disclaimerText")}</p>
                <h3 className="font-semibold text-gray-900">
                  {t("limitationsTitle")}
                </h3>
                <p>{t("limitationsText")}</p>
                <h3 className="font-semibold text-gray-900">
                  {t("accuracyTitle")}
                </h3>
                <p>{t("accuracyText")}</p>
                <h3 className="font-semibold text-gray-900">
                  {t("linksTitle")}
                </h3>
                <p>{t("linksText")}</p>
                <h3 className="font-semibold text-gray-900">
                  {t("modificationsTitle")}
                </h3>
                <p>{t("modificationsText")}</p>
              </div>
              <button
                onClick={() => setOpenModal(null)}
                className="mt-6 w-full rounded-lg bg-primary px-4 py-2 text-white font-semibold hover:bg-primary/90"
              >
                {t("close")}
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
