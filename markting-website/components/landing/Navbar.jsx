"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

export default function Navbar() {
  const t = useTranslations("landing.navbar");

  const navItems = [
    { label: t("product"), href: "#product" },
    { label: t("solutions"), href: "#solutions" },
    { label: t("resources"), href: "#resources" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="#top"
          className="text-xl font-semibold tracking-tight text-slate-950"
        >
          EELU-HOTEL
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="#form"
            className="hidden text-sm font-medium text-slate-600 transition hover:text-slate-900 md:inline"
          >
            {t("login")}
          </Link>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="#form"
              className="inline-flex items-center justify-center rounded-full bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#0052CC]/20 transition hover:bg-[#0047B3]"
            >
              {t("getDemo")}
            </Link>
          </motion.div>
        </div>
      </nav>
    </header>
  );
}
