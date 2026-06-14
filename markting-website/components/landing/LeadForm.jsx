"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Key, TrendingUp } from "lucide-react";

const initialState = {
  fullName: "",
  email: "",
  hotelName: "",
  hotelSize: "1-10 rooms",
  country: "",
  message: "",
};

const fields = [
  { name: "fullName", label: "Full Name", placeholder: "Julianne Smith" },
  {
    name: "email",
    label: "Email Address",
    placeholder: "julianne@hotelname.com",
    type: "email",
  },
  { name: "hotelName", label: "Hotel Name", placeholder: "The Grand Meridian" },
  {
    name: "hotelSize",
    label: "Hotel Size",
    type: "select",
    options: ["1-10 rooms", "11-25 rooms", "26-75 rooms", "76+ rooms"],
  },
  { name: "country", label: "Country", placeholder: "Switzerland" },
  {
    name: "message",
    label: "Optional Message",
    type: "textarea",
    placeholder: "How can we help you most?",
  },
];

const helpItems = [
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    detail:
      "Automate room assignments and cleaning rotations with an algorithmic heart.",
    tone: "bg-primary/10 text-primary",
  },
  {
    icon: Key,
    title: "Invisible Check-in",
    detail:
      "Remove the friction of arrival with mobile keys and automated verification.",
    tone: "bg-violet-100 text-violet-700",
  },
  {
    icon: TrendingUp,
    title: "Revenue AI",
    detail:
      "Predict demand and adjust rates in real-time to maximize yield per room.",
    tone: "bg-emerald-100 text-emerald-700",
  },
];

export default function LeadForm() {
  const router = useRouter();
  const [form, setForm] = useState(initialState);
  const [status, setStatus] = useState("idle");
  const [toast, setToast] = useState(null);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Please provide your full name.";
    if (!form.email.trim()) next.email = "Please enter your email.";
    if (!form.hotelName.trim())
      next.hotelName = "Please share your hotel name.";
    if (!form.country.trim()) next.country = "Tell us your country.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const showToast = (type, message) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 4200);
  };

  const submitForm = async (event) => {
    event.preventDefault();

    if (!validate()) {
      showToast("error", "Please complete all required fields.");
      return;
    }

    setStatus("loading");

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        showToast("success", data.message || "Demo request received.");
        setTimeout(() => {
          router.push("/thank-you");
        }, 1500);
      } else {
        setStatus("error");
        showToast("error", data.error || "Failed to submit demo request.");
      }
    } catch {
      setStatus("error");
      showToast("error", "Something went wrong. Please try again.");
    }
  };


  return (
    <section
      id="form"
      className="rounded-[2rem] bg-white p-8 shadow-card sm:p-10"
    >
      <div className="space-y-1 text-slate-900">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-500">
          Schedule your personalized tour
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Tell us a bit about your property, and we&apos;ll show you how You-Inn
          fits your unique workflow.
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-slate-600">
          A quick, tailored demo to help you streamline operations and maximize
          guest satisfaction.
        </p>
      </div>

      <form className="mt-10 grid gap-4" onSubmit={submitForm} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.slice(0, 5).map((field) => (
            <label
              key={field.name}
              className="space-y-2 text-sm text-slate-700"
            >
              <span>{field.label}</span>
              {field.type === "select" ? (
                <select
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/20"
                >
                  {field.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  rows={4}
                  placeholder={field.placeholder}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/20"
                />
              ) : (
                <input
                  type={field.type || "text"}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className={`w-full rounded-3xl border px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/20 ${
                    errors[field.name]
                      ? "border-rose-300 bg-rose-50"
                      : "border-slate-200 bg-slate-50"
                  }`}
                />
              )}
              {errors[field.name] ? (
                <p className="text-xs text-rose-600">{errors[field.name]}</p>
              ) : null}
            </label>
          ))}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            By submitting, you agree to our{" "}
            <span className="font-semibold text-slate-900">Privacy Policy</span>{" "}
            and{" "}
            <span className="font-semibold text-slate-900">
              Terms of Service
            </span>
            .
          </p>
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-full bg-[#0052CC] px-8 py-4 text-base font-semibold text-white shadow-xl shadow-[#0052CC]/20 transition hover:bg-[#0047B3] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {status === "loading" ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Sending...
              </span>
            ) : (
              "Get a Demo"
            )}
          </button>
        </div>
      </form>

      <AnimatePresence>
        {toast ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 right-6 z-50 w-[min(92vw,360px)] rounded-3xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10"
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-2xl ${toast.type === "success" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}
              >
                {toast.type === "success" ? "✓" : "!"}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-950">
                  {toast.type === "success" ? "Success" : "Submission error"}
                </p>
                <p className="mt-1 text-sm text-slate-600">{toast.message}</p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
