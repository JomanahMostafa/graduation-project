"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useSignup } from "@/contexts/SignupContext";
import { registerHotel } from "@/lib/api";
import { PLANS } from "@/data/pricing";

export default function Step5Confirm() {
  const t = useTranslations("signup");
  const { fields, isSubmitting, setIsSubmitting } = useSignup();
  const submitted = useRef(false);

  const plan = PLANS.find((p) => p.id === fields.planId) || PLANS[1];

  useEffect(() => {
    if (submitted.current) return;
    submitted.current = true;
    handleSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit() {
    setIsSubmitting(true);
    try {
      const stripePrice =
        fields.billing === "annual"
          ? plan.stripeAnnualPriceId
          : plan.stripeMonthlyPriceId;

      const result = await registerHotel({
        hotel_name: fields.hotelName,
        hotel_email: fields.email,
        hotel_phone: fields.phone,
        hotel_city: fields.city,
        hotel_country: fields.country,
        plan_name: fields.planId, // maps to 'basic', 'pro', or 'enterprise'
        owner_first_name: fields.firstName,
        owner_last_name: fields.lastName,
        owner_email: fields.email,
        owner_password: fields.password,
        // Pass stripe price/payment info as additional metadata
        billing: fields.billing,
        stripe_price_id: stripePrice,
        payment_method_id: fields.paymentMethodId,
      });

      const baseUrl =
        process.env.NEXT_PUBLIC_OWNER_DASHBOARD_URL ||
        "http://localhost:5173";
      const dashboardUrl = `${baseUrl.replace(/\/$/, "")}/login?email=${encodeURIComponent(fields.email)}`;

      window.location.href = dashboardUrl;
    } catch (err) {
      console.error("Registration failed", err);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 py-8 text-center">
      {isSubmitting ? (
        <>
          <motion.div
            className="h-16 w-16 rounded-full border-4 border-primary border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
          />
          <div>
            <p className="text-base font-semibold text-gray-900">{t("submitting")}</p>
            <p className="mt-1 text-sm text-gray-500">{t("confirmMessage")}</p>
          </div>
        </>
      ) : (
        <>
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <svg className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-base font-semibold text-gray-900">{t("confirmTitle")}</p>
            <p className="mt-1 text-sm text-gray-500">{t("confirmMessage")}</p>
          </div>
        </>
      )}
    </div>
  );
}
