"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import Navbar from "@/components/home/Navbar";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

const CONTACT_CARDS = [
  {
    key: "sales",
    icon: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z",
    color: "blue",
  },
  {
    key: "support",
    icon: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z",
    color: "emerald",
  },
  {
    key: "partners",
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    color: "violet",
  },
];

const colorMap = {
  blue: { bg: "bg-blue-100", text: "text-blue-700" },
  emerald: { bg: "bg-emerald-100", text: "text-emerald-700" },
  violet: { bg: "bg-violet-100", text: "text-violet-700" },
};

export default function ContactPage() {
  const t = useTranslations("contact");
  const locale = useLocale();

  const subjects = t.raw("formSubjectOptions");
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // "success" | "error" | null
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = true;
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = true;
    if (!form.subject) e.subject = true;
    if (!form.message.trim()) e.message = true;
    return e;
  }

  async function handleSubmit(evt) {
    evt.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus("success");
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = (field) =>
    `w-full rounded-xl border px-4 py-3 text-sm text-gray-900 outline-none transition focus:ring-2 focus:ring-primary/30 ${
      errors[field]
        ? "border-rose-400 bg-rose-50"
        : "border-gray-200 bg-gray-50 focus:border-primary focus:bg-white"
    }`;

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-white py-20 sm:py-28">
          <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <motion.div initial="hidden" animate="show" variants={stagger}>
              <motion.span variants={fadeUp} className="inline-flex items-center rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary">
                {t("heroBadge")}
              </motion.span>
              <motion.h1 variants={fadeUp} className="mt-6 text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
                {t("heroTitle")}{" "}
                <span className="bg-gradient-to-r from-primary to-sky-500 bg-clip-text text-transparent">
                  {t("heroTitleHighlight")}
                </span>
              </motion.h1>
              <motion.p variants={fadeUp} className="mt-6 text-xl text-gray-500 leading-relaxed">
                {t("heroSubtitle")}
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Contact cards */}
        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={stagger} className="grid gap-6 sm:grid-cols-3">
              {CONTACT_CARDS.map(({ key, icon, color }) => {
                const c = colorMap[color];
                return (
                  <motion.div key={key} variants={fadeUp} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft">
                    <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${c.bg}`}>
                      <svg className={`h-5 w-5 ${c.text}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                      </svg>
                    </div>
                    <h3 className="font-bold text-gray-900">{t(`${key}Title`)}</h3>
                    <p className="mt-1 text-sm text-primary">{t(`${key}Email`)}</p>
                    <p className="mt-2 text-sm text-gray-500">{t(`${key}Desc`)}</p>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* Form + Office */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2">
              {/* Form */}
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="rounded-2xl border border-gray-100 bg-white p-8 shadow-card">
                <h2 className="text-2xl font-bold text-gray-900 mb-8">{t("heroTitle")} {t("heroTitleHighlight")}</h2>

                {status === "success" ? (
                  <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
                      <svg className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="font-semibold text-emerald-800">{t("formSuccess")}</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-gray-700">{t("formName")}</label>
                        <input type="text" placeholder={t("formNamePlaceholder")} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={inputClass("name")} />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-gray-700">{t("formEmail")}</label>
                        <input type="email" placeholder={t("formEmailPlaceholder")} value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className={inputClass("email")} />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-gray-700">{t("formSubject")}</label>
                      <select value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} className={inputClass("subject")}>
                        <option value="">—</option>
                        {Array.isArray(subjects) && subjects.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-gray-700">{t("formMessage")}</label>
                      <textarea rows={5} placeholder={t("formMessagePlaceholder")} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} className={inputClass("message")} />
                    </div>
                    {status === "error" && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{t("formError")}</div>
                    )}
                    <motion.button type="submit" disabled={submitting} whileHover={{ scale: submitting ? 1 : 1.02 }} whileTap={{ scale: submitting ? 1 : 0.98 }} className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg hover:shadow-primary/30 disabled:opacity-60">
                      {submitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                          </svg>
                          {t("formSubmitting")}
                        </span>
                      ) : t("formSubmit")}
                    </motion.button>
                  </form>
                )}
              </motion.div>

              {/* Office info */}
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }} className="flex flex-col gap-6">
                <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-soft">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                    <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-900">{t("officeTitle")}</h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-gray-500">{t("officeAddress")}</p>
                </div>

                {/* Map placeholder */}
                <div className="flex-1 overflow-hidden rounded-2xl border border-gray-100 bg-gradient-to-br from-gray-100 to-gray-200 shadow-soft min-h-[240px] flex items-center justify-center">
                  <div className="text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-soft">
                      <svg className="h-7 w-7 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-500">One Business Bay Tower · Dubai, UAE</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
