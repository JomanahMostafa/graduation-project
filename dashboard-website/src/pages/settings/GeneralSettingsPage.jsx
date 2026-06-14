import React, { useEffect, useState } from "react";
import { Info, MapPin, Globe, Mail, Phone, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { api } from "../../utils/api";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-gray-200 bg-[#F8F9FB] px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#0052CC]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]/15 transition-all shadow-sm";

export default function GeneralSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Profile Form States
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("AE");
  const [currency, setCurrency] = useState("USD");

  const fetchHotelProfile = async () => {
    setLoading(true);
    try {
      const data = await api.get("hotel/");
      setName(data.name || "");
      setDescription(data.description || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
      setAddress(data.address || "");
      setCity(data.city || "");
      setCountry(data.country || "AE");
      setCurrency(data.currency || "USD");
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load hotel settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotelProfile();
  }, []);

  useEffect(() => {
    const handleSaveSettings = async () => {
      setSaving(true);
      setError("");
      setSuccess(false);

      const payload = {
        name,
        description,
        email,
        phone,
        address,
        city,
        country,
        currency,
      };

      try {
        await api.put("hotel/", payload);
        setSuccess(true);
        // Clear success message after 4 seconds
        setTimeout(() => setSuccess(false), 4000);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to save settings.");
      } finally {
        setSaving(false);
      }
    };

    window.addEventListener("settings-save", handleSaveSettings);
    return () => window.removeEventListener("settings-save", handleSaveSettings);
  }, [name, description, email, phone, address, city, country, currency]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#0052CC] mb-2" />
        <p className="text-sm font-semibold">Loading hotel profile...</p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">General Settings</h1>
        <p className="mt-1 text-sm text-gray-500 sm:text-base">
          Update your property profile and regional preferences.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 text-emerald-800 text-sm font-semibold rounded-2xl flex items-center gap-2 border border-emerald-100 shadow-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          General settings saved successfully!
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 text-rose-800 text-sm font-semibold rounded-2xl flex items-center gap-2 border border-rose-100 shadow-sm animate-fade-in">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          {error}
        </div>
      )}

      {saving && (
        <div className="p-4 bg-blue-50 text-[#0052CC] text-sm font-semibold rounded-2xl flex items-center gap-2 border border-blue-100 shadow-sm animate-pulse">
          <Loader2 className="w-5 h-5 animate-spin shrink-0" />
          Saving settings updates to the database...
        </div>
      )}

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
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="block text-sm font-medium text-gray-600">
                Description
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="block text-sm font-medium text-gray-600">
                Contact email
                <span className="relative mt-1.5 block">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${inputClass} pl-10`}
                  />
                </span>
              </label>
              <label className="block text-sm font-medium text-gray-600">
                Contact phone
                <span className="relative mt-1.5 block">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`${inputClass} pl-10`}
                  />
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
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={inputClass}
                />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-gray-600">
                  City
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm font-medium text-gray-600">
                  Country
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">Property Logo</h2>
            <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-teal-800 text-lg font-bold text-white shadow-inner">
                {name ? name.substring(0, 2).toUpperCase() : "GP"}
              </div>
              <div className="text-center sm:text-left">
                <p className="text-sm text-gray-500 leading-normal">
                  PNG or SVG, min. 512×512px. Shown on guest-facing surfaces, receipts, and posted invoices.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">Regional settings</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-600">
                Currency
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className={inputClass}
                >
                  <option value="USD">USD — US Dollar</option>
                  <option value="AED">AED — UAE Dirham</option>
                  <option value="SAR">SAR — Saudi Riyal</option>
                  <option value="EGP">EGP — Egyptian Pound</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-600">
                Timezone
                <select defaultValue="Asia/Dubai" className={inputClass}>
                  <option value="Asia/Dubai">Asia/Dubai (GMT+4)</option>
                  <option value="Europe/London">Europe/London (GMT+1)</option>
                  <option value="America/New_York">America/New_York (EST)</option>
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-red-100 bg-red-50/50 p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-red-700">Account status</h2>
            <p className="mt-2 text-sm text-red-800/90 leading-relaxed">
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
