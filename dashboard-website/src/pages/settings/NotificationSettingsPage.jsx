import React, { useState, useEffect } from "react";
import { Calendar, Package, Settings2, Zap, CheckCircle2 } from "lucide-react";
import ToggleSwitch from "../../components/ToggleSwitch";

const reservationRows = [
  { id: "nb", title: "New booking", desc: "Instant alert when a reservation is confirmed." },
  { id: "cx", title: "Cancellation", desc: "Notify revenue and front desk immediately." },
];

const opsRows = [
  { id: "li", title: "Low inventory", desc: "When sellable rooms drop below threshold." },
  { id: "gm", title: "Guest messages", desc: "Unread concierge or in-app chat." },
];

const initialMap = {
  nb: { email: true, sms: true, push: false },
  cx: { email: true, sms: false, push: true },
  li: { email: false, sms: false, push: true },
  gm: { email: true, sms: true, push: true },
};

export default function NotificationSettingsPage() {
  const [success, setSuccess] = useState(false);
  const [map, setMap] = useState(() => {
    const saved = localStorage.getItem("gp_notifications_map");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (err) {}
    }
    return initialMap;
  });

  const setChannel = (row, channel, v) => {
    setMap((prev) => ({
      ...prev,
      [row]: { ...prev[row], [channel]: v },
    }));
  };

  // Listen for Save event from SettingsLayout
  useEffect(() => {
    const handleSave = () => {
      localStorage.setItem("gp_notifications_map", JSON.stringify(map));
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    };

    window.addEventListener("settings-save", handleSave);
    return () => window.removeEventListener("settings-save", handleSave);
  }, [map]);

  const activeChannelsString = () => {
    const channels = new Set();
    Object.values(map).forEach((chMap) => {
      if (chMap.email) channels.add("Email");
      if (chMap.sms) channels.add("SMS");
      if (chMap.push) channels.add("Push");
    });
    return channels.size > 0 ? Array.from(channels).join(", ") : "None";
  };

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Notification Center</h1>
        <p className="mt-1 text-sm text-gray-500 sm:text-base">
          Configure how and when you receive updates about your property operations.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 text-emerald-800 text-sm font-semibold rounded-2xl flex items-center gap-2 border border-emerald-100 shadow-sm animate-fade-in animate-pulse">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          Notification settings saved successfully!
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <aside className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6 lg:col-span-1">
          <h2 className="text-lg font-bold text-gray-900">Quick overview</h2>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-[#F8F9FB]/60 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Active channels</p>
                <p className="mt-1 text-sm font-semibold text-gray-900">{activeChannelsString()}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0052CC]">
                <Settings2 className="h-5 w-5" />
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-[#F8F9FB]/60 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Unread alerts</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">12</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Zap className="h-5 w-5" />
              </span>
            </div>
          </div>
          <p className="mt-4 text-center text-xs italic text-gray-500 sm:text-left">
            Notifications are delivered in real-time based on your server settings.
          </p>
        </aside>

        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#0052CC]">
                <Calendar className="h-4 w-4" />
              </span>
              <h2 className="text-lg font-bold text-gray-900">Reservation triggers</h2>
            </div>

            <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-[#F8F9FB] text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Notification type</th>
                    <th className="px-4 py-3 text-center">Email</th>
                    <th className="px-4 py-3 text-center">SMS</th>
                    <th className="px-4 py-3 text-center">Push</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {reservationRows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-gray-900">{row.title}</p>
                        <p className="text-xs text-gray-500">{row.desc}</p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <ToggleSwitch
                          checked={map[row.id].email}
                          onChange={(v) => setChannel(row.id, "email", v)}
                        />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <ToggleSwitch checked={map[row.id].sms} onChange={(v) => setChannel(row.id, "sms", v)} />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <ToggleSwitch checked={map[row.id].push} onChange={(v) => setChannel(row.id, "push", v)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-4 md:hidden">
              {reservationRows.map((row) => (
                <div key={row.id} className="rounded-xl border border-gray-100 p-4">
                  <p className="font-semibold text-gray-900">{row.title}</p>
                  <p className="text-xs text-gray-500">{row.desc}</p>
                  <div className="mt-3 flex flex-wrap gap-4">
                    {["email", "sms", "push"].map((ch) => (
                      <label key={ch} className="flex items-center gap-2 text-xs font-medium text-gray-700">
                        <ToggleSwitch
                          checked={map[row.id][ch]}
                          onChange={(v) => setChannel(row.id, ch, v)}
                        />
                        <span className="uppercase">{ch}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <Package className="h-4 w-4" />
              </span>
              <h2 className="text-lg font-bold text-gray-900">Inventory &amp; operations</h2>
            </div>

            <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-[#F8F9FB] text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Notification type</th>
                    <th className="px-4 py-3 text-center">Email</th>
                    <th className="px-4 py-3 text-center">SMS</th>
                    <th className="px-4 py-3 text-center">Push</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {opsRows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-gray-900">{row.title}</p>
                        <p className="text-xs text-gray-500">{row.desc}</p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <ToggleSwitch
                          checked={map[row.id].email}
                          onChange={(v) => setChannel(row.id, "email", v)}
                        />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <ToggleSwitch checked={map[row.id].sms} onChange={(v) => setChannel(row.id, "sms", v)} />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <ToggleSwitch checked={map[row.id].push} onChange={(v) => setChannel(row.id, "push", v)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-4 md:hidden">
              {opsRows.map((row) => (
                <div key={row.id} className="rounded-xl border border-gray-100 p-4">
                  <p className="font-semibold text-gray-900">{row.title}</p>
                  <p className="text-xs text-gray-500">{row.desc}</p>
                  <div className="mt-3 flex flex-wrap gap-4">
                    {["email", "sms", "push"].map((ch) => (
                      <label key={ch} className="flex items-center gap-2 text-xs font-medium text-gray-700">
                        <ToggleSwitch
                          checked={map[row.id][ch]}
                          onChange={(v) => setChannel(row.id, ch, v)}
                        />
                        <span className="uppercase">{ch}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#0052CC] via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="min-w-0 text-center sm:text-left">
          <h3 className="text-lg font-bold">Upgrade to SMS priority</h3>
          <p className="mt-1 text-sm text-white/90">
            Deliver critical alerts faster with dedicated routing and failover.
          </p>
        </div>
        <button
          type="button"
          className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0052CC] shadow-md hover:bg-gray-50"
        >
          View premium plans
        </button>
      </div>
    </div>
  );
}
