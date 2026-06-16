"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useSignup } from "@/contexts/SignupContext";
import StepIndicator from "./StepIndicator";
import Step1Hotel from "./Step1Hotel";
import Step2Owner from "./Step2Owner";
import Step3Plan from "./Step3Plan";
import Step4Payment from "./Step4Payment";
import Step5Confirm from "./Step5Confirm";

const STEPS = [null, Step1Hotel, Step2Owner, Step3Plan, Step4Payment, Step5Confirm];

const variants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
};

export default function SignupWizard() {
  const t = useTranslations("signup");
  const { step, updateFields } = useSignup();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const plan = params.get("plan");
      const billing = params.get("billing");
      const updates = {};

      if (plan) {
        const planLower = plan.toLowerCase();
        if (planLower === "starter" || planLower === "basic") {
          updates.planId = "basic";
        } else if (planLower === "professional" || planLower === "pro") {
          updates.planId = "pro";
        } else if (planLower === "enterprise") {
          updates.planId = "enterprise";
        }
      }

      if (billing) {
        const billingLower = billing.toLowerCase();
        if (billingLower === "monthly" || billingLower === "annual") {
          updates.billing = billingLower;
        }
      }

      if (Object.keys(updates).length > 0) {
        updateFields(updates);
      }
    }
  }, [updateFields]);

  const StepCmp = STEPS[step];
  const info = {
    title: t(`step${step}Title`),
    subtitle: t(`step${step}Subtitle`),
  };

  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border border-gray-100 bg-white p-8 shadow-card">
      <StepIndicator current={step} />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{info.title}</h1>
        <p className="mt-1 text-sm text-gray-500">{info.subtitle}</p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {StepCmp && <StepCmp />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
