"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Loader from "@/components/Loader";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Features from "./Features";
import FeatureSections from "./FeatureSections";
import HowItWorks from "./HowItWorks";
import Stats from "./Stats";
import Testimonials from "./Testimonials";
import CTA from "./CTA";
import Footer from "./Footer";
import CookieConsent from "@/components/CookieConsent";

/**
 * Fetches landing content from the mock API and renders all sections.
 * Premium loader with smooth exit and content fade-in.
 */
export default function HomePage({ locale = "en" }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`/api/home?locale=${locale}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        if (!cancelled) setData(json);
      } catch (e) {
        if (!cancelled) setError(e.message || "Something went wrong");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [locale]);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4">
        <p className="text-center text-gray-800">Could not load page content.</p>
        <p className="text-sm text-gray-500">{error}</p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {!data ? (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          aria-live="polite"
          aria-label="Preparing your experience"
        >
          <div
            className="absolute top-0 z-10 h-14 w-full bg-gradient-to-r from-gray-100/90 via-white/80 to-gray-100/90 animate-pulse"
            aria-hidden
          />
          <Loader />
        </motion.div>
      ) : (
        <motion.div
          key="content"
          className="min-h-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <Navbar />
          <main>
            <Hero
              hero={data.hero}
              partnerLogos={data.partnerLogos}
              heroHighlights={data.heroHighlights}
            />
            <HowItWorks />
            <Features intro={data.featuresIntro} features={data.features} />
            <FeatureSections sections={data.featureSections} />
            <Stats stats={data.stats} />
            <Testimonials />
            <CTA cta={data.cta} />
          </main>
          <Footer footer={data.footer} />
          <CookieConsent />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
