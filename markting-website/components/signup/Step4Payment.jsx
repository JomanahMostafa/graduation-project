"use client";

import { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useTranslations } from "next-intl";
import { useSignup } from "@/contexts/SignupContext";

export default function Step4Payment() {
  const t = useTranslations("signup");
  const stripe = useStripe();
  const elements = useElements();
  const { updateFields, nextStep, prevStep } = useSignup();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  async function handleNext() {
    if (!stripe || !elements) {
      setError(t("stripeNotReady"));
      return;
    }

    setError(null);
    setProcessing(true);

    const card = elements.getElement(CardElement);
    if (!card) {
      setProcessing(false);
      setError(t("enterCardDetails"));
      return;
    }

    const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
      type: "card",
      card,
    });

    setProcessing(false);

    if (stripeError || !paymentMethod?.id) {
      setError(stripeError?.message || t("paymentFailed"));
      return;
    }

    updateFields({ paymentMethodId: paymentMethod.id });
    nextStep();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1.5 text-sm font-medium text-gray-700">{t("cardDetails")}</p>
        {stripe ? (
          <div className="rounded-xl border border-gray-200 px-4 py-3.5">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: "14px",
                    color: "#111827",
                    fontFamily: "inherit",
                    "::placeholder": { color: "#9CA3AF" },
                  },
                  invalid: { color: "#EF4444" },
                },
              }}
            />
          </div>
        ) : (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            <p className="font-semibold mb-1">Payment system not ready</p>
            <p className="text-xs">Please refresh the page and try again. If the problem persists, contact support.</p>
          </div>
        )}
        {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3">
        <svg className="h-4 w-4 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m9 12 2 2 4-4" />
        </svg>
        <p className="text-xs text-emerald-700">{t("paymentSecure")}</p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={prevStep}
          disabled={processing}
          className="flex-1 rounded-xl border border-gray-200 py-3.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          {t("back")}
        </button>
        <button
          onClick={handleNext}
          disabled={!stripe || processing}
          className="flex-[2] rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
          title={!stripe ? "Payment system is loading..." : ""}
        >
          {processing ? "Verifying..." : !stripe ? "Loading..." : "Continue"}
        </button>
      </div>
    </div>
  );
}
