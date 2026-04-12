"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const navItems = [
  { label: "Product", href: "#product" },
  { label: "Solutions", href: "#solutions" },
  { label: "Resources", href: "#resources" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="#top"
          className="text-xl font-semibold tracking-tight text-slate-950"
        >
          Lumiere <span className="text-[#0052CC]">PMS</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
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
            Login
          </Link>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="#form"
              className="inline-flex items-center justify-center rounded-full bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#0052CC]/20 transition hover:bg-[#0047B3]"
            >
              Get a Demo
            </Link>
          </motion.div>
        </div>
      </nav>
    </header>
  );
}
