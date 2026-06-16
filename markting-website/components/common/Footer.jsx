"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";

export default function Footer() {
  const [openModal, setOpenModal] = useState(null);
  const t = useTranslations("legal");

  return (
    <>
      <footer className="border-t border-gray-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center gap-6">
            <p className="text-sm font-semibold text-gray-900 text-center">
              EELU-HOTEL © 2026. All rights reserved.
            </p>
          </div>
        </div>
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
    </>
  );
}
