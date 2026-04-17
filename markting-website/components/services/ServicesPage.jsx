"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import {
  ConciergeBell, TrendingUp, Sparkles, Globe, Heart,
  BarChart2, CreditCard, Wrench, Plug, Settings,
} from "lucide-react";
import Navbar from "@/components/home/Navbar";

function localePath(locale, path) { return `/${locale}${path}`; }

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

// Static fallback services (used if API is unreachable)
const FALLBACK_SERVICES = [
  { id: 1, name_en: "Front Desk & Reservations", name_ar: "الاستقبال والحجوزات", desc_en: "Streamline check-in, check-out, and reservations with an intuitive drag-and-drop calendar.", desc_ar: "تبسيط تسجيل الوصول والمغادرة والحجوزات مع تقويم سحب وإفلات بديهي.", category: "operations", icon: "🏨" },
  { id: 2, name_en: "Revenue Management", name_ar: "إدارة الإيرادات", desc_en: "Dynamic pricing engine and analytics dashboard to maximize your RevPAR.", desc_ar: "محرك تسعير ديناميكي ولوحة تحليلات لتعظيم إيرادات المشغّل.", category: "revenue", icon: "📈" },
  { id: 3, name_en: "Housekeeping Management", name_ar: "إدارة التدبير المنزلي", desc_en: "Real-time room status tracking and automated task assignments for your housekeeping staff.", desc_ar: "تتبع حالة الغرف في الوقت الفعلي وتعيين المهام الآلية للموظفين.", category: "operations", icon: "🧹" },
  { id: 4, name_en: "Channel Manager", name_ar: "مدير القنوات", desc_en: "Sync inventory and rates across 50+ OTAs including Booking.com, Expedia, and Airbnb.", desc_ar: "مزامنة المخزون والأسعار عبر أكثر من 50 منصة OTA.", category: "distribution", icon: "🌐" },
  { id: 5, name_en: "Guest Experience", name_ar: "تجربة النزيل", desc_en: "Mobile check-in, digital room keys, in-app service requests, and post-stay surveys.", desc_ar: "تسجيل الوصول عبر الجوال ومفاتيح الغرف الرقمية وطلبات الخدمة.", category: "guest", icon: "⭐" },
  { id: 6, name_en: "Analytics & Reporting", name_ar: "التحليلات والتقارير", desc_en: "30+ pre-built reports and a drag-and-drop custom dashboard builder.", desc_ar: "أكثر من 30 تقريراً جاهزاً ومنشئ لوحات تحكم مخصصة.", category: "revenue", icon: "📊" },
  { id: 7, name_en: "Billing & Invoicing", name_ar: "الفوترة والفواتير", desc_en: "Automated invoicing, split-billing, and multi-currency support for international properties.", desc_ar: "فوترة آلية وتقسيم الفواتير ودعم العملات المتعددة.", category: "finance", icon: "💳" },
  { id: 8, name_en: "Maintenance & Work Orders", name_ar: "الصيانة وأوامر العمل", desc_en: "Log, assign, and track maintenance requests with photo attachments and priority flags.", desc_ar: "تسجيل وتعيين وتتبع طلبات الصيانة مع صور وأولويات.", category: "operations", icon: "🔧" },
  { id: 9, name_en: "API & Integrations", name_ar: "API والتكاملات", desc_en: "REST API and 100+ pre-built integrations with POS, spa, parking, and F&B systems.", desc_ar: "REST API وأكثر من 100 تكامل جاهز مع أنظمة نقاط البيع والسبا والمواقف.", category: "distribution", icon: "🔌" },
];

const SERVICE_ICONS = {
  1: ConciergeBell,
  2: TrendingUp,
  3: Sparkles,
  4: Globe,
  5: Heart,
  6: BarChart2,
  7: CreditCard,
  8: Wrench,
  9: Plug,
};

const CATEGORIES_EN = ["All", "Operations", "Revenue", "Distribution", "Guest", "Finance"];
const CATEGORIES_AR = ["الكل", "العمليات", "الإيرادات", "التوزيع", "النزيل", "المالية"];
const CATEGORY_KEYS = ["all", "operations", "revenue", "distribution", "guest", "finance"];

