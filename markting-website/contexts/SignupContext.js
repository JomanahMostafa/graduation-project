"use client";

import { createContext, useContext, useState, useCallback } from "react";

const initialState = {
  // Step 1 — Hotel details
  hotelName: "",
  city: "",
  country: "Egypt",
  rooms: "",

  // Step 2 — Owner info
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",

  // Step 3 — Plan selection
  planId: "pro",
  billing: "monthly",

  // Step 4 — Payment (managed by Stripe Elements, just store the paymentMethod id)
  paymentMethodId: null,
};

const SignupContext = createContext(null);

export function SignupProvider({ children }) {
  const [step, setStep] = useState(1);
  const [fields, setFields] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = useCallback((name, value) => {
    setFields((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const updateFields = useCallback((updates) => {
    setFields((prev) => ({ ...prev, ...updates }));
  }, []);

  const nextStep = useCallback(() => setStep((s) => Math.min(s + 1, 5)), []);
  const prevStep = useCallback(() => setStep((s) => Math.max(s - 1, 1)), []);

  return (
    <SignupContext.Provider
      value={{
        step,
        fields,
        errors,
        isSubmitting,
        setErrors,
        setIsSubmitting,
        updateField,
        updateFields,
        nextStep,
        prevStep,
        setStep,
      }}
    >
      {children}
    </SignupContext.Provider>
  );
}

export function useSignup() {
  const ctx = useContext(SignupContext);
  if (!ctx) throw new Error("useSignup must be used inside <SignupProvider>");
  return ctx;
}
