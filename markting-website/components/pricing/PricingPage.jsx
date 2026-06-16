"use client";

import { useState, useEffect } from "react";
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
    en_q: "Is EELU-HOTEL compliant with data regulations?",
    ar_q: "هل EELU-HOTEL متوافق مع لوائح حماية البيانات؟",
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

  const [packages, setPackages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPackages() {
      try {
        const res = await fetch("/api/packages");
        if (!res.ok) {
          throw new Error("Failed to load packages");
        }
        const data = await res.json();
        setPackages(Array.isArray(data) ? data : (data.results || []));
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchPackages();
  }, []);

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
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading-skeletons"
                  initial="hidden"
                  animate="show"
                  exit="hidden"
                  variants={stagger}
                  className="grid gap-8 md:grid-cols-3"
                >
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex flex-col rounded-2xl p-8 border border-gray-200 bg-white shadow-soft animate-pulse"
                    >
                      <div className="h-6 w-1/2 rounded bg-gray-200" />
                      <div className="mt-4 h-4 w-1/4 rounded bg-gray-200" />
                      <div className="mt-2 h-4 w-5/6 rounded bg-gray-200" />
                      <div className="mt-6 h-10 w-1/3 rounded bg-gray-200" />
                      <ul className="mt-8 flex-1 space-y-3">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <li key={idx} className="flex gap-2">
                            <div className="h-4 w-4 rounded bg-gray-200 shrink-0" />
                            <div className="h-4 w-2/3 rounded bg-gray-200" />
                          </li>
                        ))}
                      </ul>
                      <div className="mt-8 h-12 rounded-xl bg-gray-200" />
                    </div>
                  ))}
                </motion.div>
              ) : error ? (
                <motion.div
                  key="error-state"
                  initial="hidden"
                  animate="show"
                  exit="hidden"
                  className="col-span-full py-12 text-center"
                >
                  <p className="text-red-500 font-semibold">
                    {isAr ? "عذراً، فشل تحميل باقات الأسعار." : "Sorry, failed to load pricing packages."}
                  </p>
                  <button
                    onClick={async () => {
                      setIsLoading(true);
                      setError(null);
                      try {
                        const res = await fetch("/api/packages");
                        if (!res.ok) throw new Error("Failed to load packages");
                        const data = await res.json();
                        setPackages(Array.isArray(data) ? data : (data.results || []));
                      } catch (err) {
                        setError(err.message);
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-primary/95 transition-all"
                  >
                    {isAr ? "إعادة المحاولة" : "Retry"}
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="packages-list"
                  initial="hidden"
                  animate="show"
                  variants={stagger}
                  className="grid gap-8 md:grid-cols-3"
                >
                  {packages.map((pkg) => {
                    const price = annual ? pkg.price_annual : pkg.price;
                    const billing = annual ? "annual" : "monthly";
                    const features = isAr ? pkg.features_ar : pkg.features_en;
                    const planName = isAr ? pkg.name_ar : pkg.name;
                    const planDesc = isAr ? pkg.description_ar : pkg.description;
                    const minRooms = pkg.min_rooms;
                    const maxRooms = pkg.max_rooms;
                    return (
                      <motion.div
                        key={pkg.id}
                        variants={fadeUp}
                        className={`relative flex flex-col rounded-2xl p-8 ${
                          pkg.is_highlight
                            ? "border-2 border-primary bg-gradient-to-b from-primary/5 to-white shadow-card"
                            : "border border-gray-200 bg-white shadow-soft"
                        }`}
                      >
                        {pkg.is_highlight && (
                          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-bold text-white shadow">
                            {t("mostPopular")}
                          </span>
                        )}
                        <div>
                          <h2 className="text-xl font-bold text-gray-900">
                            {planName}
                          </h2>

                          {/* Room Range Badge */}
                          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            {minRooms} - {maxRooms} {isAr ? "غرفة" : "rooms"}
                          </div>

                          <p className="mt-3 text-sm text-gray-500">{planDesc}</p>

                          <div className="mt-6 flex items-end gap-1">
                            <AnimatePresence mode="wait">
                              <motion.span
                                key={`${pkg.id}-${annual}`}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2 }}
                                className="text-4xl font-extrabold tracking-tight text-gray-900"
                              >
                                {price !== null && price !== undefined ? `$${Math.round(price)}` : t("contactSales")}
                              </motion.span>
                            </AnimatePresence>
                            {price !== null && price !== undefined && (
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
                              `/signup?plan=${pkg.name.toLowerCase().replace(" package", "")}&billing=${billing}`,
                            )}
                            className={`block w-full rounded-xl py-3.5 text-center text-sm font-semibold transition-shadow ${
                              pkg.is_highlight
                                ? "bg-primary text-white shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/30"
                                : "border-2 border-gray-200 text-gray-700 hover:border-primary hover:text-primary"
                            }`}
                          >
                            {t("getStarted")}
                          </Link>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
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
