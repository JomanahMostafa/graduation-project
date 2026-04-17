"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSignup } from "@/contexts/SignupContext";
import { PLANS } from "@/data/pricing";

export default function Step3Plan() {
  const { fields, updateFields, nextStep, prevStep } = useSignup();
  const [billing, setBilling] = useState(fields.billing || "monthly");

  function selectPlan(planId) {
    updateFields({ planId, billing });
  }

  function handleNext() {
    updateFields({ planId: fields.planId || "pro", billing });
    nextStep();
  }

  return (
    <div className="space-y-6">
      {/* Billing toggle */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setBilling("monthly")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${billing === "monthly" ? "bg-primary text-white shadow-md" : "text-gray-500 hover:text-gray-900"}`}
        >
          Monthly
        </button>
        <button
          onClick={() => setBilling("annual")}
          className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${billing === "annual" ? "bg-primary text-white shadow-md" : "text-gray-500 hover:text-gray-900"}`}
        >
          Annual
          <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${billing === "annual" ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"}`}>
            Save 20%
          </span>
        </button>
      </div>

      {/* Plan cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {PLANS.map((plan) => {
          const price = billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
          const selected = fields.planId === plan.id;
          return (
            <button
              key={plan.id}
              onClick={() => selectPlan(plan.id)}
              className={`relative flex flex-col rounded-2xl p-5 text-left transition-all ${
                selected
                  ? "border-2 border-primary bg-primary/5 shadow-md"
                  : "border-2 border-transparent bg-gray-50 hover:border-gray-200"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold text-white">
                  Most Popular
                </span>
              )}
              <p className="text-sm font-bold text-gray-900 capitalize">{plan.id}</p>
              <div className="mt-1 flex items-end gap-0.5">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={`${plan.id}-${billing}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="text-2xl font-extrabold text-gray-900"
                  >
                    ${price}
                  </motion.span>
                </AnimatePresence>
                <span className="mb-0.5 text-xs text-gray-400">/mo</span>
              </div>
              <ul className="mt-3 space-y-1.5">
                {plan.features.slice(0, 4).map((f) => (
                  <li key={f} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <svg className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <div className="flex gap-3">
        <button
          onClick={prevStep}
          className="flex-1 rounded-xl border border-gray-200 py-3.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50"
        >
          Back
        </button>
        <button
          onClick={handleNext}
          className="flex-[2] rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
