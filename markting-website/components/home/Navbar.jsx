"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { useAuth } from "@/contexts/AuthContext";

function localePath(locale, path) {
  return `/${locale}${path}`;
}

function normalizeHref(href, useHomePrefix) {
  if (!useHomePrefix) return href;
  if (href.startsWith("#")) {
    return `/${href}`;
  }
  return href;
}

function LocaleNavbar({ showProductSuffix }) {
  const t = useTranslations("navbar");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const switchLocale = locale === "en" ? "ar" : "en";
  const switchPath = pathname.replace(`/${locale}`, `/${switchLocale}`);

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

  const pageLinks = [
    { label: t("services"), href: localePath(locale, "/services") },
    { label: t("pricing"), href: localePath(locale, "/pricing") },
    { label: t("about"), href: localePath(locale, "/about") },
    { label: t("contact"), href: localePath(locale, "/contact") },
  ];

  async function handleLogout() {
    await logout();
    router.push(localePath(locale, "/"));
  }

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
          href={localePath(locale, "/")}
          className="shrink-0 text-lg font-bold tracking-tight text-gray-900 transition-colors hover:text-primary"
        >
          EELU-HOTEL
        </Link>

        <ul className="hidden items-center gap-5 xl:flex">
          {pageLinks.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={switchPath}
            className="hidden items-center rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition-all hover:border-primary/40 hover:text-primary sm:flex"
          >
            {t("switchLang")}
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-3 sm:flex">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                {user?.email?.[0]?.toUpperCase() ?? "U"}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                {t("logout")}
              </button>
            </div>
          ) : (
            <Link
              href={localePath(locale, "/login")}
              className="hidden text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 sm:inline"
            >
              {t("login")}
            </Link>
          )}

          <motion.div
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
            className="hidden sm:block"
          >
            <Link
              href={localePath(locale, "/signup")}
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg hover:shadow-primary/30"
            >
              {t("startTrial")}
            </Link>
          </motion.div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden
            >
              {open ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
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
            className="border-t border-gray-100 bg-white xl:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {pageLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 border-t border-gray-100 pt-3 flex flex-col gap-2">
                <Link
                  href={switchPath}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  onClick={() => setOpen(false)}
                >
                  {t("switchLang")}
                </Link>
                {isAuthenticated ? (
                  <button
                    onClick={() => {
                      handleLogout();
                      setOpen(false);
                    }}
                    className="block w-full text-start rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    {t("logout")}
                  </button>
                ) : (
                  <Link
                    href={localePath(locale, "/login")}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    onClick={() => setOpen(false)}
                  >
                    {t("login")}
                  </Link>
                )}
                <Link
                  href={localePath(locale, "/signup")}
                  className="mt-1 block rounded-xl bg-primary px-3 py-3 text-center text-sm font-semibold text-white"
                  onClick={() => setOpen(false)}
                >
                  {t("startTrial")}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function FallbackNavbar({ navbar, homeHashPrefix = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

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

  const pageLinks = navbar?.links ?? [];
  const loginLabel = navbar?.loginLabel || "Login";
  const demoLabel = navbar?.demoLabel || "Get a Demo";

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
          href="/"
          className="shrink-0 text-lg font-bold tracking-tight text-gray-900 transition-colors hover:text-primary"
        >
          EELU-HOTEL
        </Link>

        <ul className="hidden items-center gap-5 xl:flex">
          {pageLinks.map((item) => (
            <li key={item.label}>
              <Link
                href={normalizeHref(item.href, homeHashPrefix)}
                className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="hidden text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 sm:inline"
          >
            {loginLabel}
          </Link>
          <motion.div
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
            className="hidden sm:block"
          >
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg hover:shadow-primary/30"
            >
              {demoLabel}
            </Link>
          </motion.div>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden
            >
              {open ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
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
            className="border-t border-gray-100 bg-white xl:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {pageLinks.map((item) => (
                <Link
                  key={item.label}
                  href={normalizeHref(item.href, homeHashPrefix)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 border-t border-gray-100 pt-3 flex flex-col gap-2">
                <Link
                  href="/login"
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  onClick={() => setOpen(false)}
                >
                  {loginLabel}
                </Link>
                <Link
                  href="/signup"
                  className="mt-1 block rounded-xl bg-primary px-3 py-3 text-center text-sm font-semibold text-white"
                  onClick={() => setOpen(false)}
                >
                  {demoLabel}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default function Navbar({
  showProductSuffix = false,
  navbar,
  homeHashPrefix = false,
}) {
  if (navbar) {
    return <FallbackNavbar navbar={navbar} homeHashPrefix={homeHashPrefix} />;
  }
  return <LocaleNavbar showProductSuffix={showProductSuffix} />;
}
