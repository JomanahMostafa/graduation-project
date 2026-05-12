import React from "react";
import { CalendarDays, Users, Check } from "lucide-react";

export default function NewReservationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          New Reservation
        </h1>
        <p className="text-gray-500 text-sm mt-2 max-w-2xl leading-relaxed">
          Configure guest details and room allocation for a premium stay
          experience.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_0.95fr]">
        <div className="space-y-6">
          <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 text-[#0052CC] font-semibold mb-6">
              <Users className="w-5 h-5" />
              <span className="text-sm uppercase tracking-[0.28em]">
                Guest Information
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Full Name
                </span>
                <input
                  type="text"
                  placeholder="e.g. Julianne Moore"
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Email Address
                </span>
                <input
                  type="email"
                  placeholder="j.moore@example.com"
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
              <label className="space-y-2 text-sm text-gray-700 sm:col-span-2">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Phone Number
                </span>
                <input
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
            </div>
          </section>

          <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 text-[#0052CC] font-semibold mb-6">
              <CalendarDays className="w-5 h-5" />
              <span className="text-sm uppercase tracking-[0.28em]">
                Stay Duration
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Check-in
                </span>
                <input
                  type="date"
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Check-out
                </span>
                <input
                  type="date"
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10"
                />
              </label>
              <label className="space-y-2 text-sm text-gray-700">
                <span className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-500">
                  Guests
                </span>
                <select className="w-full rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/10">
                  <option>2 Adults</option>
                  <option>1 Adult</option>
                  <option>3 Adults</option>
                  <option>2 Adults, 1 Child</option>
                </select>
              </label>
            </div>
          </section>

          <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 text-[#0052CC] font-semibold mb-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#0052CC]">
                <CalendarDays className="w-4 h-4" />
              </span>
              <span className="text-sm uppercase tracking-[0.28em]">
                Room Selection
              </span>
            </div>

            <div className="grid gap-4">
              <button
                type="button"
                className="group overflow-hidden rounded-3xl border border-gray-200 bg-white p-0 text-left shadow-sm transition duration-200 hover:border-[#0052CC] hover:shadow-lg"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-5">
                  <div className="flex items-center gap-4">
                    <div className="h-24 w-28 overflow-hidden rounded-3xl bg-slate-200">
                      <img
                        src="/images/Executive Suite.png"
                        alt="Executive King Suite"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#0052CC]">
                        VIP CHOICE
                      </p>
                      <h3 className="text-xl font-bold text-gray-900 mt-2">
                        Executive King Suite
                      </h3>
                      <p className="text-sm text-gray-500 mt-2">
                        City view, Mini-bar, 45m²
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      $340.00
                    </p>
                    <p className="text-xs text-gray-400">per night</p>
                  </div>
                </div>
                <div className="border-t border-gray-200 bg-slate-50 px-5 py-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />{" "}
                    3 AVAILABLE
                  </span>
                </div>
              </button>

              <button
                type="button"
                className="group overflow-hidden rounded-3xl border border-gray-200 bg-white p-0 text-left shadow-sm transition duration-200 hover:border-[#0052CC] hover:shadow-lg"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-5">
                  <div className="flex items-center gap-4">
                    <div className="h-24 w-28 overflow-hidden rounded-3xl bg-slate-200">
                      <img
                        src="/images/Deluxe Room.png"
                        alt="Deluxe Double Room"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        Deluxe Double Room
                      </h3>
                      <p className="text-sm text-gray-500 mt-2">
                        Courtyard view, High-speed Wi-Fi
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      $210.00
                    </p>
                    <p className="text-xs text-gray-400">per night</p>
                  </div>
                </div>
              </button>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
            <p className="text-xs uppercase tracking-[0.28em] text-gray-500 font-semibold">
              Summary
            </p>
            <div className="mt-5 space-y-4">
              <div className="rounded-3xl bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Executive King Suite
                    </p>
                    <p className="text-xs text-gray-500 mt-1">(x3 nights)</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    $1,020.00
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Service Fee</span>
                <span>$45.00</span>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Occupancy Tax (12%)</span>
                <span>$122.40</span>
              </div>
              <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">
                  TOTAL
                </span>
                <span className="text-3xl font-bold text-[#0052CC]">
                  $1,187.40
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                className="w-full rounded-2xl bg-[#0052CC] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0047b3] transition-colors"
              >
                Create Booking
              </button>
              <button
                type="button"
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
              >
                Save as Draft
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-5 text-sm text-emerald-900">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
                <Check className="w-4 h-4" />
              </span>
              <div>
                <p className="font-semibold">Smart Pricing Active</p>
                <p className="mt-1 text-sm text-emerald-800/90">
                  This rate includes a 10% loyalty discount for returning
                  guests.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
