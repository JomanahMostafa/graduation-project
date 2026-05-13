import React from "react";
import { Info, MapPin, Globe, Mail } from "lucide-react";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-gray-200 bg-[#F8F9FB] px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#0052CC]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]/15";

export default function GeneralSettingsPage() {
  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">General Settings</h1>
        <p className="mt-1 text-sm text-gray-500 sm:text-base">
          Update your property profile and regional preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#0052CC]">
                <Info className="h-4 w-4" />
              </span>
              <h2 className="text-lg font-bold text-gray-900">Property information</h2>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-600">
                Property name
                <input type="text" defaultValue="Grand Plaza Hotel" className={inputClass} />
              </label>
              <label className="block text-sm font-medium text-gray-600">
                Description
                <textarea rows={4} defaultValue="Luxury waterfront property with personalized digital concierge." className={inputClass} />
              </label>
              <label className="block text-sm font-medium text-gray-600">
                Official website
                <span className="relative mt-1.5 block">
                  <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input type="url" defaultValue="https://grandplaza.example.com" className={`${inputClass} pl-10`} />
                </span>
              </label>
              <label className="block text-sm font-medium text-gray-600">
                Contact email
                <span className="relative mt-1.5 block">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input type="email" defaultValue="concierge@grandplaza.com" className={`${inputClass} pl-10`} />
                </span>
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <MapPin className="h-4 w-4" />
              </span>
              <h2 className="text-lg font-bold text-gray-900">Address &amp; location</h2>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-600">
                Street address
                <input type="text" defaultValue="1200 Harbor Boulevard" className={inputClass} />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block text-sm font-medium text-gray-600">
                  City
                  <input type="text" defaultValue="Dubai" className={inputClass} />
                </label>
                <label className="block text-sm font-medium text-gray-600">
                  Postal code
                  <input type="text" defaultValue="00000" className={inputClass} />
                </label>
                <label className="block text-sm font-medium text-gray-600">
                  Country
                  <select defaultValue="AE" className={inputClass}>
                    <option value="AE">United Arab Emirates</option>
                    <option value="SA">Saudi Arabia</option>
                    <option value="US">United States</option>
                  </select>
                </label>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">Property logo</h2>
            <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-teal-800 text-lg font-bold text-white shadow-inner">
                GP
              </div>
              <p className="text-center text-xs text-gray-500 sm:text-left sm:text-sm">
                PNG or SVG, min. 512×512px. Shown on guest-facing surfaces and invoices.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">Regional settings</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-600">
                Currency
                <select defaultValue="USD" className={inputClass}>
                  <option value="USD">USD — US Dollar</option>
                  <option value="AED">AED — UAE Dirham</option>
                  <option value="SAR">SAR — Saudi Riyal</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-600">
                Timezone
                <select defaultValue="Asia/Dubai" className={inputClass}>
                  <option value="Asia/Dubai">Asia/Dubai (GMT+4)</option>
                  <option value="Europe/London">Europe/London</option>
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-red-100 bg-red-50/50 p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-red-700">Account status</h2>
            <p className="mt-2 text-sm text-red-800/90">
              Deactivating removes your listing from distribution. This action can be reversed by support.
            </p>
            <button type="button" className="mt-3 text-sm font-bold text-red-700 underline hover:text-red-800">
              Deactivate property listing
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
