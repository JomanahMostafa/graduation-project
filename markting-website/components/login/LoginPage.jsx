"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { useAuth } from "@/contexts/AuthContext";

function localePath(locale, path) {
  return `/${locale}${path}`;
}

export default function LoginPage() {
  const t = useTranslations("login");
  const locale = useLocale();
  const router = useRouter();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const e = {};
    if (!form.email.trim()) e.email = true;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = true;
    if (!form.password) e.password = true;
    return e;
  }

  async function handleSubmit(evt) {
    evt.preventDefault();
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    setErrors({});
    setServerError("");
    setSubmitting(true);
    try {
      const user = await login(form.email.trim(), form.password);
      if (user && user.has_plan) {
        const baseUrl =
          process.env.NEXT_PUBLIC_OWNER_DASHBOARD_URL || "http://localhost:5173";
        const dashboardUrl = `${baseUrl.replace(/\/$/, "")}/login?email=${encodeURIComponent(form.email.trim())}`;
        window.location.href = dashboardUrl;
      } else {
        router.push(localePath(locale, "/landing"));
      }
    } catch (err) {
      setServerError(err.message || t("errorGeneral"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left branding panel */}
      <div
        className="relative hidden flex-col justify-between bg-cover bg-center bg-no-repeat px-12 py-16 lg:flex lg:w-[45%]"
        style={{ backgroundImage: "url('/images/login.png')" }}
      >
        {/* Background overlay with gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/30 to-blue-500/10"></div>
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />

        {/* Logo */}
        <Link
          href={localePath(locale, "/")}
          className="relative z-10 text-xl font-bold text-white"
        >
          EELU-HOTEL
        </Link>

        <div className="relative z-10">
          <blockquote className="mt-8">
            <p className="text-2xl font-semibold leading-relaxed text-white">
              &quot;EELU-HOTEL cut our check-in time by half and boosted our RevPAR
              by 18% in the first quarter.&quot;
            </p>
            <footer className="mt-6">
              <p className="font-semibold text-blue-100">Alexandra Holt</p>
              <p className="text-sm text-blue-200">
                GM · The Meridian Collection, Dubai
              </p>
            </footer>
          </blockquote>

          <div className="mt-12 flex gap-8">
            {[
              { value: "5k+", label: locale === "ar" ? "فندق" : "Hotels" },
              {
                value: "99.9%",
                label: locale === "ar" ? "وقت التشغيل" : "Uptime",
              },
              { value: "24/7", label: locale === "ar" ? "الدعم" : "Support" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-sm text-blue-200">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-blue-300">{t("trustLine")}</p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 items-center justify-center px-6 py-16 sm:px-10 lg:px-16 bg-white/80 backdrop-blur-sm">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Mobile logo */}
          <Link
            href={localePath(locale, "/")}
            className="mb-10 block text-xl font-bold text-gray-900 lg:hidden"
          >
            EELU-HOTEL
          </Link>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            {t("title")}
          </h1>
          <p className="mt-2 text-gray-500">{t("subtitle")}</p>

          <form onSubmit={handleSubmit} noValidate className="mt-10 space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-1.5"
              >
                {t("email")}
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder={t("emailPlaceholder")}
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 outline-none transition focus:ring-2 focus:ring-primary/30 ${
                  errors.email
                    ? "border-rose-400 bg-rose-50"
                    : "border-gray-200 bg-gray-50 focus:border-primary focus:bg-white"
                }`}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-1.5"
              >
                {t("password")}
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder={t("passwordPlaceholder")}
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
                className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 outline-none transition focus:ring-2 focus:ring-primary/30 ${
                  errors.password
                    ? "border-rose-400 bg-rose-50"
                    : "border-gray-200 bg-gray-50 focus:border-primary focus:bg-white"
                }`}
              />
            </div>

            {/* Server error */}
            {serverError && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {serverError}
              </motion.div>
            )}

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ scale: submitting ? 1 : 1.02 }}
              whileTap={{ scale: submitting ? 1 : 0.98 }}
              className="relative w-full overflow-hidden rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg hover:shadow-primary/30 disabled:opacity-60"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  {t("submitting")}
                </span>
              ) : (
                t("submit")
              )}
            </motion.button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            {t("noAccount")}{" "}
            <Link
              href={localePath(locale, "/signup")}
              className="font-semibold text-primary hover:underline"
            >
              {t("contactSales")}
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
