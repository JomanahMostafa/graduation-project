"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import Navbar from "@/components/home/Navbar";

function localePath(locale, path) {
  return `/${locale}${path}`;
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

const TIMELINE = [
  {
    year: "2018",
    en: "Founded in Dubai with a vision to modernize hotel operations across the MENA region.",
    ar: "التأسيس في دبي بهدف تحديث عمليات الفنادق في منطقة الشرق الأوسط وشمال أفريقيا.",
  },
  {
    year: "2019",
    en: "Launched our first PMS product serving 50 boutique hotels.",
    ar: "إطلاق أول منتج لنظام إدارة العقارات لخدمة 50 فندق بوتيك.",
  },
  {
    year: "2021",
    en: "Expanded globally — 1,000+ hotels across 32 countries.",
    ar: "التوسع عالميًا — أكثر من 1,000 فندق في 32 دولة.",
  },
  {
    year: "2023",
    en: "Released our AI-powered revenue management and distribution modules.",
    ar: "إصدار وحدة إدارة الإيرادات والتوزيع المدعومة بالذكاء الاصطناعي.",
  },
  {
    year: "2025",
    en: "Reached 5,000 hotels and 10 million bookings processed.",
    ar: "الوصول إلى 5,000 فندق و10 ملايين حجز معالج.",
  },
  {
    year: "2026",
    en: "Introducing EELU-HOTEL v2 — the most advanced hotel management platform ever built.",
    ar: "إطلاق EELU-HOTEL الإصدار الثاني — أكثر منصة إدارة فنادق تطوراً تم بناؤها على الإطلاق.",
  },
];

const TEAM = [
  {
    name: "Nada Muhammed",
    role_en: "UI/UX Designer",
    role_ar: "مصمم واجهات المستخدم والتجربة",
    initials: "NM",
    image: "/images/team/Nada Muhammed.jpg",
  },
  {
    name: "Nourhan Atef",
    role_en: "UI/UX Designer",
    role_ar: "مصمم واجهات المستخدم والتجربة",
    initials: "NA",
    image: "/images/team/Nourhan Atef.jpg",
  },
  {
    name: "Donia Farouk",
    role_en: "Front-End Developer",
    role_ar: "مطور Front-End",
    initials: "DF",
    image: "/images/team/Donia Farouk.jpg",
  },
  {
    name: "Jomanah Mostafa",
    role_en: "Front-End Developer",
    role_ar: "مطور Front-End",
    initials: "JM",
    image: "/images/team/Jomanah Mostafa.jpg",
  },
  {
    name: "Gerges Mamdouh",
    role_en: "Front-End Developer",
    role_ar: "مطور Front-End",
    initials: "GM",
    image: "/images/team/Gerges Mamdouh.jpg",
  },
  {
    name: "Omar Heikal",
    role_en: "Team Leader & Back-End Developer",
    role_ar: "قائد فريق ومطور Back-End",
    initials: "OH",
    image: "/images/team/Omar Heikal.jpg",
  },
  {
    name: "Farid Ahmed",
    role_en: "Back-End Developer",
    role_ar: "مطور Back-End",
    initials: "FA",
    image: "/images/team/Farid Ahmed.jpg",
  },
  {
    name: "Mohamed Eid",
    role_en: "AI Developer",
    role_ar: "مطور ذكاء اصطناعي",
    initials: "ME",
    image: "/images/team/Mohamed Eid.jpg",
  },
  {
    name: "Beshoy Kamal",
    role_en: "AI Developer",
    role_ar: "مطور ذكاء اصطناعي",
    initials: "BK",
    image: "/images/team/Beshoy Kamal.jpg",
  },
];

const VALUES = [
  {
    iconPath: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    en_title: "Reliability",
    ar_title: "الموثوقية",
    en_desc:
      "99.9% uptime, proactive monitoring, and instant incident response.",
    ar_desc: "وقت تشغيل 99.9%، مراقبة استباقية، وصل فوري للحوادث.",
    color: "emerald",
  },
  {
    iconPath: "M13 10V3L4 14h7v7l9-11h-7z",
    en_title: "Innovation",
    ar_title: "الابتكار",
    en_desc:
      "We ship features that solve real hotel problems, not just fill a roadmap.",
    ar_desc: "نقدم ميزات تحل مشاكل حقيقية للفنادق، لا مجرد تعبئة خارطة طريق.",
    color: "blue",
  },
  {
    iconPath:
      "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
    en_title: "Security",
    ar_title: "الأمان",
    en_desc:
      "Enterprise-grade security, SOC-2 compliant, and end-to-end encrypted.",
    ar_desc: "أمان على مستوى المؤسسات، متوافق مع SOC-2، ومشفر من طرف إلى طرف.",
    color: "violet",
  },
  {
    iconPath:
      "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    en_title: "Partnership",
    ar_title: "الشراكة",
    en_desc:
      "We grow when you grow. Your success metrics are our success metrics.",
    ar_desc: "ننمو معك. مقاييس نجاحك هي مقاييس نجاحنا.",
    color: "sky",
  },
  {
    iconPath: "M4 6h16M4 12h8m-8 6h16",
    en_title: "Simplicity",
    ar_title: "البساطة",
    en_desc:
      "Beautiful software that anyone on your team can learn in under an hour.",
    ar_desc: "برنامج أنيق يمكن لأي عضو في فريقك تعلمه في أقل من ساعة.",
    color: "amber",
  },
  {
    iconPath:
      "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z",
    en_title: "24/7 Support",
    ar_title: "دعم متواصل",
    en_desc:
      "Real hospitality experts available around the clock in your language.",
    ar_desc: "خبراء ضيافة حقيقيون متاحون على مدار الساعة بلغتك.",
    color: "rose",
  },
];

const colorMap = {
  emerald: "bg-emerald-100 text-emerald-700",
  blue: "bg-blue-100 text-blue-700",
  violet: "bg-violet-100 text-violet-700",
  sky: "bg-sky-100 text-sky-700",
  amber: "bg-amber-100 text-amber-700",
  rose: "bg-rose-100 text-rose-700",
};

export default function AboutPage() {
  const t = useTranslations("about");
  const locale = useLocale();
  const isAr = locale === "ar";

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-white py-24 sm:py-32">
          <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <motion.div initial="hidden" animate="show" variants={stagger}>
              <motion.span
                variants={fadeUp}
                className="inline-flex items-center rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary"
              >
                {t("heroBadge")}
              </motion.span>
              <motion.h1
                variants={fadeUp}
                className="mt-6 text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl"
              >
                {t("heroTitle")}{" "}
                <span className="bg-gradient-to-r from-primary to-sky-500 bg-clip-text text-transparent">
                  {t("heroTitleHighlight")}
                </span>
              </motion.h1>
              <motion.p
                variants={fadeUp}
                className="mt-6 text-xl text-gray-500 leading-relaxed"
              >
                {t("heroSubtitle")}
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 md:grid-cols-2">
              {[
                {
                  title: t("missionTitle"),
                  text: t("missionText"),
                  icon: "M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z",
                  color: "blue",
                },
                {
                  title: t("visionTitle"),
                  text: t("visionText"),
                  icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
                  color: "violet",
                },
              ].map(({ title, text, icon, color }) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5 }}
                  className="rounded-2xl border border-gray-100 bg-white p-8 shadow-card"
                >
                  <div
                    className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${color === "blue" ? "bg-blue-100" : "bg-violet-100"}`}
                  >
                    <svg
                      className={`h-6 w-6 ${color === "blue" ? "text-blue-700" : "text-violet-700"}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d={icon}
                      />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                  <p className="mt-3 text-gray-500 leading-relaxed">{text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="bg-gray-50 py-20 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-14 text-center text-3xl font-bold tracking-tight text-gray-900"
            >
              {t("timelineTitle")}
            </motion.h2>
            <div className="relative">
              <div className="absolute start-[calc(3rem-1px)] top-0 bottom-0 w-px bg-gray-200" />
              <div className="space-y-10">
                {TIMELINE.map(({ year, en, ar }, i) => (
                  <motion.div
                    key={year}
                    initial={{ opacity: 0, x: isAr ? 20 : -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    className="relative flex gap-6"
                  >
                    <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-white text-xs font-bold text-primary">
                      {year}
                    </div>
                    <p className="self-center text-gray-600 leading-relaxed">
                      {isAr ? ar : en}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-14 text-center"
            >
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                {t("teamTitle")}
              </h2>
              <p className="mt-3 text-gray-500">{t("teamSubtitle")}</p>
            </motion.div>
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              variants={stagger}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {TEAM.map(({ name, role_en, role_ar, initials, image }) => (
                <motion.div
                  key={name}
                  variants={fadeUp}
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-soft transition-shadow hover:shadow-card"
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark overflow-hidden">
                    <img
                      src={image}
                      alt={name}
                      className="h-full w-full object-cover rounded-2xl"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        const fallback = e.target.nextSibling;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                    <div className="hidden h-full w-full items-center justify-center text-lg font-bold text-white">
                      {initials}
                    </div>
                  </div>
                  <p className="font-bold text-gray-900">{name}</p>
                  <p className="mt-1 text-sm text-gray-500">
                    {isAr ? role_ar : role_en}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Values */}
        <section className="bg-gray-50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-14 text-center"
            >
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                {t("valuesTitle")}
              </h2>
              <p className="mt-3 text-gray-500">{t("valuesSubtitle")}</p>
            </motion.div>
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              variants={stagger}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {VALUES.map(
                ({ iconPath, en_title, ar_title, en_desc, ar_desc, color }) => (
                  <motion.div
                    key={en_title}
                    variants={fadeUp}
                    className="rounded-2xl bg-white p-6 shadow-soft"
                  >
                    <div
                      className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl ${colorMap[color]}`}
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d={iconPath}
                        />
                      </svg>
                    </div>
                    <h3 className="font-bold text-gray-900">
                      {isAr ? ar_title : en_title}
                    </h3>
                    <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                      {isAr ? ar_desc : en_desc}
                    </p>
                  </motion.div>
                ),
              )}
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-surface-muted py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.5 }}
              className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-primary to-primary-dark px-8 py-14 text-center shadow-card sm:px-12 sm:py-16"
            >
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
              <div className="relative mx-auto max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {t("ctaTitle")}
                </h2>
                <p className="mt-4 text-lg text-blue-100">{t("ctaSubtitle")}</p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                  <Link
                    href={localePath(locale, "/contact")}
                    className="inline-flex min-w-[180px] items-center justify-center rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-primary shadow-lg transition-shadow hover:shadow-xl"
                  >
                    {t("ctaPrimary")}
                  </Link>
                  <Link
                    href={localePath(locale, "/contact")}
                    className="inline-flex min-w-[180px] items-center justify-center rounded-2xl border-2 border-white/80 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    {t("ctaSecondary")}
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
    </>
  );
}
