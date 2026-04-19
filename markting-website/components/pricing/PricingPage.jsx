"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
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

const PLANS = [
  {
    key: "starter",
    monthlyPrice: 49,
    annualPrice: 39,
    features_en: [
      "Up to 20 rooms",
      "2 user accounts",
      "Core PMS & reservations",
      "Mobile check-in",
      "Email support",
    ],
    features_ar: [
      "حتى 20 غرفة",
      "حسابين للمستخدمين",
      "نظام الإدارة الأساسي والحجوزات",
      "تسجيل دخول عبر الجوال",
      "دعم بالبريد الإلكتروني",
    ],
    highlight: false,
  },
  {
    key: "professional",
    monthlyPrice: 149,
    annualPrice: 119,
    features_en: [
      "Up to 100 rooms",
      "10 user accounts",
      "Everything in Starter",
      "Revenue analytics dashboard",
      "Channel manager (50+ OTAs)",
      "Priority 24/7 support",
      "API access",
    ],
    features_ar: [
      "حتى 100 غرفة",
      "10 حسابات للمستخدمين",
      "كل ما في الخطة المبتدئة",
      "لوحة تحليلات الإيرادات",
      "مدير القنوات (أكثر من 50 منصة OTA)",
      "دعم أولوي 24/7",
      "الوصول إلى API",
    ],
    highlight: true,
  },
  {
    key: "enterprise",
    monthlyPrice: null,
    annualPrice: null,
    features_en: [
      "Unlimited rooms",
      "Unlimited users",
      "Everything in Professional",
      "Dedicated account manager",
      "Custom SLA & uptime guarantee",
      "SSO & SAML integration",
      "On-site onboarding",
    ],
    features_ar: [
      "غرف غير محدودة",
      "مستخدمون غير محدودون",
      "كل ما في الخطة الاحترافية",
      "مدير حساب مخصص",
      "اتفاقية مستوى خدمة مخصصة وضمان وقت التشغيل",
      "تكامل SSO وSAML",
      "تأهيل في الموقع",
    ],
    highlight: false,
  },
];

const FAQS = [
  {
    en_q: "Can I switch plans at any time?",
    ar_q: "هل يمكنني تغيير الخطة في أي وقت؟",
    en_a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing cycle.",
    ar_a: "نعم، يمكنك الترقية أو تخفيض خطتك في أي وقت. تسري التغييرات في بداية دورة الفوترة التالية.",
  },
  {
    en_q: "Is there a free trial?",
    ar_q: "هل هناك نسخة تجريبية مجانية؟",
    en_a: "We offer a 14-day free trial on our Starter and Professional plans — no credit card required.",
    ar_a: "نقدم تجربة مجانية لمدة 14 يومًا على خطتَي المبتدئ والاحترافي — دون الحاجة إلى بطاقة ائتمانية.",
  },
  {
    en_q: "What payment methods do you accept?",
    ar_q: "ما طرق الدفع المقبولة؟",
    en_a: "We accept all major credit cards, ACH transfers, and wire transfers for annual plans.",
    ar_a: "نقبل جميع بطاقات الائتمان الرئيسية، والتحويلات ACH، والتحويلات المصرفية للخطط السنوية.",
  },
  {
    en_q: "Do you offer discounts for hotel groups?",
    ar_q: "هل تقدمون خصومات لمجموعات الفنادق؟",
    en_a: "Yes, we have custom pricing for multi-property groups. Contact our sales team to discuss your needs.",
    ar_a: "نعم، لدينا أسعار مخصصة لمجموعات العقارات المتعددة. تواصل مع فريق المبيعات لدينا لمناقشة احتياجاتك.",
  },
  {
    en_q: "What happens to my data if I cancel?",
    ar_q: "ماذا يحدث لبياناتي إذا ألغيت الاشتراك؟",
    en_a: "You retain full access to your data export for 60 days after cancellation. We never hold data hostage.",
    ar_a: "تحتفظ بإمكانية الوصول الكامل لتصدير بياناتك لمدة 60 يومًا بعد الإلغاء. لن نحتجز بياناتك أبدًا.",
  },
  {
    en_q: "Is You-Inn compliant with data regulations?",
    ar_q: "هل You-Inn متوافق مع لوائح حماية البيانات؟",
    en_a: "Yes, we are GDPR compliant, SOC-2 Type II certified, and fully compliant with UAE PDPL data regulations.",
    ar_a: "نعم، نحن متوافقون مع GDPR، ومعتمدون بـ SOC-2 نوع II، ومتوافقون تمامًا مع لوائح حماية بيانات الإمارات.",
  },
];

