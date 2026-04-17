"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSignup } from "@/contexts/SignupContext";
import StepIndicator from "./StepIndicator";
import Step1Hotel from "./Step1Hotel";
import Step2Owner from "./Step2Owner";
import Step3Plan from "./Step3Plan";
import Step4Payment from "./Step4Payment";
import Step5Confirm from "./Step5Confirm";

const stepTitles = {
  1: { title: "Hotel Details", subtitle: "Tell us about your property." },
  2: { title: "Owner Information", subtitle: "Who will manage this account?" },
  3: { title: "Choose Your Plan", subtitle: "All plans include a 14-day free trial." },
  4: { title: "Payment", subtitle: "You won't be charged until your trial ends." },
  5: { title: "Setting Up", subtitle: "Just a moment while we prepare your workspace." },
};

const STEPS = [null, Step1Hotel, Step2Owner, Step3Plan, Step4Payment, Step5Confirm];

const variants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
};

export default function SignupWizard() {
  const { step } = useSignup();
  const StepCmp = STEPS[step];
  const info = stepTitles[step];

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
