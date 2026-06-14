import React, { useState, useEffect } from "react";
import { Plus, Sun, Snowflake, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import ToggleSwitch from "../../components/ToggleSwitch";
import { api } from "../../utils/api";

const roomRates = [
  {
    name: "Deluxe King Suite",
    meta: "Floor 2–5 · 420 sqft",
    weekday: "$240.00",
    weekend: "$295.00",
    status: "active",
  },
  {
    name: "Executive Studio",
    meta: "Penthouse · 680 sqft",
    weekday: "$410.00",
    weekend: "$480.00",
    status: "active",
  },
  {
    name: "Standard Double",
    meta: "Floor 1–3 · 280 sqft",
    weekday: "$145.00",
    weekend: "$185.00",
    status: "draft",
  },
];

export default function PricingSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [taxRate, setTaxRate] = useState("12.5");
  const [tourismLevy, setTourismLevy] = useState("15.00");
  const [earlyBird, setEarlyBird] = useState(true);
  const [longStay, setLongStay] = useState(false);
  const [includeTax, setIncludeTax] = useState(true);

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      try {
        // Fetch occupancy tax from backend hotel settings
        const hotel = await api.get("hotel/");
        setTaxRate(hotel.tax_rate !== undefined ? String(hotel.tax_rate) : "12.5");

        // Load other rules from localStorage
        const savedLevy = localStorage.getItem("gp_pricing_levy");
        if (savedLevy) setTourismLevy(savedLevy);

        const savedEarly = localStorage.getItem("gp_pricing_early_bird");
        if (savedEarly) setEarlyBird(savedEarly === "true");

        const savedLong = localStorage.getItem("gp_pricing_long_stay");
        if (savedLong) setLongStay(savedLong === "true");

        const savedIncTax = localStorage.getItem("gp_pricing_inc_tax");
        if (savedIncTax) setIncludeTax(savedIncTax === "true");
      } catch (err) {
        console.error(err);
        setError("Failed to load pricing configurations.");
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  // Listen for Save event from SettingsLayout
  useEffect(() => {
    const handleSave = async () => {
      setSaving(true);
      setError("");
      setSuccess(false);
      try {
        // Post occupancy tax rate to backend
        await api.patch("hotel/", {
          tax_rate: parseFloat(taxRate) || 0,
        });

        // Save local configs
        localStorage.setItem("gp_pricing_levy", tourismLevy);
        localStorage.setItem("gp_pricing_early_bird", String(earlyBird));
        localStorage.setItem("gp_pricing_long_stay", String(longStay));
        localStorage.setItem("gp_pricing_inc_tax", String(includeTax));

        setSuccess(true);
        setTimeout(() => setSuccess(false), 4000);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to update pricing rules.");
      } finally {
        setSaving(false);
      }
    };

    window.addEventListener("settings-save", handleSave);
    return () => window.removeEventListener("settings-save", handleSave);
  }, [taxRate, tourismLevy, earlyBird, longStay, includeTax]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#0052CC] mb-2" />
        <p className="text-sm font-semibold">Loading base rates &amp; taxes...</p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Pricing &amp; Revenue</h1>
        <p className="mt-1 text-sm text-gray-500 sm:text-base">
          Configure base rates, taxes, discounts, and seasonal yield rules.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 text-emerald-800 text-sm font-semibold rounded-2xl flex items-center gap-2 border border-emerald-100 shadow-sm animate-fade-in animate-pulse">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          Pricing settings saved successfully!
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 text-rose-800 text-sm font-semibold rounded-2xl flex items-center gap-2 border border-rose-100 shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          {error}
        </div>
      )}

      {saving && (
        <div className="p-4 bg-blue-50 text-[#0052CC] text-sm font-semibold rounded-2xl flex items-center gap-2 border border-blue-100 shadow-sm animate-pulse">
          <Loader2 className="w-5 h-5 animate-spin shrink-0" />
          Posting updated tax rate to property profile...
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6 xl:col-span-2">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-bold text-gray-900">Base room rates</h2>
            <button type="button" className="text-sm font-semibold text-[#0052CC] hover:text-[#0047b3]">
              + Add room type
            </button>
          </div>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-gray-100 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="py-3 pr-4">Room type</th>
                  <th className="py-3 pr-4">Weekday</th>
                  <th className="py-3 pr-4">Weekend</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {roomRates.map((r) => (
                  <tr key={r.name} className="align-top">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-gray-900">{r.name}</p>
                      <p className="text-xs text-gray-500">{r.meta}</p>
                    </td>
                    <td className="py-3 pr-4 font-medium tabular-nums text-gray-800">{r.weekday}</td>
                    <td className="py-3 pr-4 font-medium tabular-nums text-gray-800">{r.weekend}</td>
                    <td className="py-3">
                      {r.status === "active" ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-bold text-gray-700">
                          Draft
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 lg:hidden">
            {roomRates.map((r) => (
              <div key={r.name} className="rounded-xl border border-gray-100 bg-[#F8F9FB]/50 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.meta}</p>
                  </div>
                  {r.status === "active" ? (
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      Active
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-700">
                      Draft
                    </span>
                  )}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <dt className="text-xs text-gray-500">Weekday</dt>
                    <dd className="font-semibold tabular-nums">{r.weekday}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">Weekend</dt>
                    <dd className="font-semibold tabular-nums">{r.weekend}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">Tax configuration</h2>
            <div className="mt-4 space-y-4">
              <label className="block text-[11px] font-bold uppercase tracking-wide text-gray-500">
                City occupancy tax
                <div className="relative mt-1.5">
                  <input
                    type="text"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#F8F9FB] py-2.5 pl-3 pr-10 text-sm focus:border-[#0052CC]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]/15"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">
                    %
                  </span>
                </div>
              </label>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-gray-500">
                Tourism levy (flat)
                <div className="relative mt-1.5">
                  <input
                    type="text"
                    value={tourismLevy}
                    onChange={(e) => setTourismLevy(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-[#F8F9FB] py-2.5 pl-3 pr-10 text-sm focus:border-[#0052CC]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]/15"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">
                    $
                  </span>
                </div>
              </label>
              <label className="flex cursor-pointer items-center gap-3 pt-1 text-sm font-medium text-gray-800">
                <input
                  type="checkbox"
                  checked={includeTax}
                  onChange={(e) => setIncludeTax(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#0052CC] focus:ring-[#0052CC]"
                />
                Include taxes in display rates
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">Global discount rules</h2>
            <ul className="mt-4 divide-y divide-gray-100">
              <li className="flex items-center justify-between gap-3 py-3 first:pt-0">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">Early Bird (30d+)</p>
                  <p className="text-xs text-gray-500">−15% applied</p>
                </div>
                <ToggleSwitch checked={earlyBird} onChange={setEarlyBird} />
              </li>
              <li className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">Long Stay (7+ nights)</p>
                  <p className="text-xs text-gray-500">−10% applied</p>
                </div>
                <ToggleSwitch checked={longStay} onChange={setLongStay} />
              </li>
            </ul>
            <button
              type="button"
              className="mt-4 flex w-full items-center justify-center rounded-xl border border-dashed border-gray-300 py-3 text-sm font-semibold text-gray-600 hover:border-[#0052CC]/40 hover:text-[#0052CC]"
            >
              + New discount rule
            </button>
          </section>
        </div>
      </div>

      <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-gray-900">Seasonal yield management</h2>
            <p className="text-sm text-gray-500">Automate rate bumps by season and demand windows.</p>
          </div>
          <div className="inline-flex rounded-full border border-gray-200 bg-[#F8F9FB] p-1 text-xs font-semibold">
            <span className="rounded-full bg-white px-3 py-1.5 text-gray-900 shadow-sm">Grid</span>
            <span className="px-3 py-1.5 text-gray-500">Calendar</span>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4 sm:p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm">
              <Sun className="h-5 w-5" />
            </div>
            <h3 className="mt-3 font-bold text-gray-900">Summer high season</h3>
            <p className="mt-1 text-sm text-gray-600">Jun 15 – Aug 31</p>
            <p className="mt-3 text-sm font-semibold text-amber-800">+25% base rate bump</p>
            <p className="mt-2 text-xs text-gray-500">3 room types affected</p>
          </div>
          <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-4 sm:p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm">
              <Snowflake className="h-5 w-5" />
            </div>
            <h3 className="mt-3 font-bold text-gray-900">Winter clearance</h3>
            <p className="mt-1 text-sm text-gray-600">Jan 05 – Feb 28</p>
            <p className="mt-3 text-sm font-semibold text-sky-800">−15% volume discount</p>
            <p className="mt-2 text-xs text-gray-500">1 room type affected</p>
          </div>
          <button
            type="button"
            className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-[#F8F9FB]/50 p-4 text-sm font-semibold text-gray-500 hover:border-[#0052CC]/35 hover:text-[#0052CC]"
          >
            <Plus className="mb-2 h-8 w-8" />
            Create yield rule
          </button>
        </div>
      </section>
    </div>
  );
}