export default function PricingPage() {
  const t = useTranslations("pricing");
  const locale = useLocale();
  const isAr = locale === "ar";

  const [annual, setAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-white py-20 sm:py-28">
          <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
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
                {t("heroTitle")}
                {t("heroTitleHighlight") ? (
                  <span className="bg-gradient-to-r from-primary to-sky-500 bg-clip-text text-transparent">
                    {" "}
                    {t("heroTitleHighlight")}
                  </span>
                ) : null}
              </motion.h1>
              <motion.p
                variants={fadeUp}
                className="mt-6 text-xl text-gray-500"
              >
                {t("heroSubtitle")}
              </motion.p>

              {/* Toggle */}
              <motion.div
                variants={fadeUp}
                className="mt-8 inline-flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-1 shadow-soft"
              >
                <button
                  onClick={() => setAnnual(false)}
                  className={`rounded-lg px-5 py-2 text-sm font-semibold transition-all ${!annual ? "bg-primary text-white shadow-md" : "text-gray-500 hover:text-gray-900"}`}
                >
                  {t("monthly")}
                </button>
                <button
                  onClick={() => setAnnual(true)}
                  className={`flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-all ${annual ? "bg-primary text-white shadow-md" : "text-gray-500 hover:text-gray-900"}`}
                >
                  {t("annual")}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${annual ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"}`}
                  >
                    {t("annualDiscount")}
                  </span>
                </button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Pricing cards */}
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
              variants={stagger}
              className="grid gap-8 md:grid-cols-3"
            >
              {PLANS.map((plan) => {
                const price = annual ? plan.annualPrice : plan.monthlyPrice;
                const billing = annual ? "annual" : "monthly";
                const features = isAr ? plan.features_ar : plan.features_en;
                const planName = t(`${plan.key}Name`);
                const planDesc = t(`${plan.key}Desc`);
                return (
                  <motion.div
                    key={plan.key}
                    variants={fadeUp}
                    className={`relative flex flex-col rounded-2xl p-8 ${plan.highlight
                        ? "border-2 border-primary bg-gradient-to-b from-primary/5 to-white shadow-card"
                        : "border border-gray-200 bg-white shadow-soft"
                      }`}
                  >
                    {plan.highlight && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-bold text-white shadow">
                        {t("mostPopular")}
                      </span>
                    )}
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        {planName}
                      </h2>
                      <p className="mt-2 text-sm text-gray-500">{planDesc}</p>

                      <div className="mt-6 flex items-end gap-1">
                        <AnimatePresence mode="wait">
                          <motion.span
                            key={`${plan.key}-${annual}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                            className="text-4xl font-extrabold tracking-tight text-gray-900"
                          >
                            {price !== null ? `$${price}` : t("contactSales")}
                          </motion.span>
                        </AnimatePresence>
                        {price !== null && (
                          <span className="mb-1 text-sm text-gray-400">
                            {annual ? t("perMonthBilled") : t("perMonth")}
                          </span>
                        )}
                      </div>
                    </div>

                    <ul className="mt-8 flex-1 space-y-3">
                      {features.map((f) => (
                        <li
                          key={f}
                          className="flex items-start gap-2.5 text-sm text-gray-600"
                        >
                          <svg
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2.5}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          {f}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-8">
                      <Link
                        href={localePath(
                          locale,
                          `/landing?plan=${plan.key}&billing=${billing}`,
                        )}
                        className={`block w-full rounded-xl py-3.5 text-center text-sm font-semibold transition-shadow ${plan.highlight
                            ? "bg-primary text-white shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/30"
                            : "border-2 border-gray-200 text-gray-700 hover:border-primary hover:text-primary"
                          }`}
                      >
                        {plan.key === "enterprise"
                          ? t("contactSales")
                          : t("getStarted")}
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-gray-50 py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-10 text-center text-3xl font-bold tracking-tight text-gray-900"
            >
              {t("faqTitle")}
            </motion.h2>
            <div className="space-y-3">
              {FAQS.map((faq, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.04 }}
                  className="rounded-xl border border-gray-200 bg-white overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between px-6 py-4 text-start"
                  >
                    <span className="font-semibold text-gray-900 text-sm">
                      {isAr ? faq.ar_q : faq.en_q}
                    </span>
                    <svg
                      className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${openFaq === i ? "rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-5 text-sm text-gray-500 leading-relaxed">
                          {isAr ? faq.ar_a : faq.en_a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-surface-muted py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.5 }}
              className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-primary to-primary-dark px-8 py-14 text-center shadow-card sm:px-12"
            >
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
              <div className="relative mx-auto max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-white">
                  {t("ctaTitle")}
                </h2>
                <p className="mt-4 text-lg text-blue-100">{t("ctaSubtitle")}</p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                  <Link
                    href={localePath(locale, "/contact")}
                    className="inline-flex min-w-[180px] items-center justify-center rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-primary shadow-lg hover:shadow-xl"
                  >
                    {t("ctaPrimary")}
                  </Link>
                  <Link
                    href={localePath(locale, "/#features")}
                    className="inline-flex min-w-[180px] items-center justify-center rounded-2xl border-2 border-white/80 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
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
