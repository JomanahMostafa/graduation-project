"use client";

import Navbar from "./Navbar";
import Hero from "./Hero";
import TrustSection from "./TrustSection";
import LeadForm from "./LeadForm";
import FeaturesGrid from "./FeaturesGrid";
import Footer from "./Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <Navbar />
      <main className="space-y-16 pb-20">
        <Hero />
        <section id="solutions">
          <TrustSection />
        </section>
        <section
          id="product"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="grid gap-10 xl:grid-cols-[1.15fr_0.85fr] xl:items-start">
            <LeadForm />
            <FeaturesGrid />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
