"use client";

import { useSignup } from "@/contexts/SignupContext";
import { validateStep } from "@/lib/signupValidation";

function Field({ label, error, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

export default function Step2Owner() {
  const { fields, errors, updateField, nextStep, prevStep, setErrors } = useSignup();

  async function handleNext() {
    const errs = await validateStep(2, fields);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    nextStep();
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First Name" error={errors.firstName}>
          <input
            type="text"
            value={fields.firstName}
            onChange={(e) => updateField("firstName", e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </Field>
        <Field label="Last Name" error={errors.lastName}>
          <input
            type="text"
            value={fields.lastName}
            onChange={(e) => updateField("lastName", e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </Field>
      </div>

      <Field label="Email Address" error={errors.email}>
        <input
          type="email"
          autoComplete="email"
          value={fields.email}
          onChange={(e) => updateField("email", e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </Field>

      <Field label="Phone Number" error={errors.phone}>
        <input
          type="tel"
          autoComplete="tel"
          value={fields.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          placeholder="+20 10 1234 5678"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </Field>

      <Field label="Password" error={errors.password}>
        <input
          type="password"
          autoComplete="new-password"
          value={fields.password}
          onChange={(e) => updateField("password", e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </Field>

      <Field label="Confirm Password" error={errors.confirmPassword}>
        <input
          type="password"
          autoComplete="new-password"
          value={fields.confirmPassword}
          onChange={(e) => updateField("confirmPassword", e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </Field>

      <div className="flex gap-3">
        <button
          onClick={prevStep}
          className="flex-1 rounded-xl border border-gray-200 py-3.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50"
        >
          Back
        </button>
        <button
          onClick={handleNext}
          className="flex-[2] rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg hover:shadow-primary/30"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
