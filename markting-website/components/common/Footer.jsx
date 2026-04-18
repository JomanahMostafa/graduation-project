"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const legalLinks = [
  { label: "Privacy Policy", id: "privacy" },
  { label: "Terms of Service", id: "terms" },
];

export default function Footer() {
  const [openModal, setOpenModal] = useState(null);

  return (
    <>
      <footer className="border-t border-gray-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <p className="text-sm font-semibold text-gray-900">
              You-Inn © 2026. All rights reserved.
            </p>
            <nav className="flex flex-wrap gap-6 text-sm text-gray-600">
              {legalLinks.map((link) => (
                <motion.button
                  key={link.id}
                  onClick={() => setOpenModal(link.id)}
                  className="transition hover:text-gray-900"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {link.label}
                </motion.button>
              ))}
            </nav>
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
    </>
  );
}
