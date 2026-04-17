"use client";

import { useTranslations } from "next-intl";

export default function StepIndicator({ current }) {
  const t = useTranslations("signup");
  const steps = [
    t("step1Label"),
    t("step2Label"),
    t("step3Label"),
    t("step4Label"),
    t("step5Label"),
  ];

  return (
    <nav aria-label="Signup progress" className="mb-8">
      <ol className="flex items-center gap-0">
        {steps.map((label, i) => {
          const num = i + 1;
          const status =
            num < current ? "done" : num === current ? "active" : "upcoming";
          return (
            <li key={label} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                    status === "done"
                      ? "bg-primary text-white"
                      : status === "active"
                      ? "border-2 border-primary bg-white text-primary"
                      : "border-2 border-gray-200 bg-white text-gray-400"
                  }`}
                >
                  {status === "done" ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    num
                  )}
                </div>
                <span
                  className={`hidden text-[10px] font-medium sm:block ${
                    status === "active" ? "text-primary" : "text-gray-400"
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`mx-1 h-px flex-1 transition-all ${
                    num < current ? "bg-primary" : "bg-gray-200"
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
