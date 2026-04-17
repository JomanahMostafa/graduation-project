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

export default function Step1Hotel() {
  const { fields, errors, updateField, nextStep, setErrors } = useSignup();

  async function handleNext() {
    const errs = await validateStep(1, fields);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    nextStep();
  }

  return (
    <div className="space-y-5">
      <Field label="Hotel Name" error={errors.hotelName}>
        <input
          type="text"
          value={fields.hotelName}
          onChange={(e) => updateField("hotelName", e.target.value)}
          placeholder="e.g. The Grand Cairo Hotel"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="City" error={errors.city}>
          <input
            type="text"
            value={fields.city}
            onChange={(e) => updateField("city", e.target.value)}
            placeholder="e.g. Cairo"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </Field>

        <Field label="Country" error={errors.country}>
          <input
            type="text"
            value={fields.country}
            onChange={(e) => updateField("country", e.target.value)}
            placeholder="Egypt"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </Field>
      </div>

      <Field label="Number of Rooms" error={errors.rooms}>
        <input
          type="number"
          min={1}
          max={9999}
          value={fields.rooms}
          onChange={(e) => updateField("rooms", e.target.value)}
          placeholder="e.g. 40"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </Field>

      <button
        onClick={handleNext}
        className="mt-2 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-shadow hover:shadow-lg hover:shadow-primary/30"
      >
        Continue
      </button>
    </div>
  );
}
