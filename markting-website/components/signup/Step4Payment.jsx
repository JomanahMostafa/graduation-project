"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSignup } from "@/contexts/SignupContext";
import { CreditCard, ShieldCheck } from "lucide-react";

export default function Step4Payment() {
  const t = useTranslations("signup");
  const { updateFields, nextStep, prevStep } = useSignup();
  
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  function handleNext(e) {
    e.preventDefault();
    if (!cardName.trim() || !cardNumber.trim() || !expiry.trim() || !cvv.trim()) {
      setError("Please fill out all payment details.");
      return;
    }

    setError(null);
    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      updateFields({ paymentMethodId: "pm_mock_" + Math.random().toString(36).substring(2, 11) });
      nextStep();
    }, 1000);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleNext} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Cardholder Name</label>
          <input
            type="text"
            required
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            placeholder="e.g. John Doe"
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Card Number</label>
          <div className="relative">
            <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              required
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="0000 0000 0000 0000"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-mono"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Expiry Date</label>
            <input
              type="text"
              required
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              placeholder="MM/YY"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-mono"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">CVV</label>
            <input
              type="password"
              required
              value={cvv}
              onChange={(e) => setCvv(e.target.value)}
              placeholder="123"
              maxLength={4}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-mono"
            />
          </div>
        </div>

        {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}

        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <p className="text-xs text-emerald-700">{t("paymentSecure")}</p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={prevStep}
            disabled={processing}
            className="flex-1 rounded-xl border border-gray-200 py-3.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            {t("back")}
          </button>
          <button
            type="submit"
            disabled={processing}
            className="flex-[2] rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
                Verifying...
              </span>
            ) : (
              "Continue"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
