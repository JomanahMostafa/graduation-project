"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

function resolveHomeHref(href, homeHashPrefix) {
  if (!homeHashPrefix) return href;
  if (href === "#top") return "/";
  return `/${href}`;
}

/**
 * Sticky navbar with blur on scroll, mobile drawer, and animated CTAs.
 * homeHashPrefix: hash links resolve to the homepage (e.g. /#platform).
 * showProductSuffix: show blue “PMS” after the word Lumiere.
 */
export default function Navbar({ navbar, homeHashPrefix = false, showProductSuffix = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const r = (href) => resolveHomeHref(href, homeHashPrefix);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-gray-200/80 bg-white/85 shadow-soft backdrop-blur-md"
          : "border-transparent bg-white/90 backdrop-blur-sm"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href={r("#top")}
          className="text-lg font-bold tracking-tight text-gray-900 transition-colors hover:text-primary"
        >
          Lumiere
          {showProductSuffix ? (
            <span className="font-bold text-[#0052CC]"> PMS</span>
          ) : null}
        </Link>

        <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex">
          {navbar.links.map((item) => (
            <li key={item.label}>
              <Link
                href={r(item.href)}
                className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href={r("#login")}
            className="hidden text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 sm:inline"
          >
            {navbar.loginLabel}
          </Link>
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.98 }} className="hidden sm:block">
            <Link
              href={r("#cta")}
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg hover:shadow-primary/30"
            >
              {navbar.demoLabel}
            </Link>
          </motion.div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-gray-100 bg-white md:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {navbar.links.map((item) => (
                <Link
                  key={item.label}
                  href={r(item.href)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={r("#login")}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                onClick={() => setOpen(false)}
              >
                {navbar.loginLabel}
              </Link>
              <Link
                href={r("#cta")}
                className="mt-2 block rounded-xl bg-primary px-3 py-3 text-center text-sm font-semibold text-white"
                onClick={() => setOpen(false)}
              >
                {navbar.demoLabel}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