const STATS = [
  { en_value: "100+", ar_value: "+100", en_label: "Integrations", ar_label: "تكامل" },
  { en_value: "50+", ar_value: "+50", en_label: "OTA Channels", ar_label: "قناة OTA" },
  { en_value: "99.9%", ar_value: "99.9%", en_label: "Uptime SLA", ar_label: "ضمان وقت التشغيل" },
  { en_value: "24/7", ar_value: "24/7", en_label: "Live Support", ar_label: "دعم مباشر" },
];

export default function ServicesPage() {
  const t = useTranslations("services");
  const locale = useLocale();
  const isAr = locale === "ar";

  const [services, setServices] = useState(FALLBACK_SERVICES);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    async function fetchServices() {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/services/", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) setServices(data);
        }
      } catch {
        // Use static fallback silently
      }
    }
    fetchServices();
  }, []);

  const categories = isAr ? CATEGORIES_AR : CATEGORIES_EN;

  const filtered = activeCategory === "all"
    ? services
    : services.filter((s) => {
        const cat = s.category?.toLowerCase?.();
        return cat === activeCategory;
      });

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
              <motion.p variants={fadeUp} className="mt-6 text-xl text-gray-500">
                {t("heroSubtitle")}
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Stats strip */}
        <section className="border-y border-gray-100 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger} className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              {STATS.map((s, i) => (
                <motion.div key={i} variants={fadeUp} className="text-center">
                  <div className="text-3xl font-extrabold text-primary">{isAr ? s.ar_value : s.en_value}</div>
                  <div className="mt-1 text-sm text-gray-500">{isAr ? s.ar_label : s.en_label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Filter tabs + Service cards */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Category tabs */}
            <div className="mb-10 flex flex-wrap gap-2 justify-center">
              {CATEGORY_KEYS.map((key, i) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                    activeCategory === key
                      ? "bg-primary text-white shadow-md"
                      : "border border-gray-200 bg-white text-gray-600 hover:border-primary/50 hover:text-primary"
                  }`}
                >
                  {categories[i]}
                </button>
              ))}
            </div>

            {/* Cards */}
            <motion.div
              key={activeCategory}
              initial="hidden"
              animate="show"
              variants={stagger}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filtered.map((service) => {
                const name = isAr ? (service.name_ar || service.name) : (service.name_en || service.name);
                const desc = isAr ? (service.description_ar || service.desc_ar || service.description) : (service.description_en || service.desc_en || service.description);
                return (
                  <motion.div
                    key={service.id}
                    variants={fadeUp}
                    whileHover={{ y: -4 }}
                    className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-soft transition-shadow hover:shadow-card"
                  >
                    {(() => {
                      const Icon = SERVICE_ICONS[service.id] ?? Settings;
                      return (
                        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                          <Icon className="h-5 w-5 text-gray-600" strokeWidth={1.75} />
                        </div>
                      );
                    })()}
                    <h3 className="text-lg font-bold text-gray-900">{name}</h3>
                    <p className="mt-2 flex-1 text-sm text-gray-500 leading-relaxed">{desc}</p>
                    {service.price && (
                      <span className="mt-4 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary w-fit">
                        {service.price}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-surface-muted py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.5 }} className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-primary to-primary-dark px-8 py-14 text-center shadow-card sm:px-12">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
              <div className="relative mx-auto max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-white">{t("ctaTitle")}</h2>
                <p className="mt-4 text-lg text-blue-100">{t("ctaSubtitle")}</p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                  <Link href={localePath(locale, "/contact")} className="inline-flex min-w-[180px] items-center justify-center rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-primary shadow-lg hover:shadow-xl">
                    {t("ctaPrimary")}
                  </Link>
                  <Link href={localePath(locale, "/pricing")} className="inline-flex min-w-[180px] items-center justify-center rounded-2xl border-2 border-white/80 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10">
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
