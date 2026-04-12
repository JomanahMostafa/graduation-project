"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const legal = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms of Service", href: "#" },
  { label: "Security", href: "#" },
  { label: "Cookie Settings", href: "#" },
];

export default function ThankYouFooter() {
  return (
    <footer className="relative z-10 mt-auto border-t border-gray-100 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
          >
            <p className="text-base font-bold tracking-tight text-gray-900">Lumiere Hospitality Systems</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-600">
              Elevating guest experiences through intelligent property management automation.
            </p>
          </motion.div>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2 lg:justify-end">
            {legal.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.05 * i, duration: 0.35 }}
              >
                <Link
                  href={item.href}
                  className="text-sm text-gray-500 transition-colors hover:text-gray-900"
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}
          </nav>
        </div>
        <motion.p
          className="mt-10 text-center text-xs text-gray-400"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15, duration: 0.4 }}
        >
          © 2026 Lumiere Hospitality Systems. All rights reserved.
        </motion.p>
      </div>
    </footer>
  );
}
