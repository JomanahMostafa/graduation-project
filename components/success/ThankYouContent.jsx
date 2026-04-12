"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { motion, useReducedMotion } from "framer-motion";
import Navbar from "@/components/home/Navbar";
import AnimatedSuccessIcon from "./AnimatedSuccessIcon";
import SuccessCard from "./SuccessCard";
import SuccessButtons from "./SuccessButtons";
import ThankYouTrustRow from "./ThankYouTrustRow";
import ThankYouFooter from "./ThankYouFooter";

const FALLBACK_HOME = {
  navbar: {
    links: [
      { label: "Platform", href: "#platform" },
      { label: "Solutions", href: "#solutions" },
      { label: "Customers", href: "#customers" },
      { label: "Pricing", href: "#pricing" },
    ],
    demoLabel: "Get a Demo",
    loginLabel: "Login",
  },
  hero: { trustedBy: "Trusted by global leaders in hospitality" },
  partnerLogos: [
    { name: "Azure", abbr: "AZ" },
    { name: "Cloudflare", abbr: "CF" },
    { name: "Vercel", abbr: "Vc" },
    { name: "Stripe", abbr: "S" },
    { name: "Linear", abbr: "L" },
  ],
};

const pageVariants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      when: "beforeChildren",
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

const blockVariants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const cardsContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.05 },
  },
};

function MailIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
      />
    </svg>
  );
}

function CompassIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <circle cx="12" cy="12" r="9" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"
      />
    </svg>
  );
}

function fireConfettiBurst(reduce) {
  if (reduce) return;
  const colors = ["#0052CC", "#7C3AED", "#00875A", "#38BDF8", "#A78BFA"];
  const count = 110;
  const defaults = { origin: { y: 0.72 }, colors, ticks: 220, gravity: 1.05, scalar: 0.9 };

  confetti({ ...defaults, particleCount: Math.floor(count * 0.45), spread: 52, startVelocity: 32 });
  setTimeout(() => {
    confetti({ ...defaults, particleCount: Math.floor(count * 0.35), spread: 68, startVelocity: 26 });
  }, 160);
  setTimeout(() => {
    confetti({
      ...defaults,
      particleCount: Math.floor(count * 0.25),
      spread: 88,
      startVelocity: 18,
      decay: 0.92,
    });
  }, 320);
}

export default function ThankYouContent() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const redirected = useRef(false);
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [homeData, setHomeData] = useState(FALLBACK_HOME);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/home", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && json?.navbar) {
          setHomeData((prev) => ({
            navbar: json.navbar ?? prev.navbar,
            hero: json.hero ?? prev.hero,
            partnerLogos: json.partnerLogos ?? prev.partnerLogos,
          }));
        }
      } catch {
        /* keep fallback */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    fireConfettiBurst(reduce);
  }, [reduce]);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      if (redirected.current) return;
      redirected.current = true;
      router.push("/");
    }, 5000);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div className="relative flex min-h-screen flex-col bg-white font-sans text-gray-600">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(0,82,204,0.12),transparent_55%),radial-gradient(ellipse_60%_50%_at_100%_50%,rgba(124,58,237,0.08),transparent_50%),radial-gradient(ellipse_50%_40%_at_0%_80%,rgba(0,135,90,0.06),transparent_45%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-32 mx-auto h-72 max-w-3xl rounded-full bg-gradient-to-br from-blue-100/40 via-purple-100/30 to-transparent blur-3xl"
      />

      <Navbar navbar={homeData.navbar} homeHashPrefix showProductSuffix />

      <main className="relative z-10 flex flex-1 flex-col">
        <motion.div
          variants={pageVariants}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 sm:py-16 lg:py-20"
        >
          <motion.div variants={blockVariants} className="relative mb-10">
            <motion.div
              aria-hidden
              className="absolute -left-10 bottom-0 hidden rounded-xl border border-gray-100 bg-white p-2.5 shadow-soft sm:block"
              initial={{ opacity: 0, x: -12, rotate: -6 }}
              animate={{ opacity: 1, x: 0, rotate: -6 }}
              transition={{ delay: 0.65, type: "spring", stiffness: 200, damping: 20 }}
            >
              <span className="text-xl">📅</span>
            </motion.div>
            <motion.div
              aria-hidden
              className="absolute -right-8 -top-6 hidden rounded-xl border border-gray-100 bg-white p-2.5 shadow-soft sm:block"
              initial={{ opacity: 0, x: 12, rotate: 8 }}
              animate={{ opacity: 1, x: 0, rotate: 8 }}
              transition={{ delay: 0.75, type: "spring", stiffness: 200, damping: 20 }}
            >
              <span className="text-xl">🛏️</span>
            </motion.div>
            <AnimatedSuccessIcon />
          </motion.div>

          <motion.div variants={blockVariants} className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">Thank You!</h1>
            <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-[#6B778C] sm:text-lg">
              Your request has been submitted. Our team will reach out to you within 24 hours to schedule
              your demo.
            </p>
          </motion.div>

          <motion.div
            variants={blockVariants}
            className="mt-3 flex items-center gap-2 text-xs text-gray-500"
            role="status"
            aria-live="polite"
          >
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
            <span>
              Redirecting to homepage in{" "}
              <motion.span
                key={secondsLeft}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="tabular-nums font-semibold text-gray-700"
              >
                {secondsLeft}
              </motion.span>
              s
            </span>
          </motion.div>

          <motion.div
            variants={cardsContainer}
            initial="hidden"
            animate="show"
            className="mt-12 grid w-full max-w-2xl gap-4 sm:grid-cols-2"
          >
            <SuccessCard
              title="Check your email"
              description="We've sent a confirmation message with initial resources."
              accentClass="bg-blue-50 text-[#0052CC]"
              icon={<MailIcon />}
            />
            <SuccessCard
              title="Explore platform"
              description="Browse our latest features and hospitality case studies."
              accentClass="bg-purple-50 text-[#7C3AED]"
              icon={<CompassIcon />}
            />
          </motion.div>

          <motion.div variants={blockVariants} className="mt-10 w-full max-w-2xl">
            <SuccessButtons primaryHref="/" secondaryHref="/#platform" />
          </motion.div>

          <motion.div variants={blockVariants} className="w-full">
            <ThankYouTrustRow
              label={homeData.hero?.trustedBy ?? "Trusted by global leaders in hospitality"}
              partnerLogos={homeData.partnerLogos}
            />
          </motion.div>
        </motion.div>
      </main>

      <ThankYouFooter />
    </div>
  );
}
