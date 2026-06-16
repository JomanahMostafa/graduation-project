import React, { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getHotelName } from "../utils/auth";
import {
  ArrowLeft,
  Shield,
  KeyRound,
  Sparkles,
  Bell,
  Wrench,
  ChevronRight,
  Calendar,
  Users,
  Home,
  CreditCard,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { rolePermissionMatrix, rolePermissionRoles } from "../data/staffMockData";
import ToggleSwitch from "../components/ToggleSwitch";

const roleIcons = {
  Shield,
  KeyRound,
  Sparkles,
  Bell,
  Wrench,
};

const sectionIcons = {
  Calendar,
  Users,
  Home,
  CreditCard,
};

function buildDefaultToggleMap() {
  const map = {};
  rolePermissionRoles.forEach((r) => {
    map[r.id] = {};
    rolePermissionMatrix.fdm.sections.forEach((sec) => {
      sec.items.forEach((item) => {
        map[r.id][item.id] = item.on;
      });
    });
  });
  return map;
}

export default function StaffRolesPage() {
  const template = rolePermissionMatrix.fdm;
  const [activeRole, setActiveRole] = useState("fdm");
  const [toggles, setToggles] = useState(() => {
    const saved = localStorage.getItem("grandplaza_roles_permissions");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (err) {}
    }
    return buildDefaultToggleMap();
  });

  const setToggle = useCallback((itemId, value) => {
    setToggles((prev) => ({
      ...prev,
      [activeRole]: { ...prev[activeRole], [itemId]: value },
    }));
  }, [activeRole]);

  const resetDefaults = useCallback(() => {
    setToggles(buildDefaultToggleMap());
  }, []);

  const handleSaveChanges = () => {
    localStorage.setItem("grandplaza_roles_permissions", JSON.stringify(toggles));
    alert("Role permissions updated successfully!");
  };

  const currentMap = toggles[activeRole] || {};

  const matrix = useMemo(() => template, [template]);

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <Link
            to="/staff"
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0052CC] hover:text-[#0047b3]"
          >
            <ArrowLeft className="h-4 w-4" />
            Staff Directory
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Roles &amp; Permissions</h1>
          <p className="text-gray-500 text-sm max-w-2xl">
            Define granular access levels for different staff categories within the {getHotelName()} ecosystem.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <aside className="lg:col-span-4 xl:col-span-3">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">Select access level</p>
          <div className="space-y-2">
            {rolePermissionRoles.map((r) => {
              const Icon = roleIcons[r.icon] || Shield;
              const active = activeRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveRole(r.id)}
                  className={[
                    "flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-shadow",
                    active
                      ? "border-[#0052CC] bg-white shadow-md ring-1 ring-[#0052CC]/15"
                      : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm",
                  ].join(" ")}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F9FB] text-gray-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="truncate font-semibold text-gray-900">{r.label}</span>
                  </span>
                  {active ? (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#0052CC]" aria-hidden />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-gray-300" aria-hidden />
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-4 rounded-2xl bg-[#0052CC] p-5 text-white shadow-lg shadow-blue-900/20">
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/80">Primary staff</p>
            <h2 className="mt-2 text-lg font-bold">Role hierarchy</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/90">
              Higher roles inherit reporting views. Changes apply on save and are audited.
            </p>
          </div>
        </aside>

        <section className="min-w-0 lg:col-span-8 xl:col-span-9">
          <div className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 border-b border-gray-100 pb-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">{matrix.title}</h2>
                <p className="mt-1 text-sm text-gray-500 sm:text-base">{matrix.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={resetDefaults}
                  className="text-sm font-semibold text-gray-600 hover:text-gray-900"
                >
                  Reset to defaults
                </button>
                <button
                  type="button"
                  onClick={handleSaveChanges}
                  className="btn-primary rounded-xl px-5 py-2.5 text-sm"
                >
                  Save changes
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-8">
              {matrix.sections.map((sec) => {
                const SecIcon = sectionIcons[sec.icon] || Calendar;
                return (
                  <div key={sec.id}>
                    <div className="mb-3 flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F8F9FB] text-gray-700">
                        <SecIcon className="h-4 w-4" />
                      </span>
                      <h3 className="text-base font-bold text-gray-900">{sec.title}</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {sec.items.map((item) => {
                        const checked = !!currentMap[item.id];
                        return (
                          <div
                            key={item.id}
                            className={[
                              "flex items-start justify-between gap-4 rounded-2xl border bg-[#F8F9FB]/40 p-4 sm:p-5",
                              item.danger ? "border-l-4 border-l-red-500 border-y border-r border-gray-100" : "border-gray-100",
                            ].join(" ")}
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900">{item.title}</p>
                              <p className="mt-1 text-xs text-gray-500 sm:text-sm">{item.description}</p>
                            </div>
                            <ToggleSwitch checked={checked} onChange={(v) => setToggle(item.id, v)} />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-gray-100/80 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Clock className="h-5 w-5" />
                </span>
                <h3 className="font-bold text-gray-900">Recent changes</h3>
              </div>
              <ul className="mt-4 space-y-3 text-sm text-gray-600">
                <li className="flex justify-between gap-2">
                  <span className="font-medium text-gray-900">Administrator</span>
                  <span className="shrink-0 text-gray-500">2h ago</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span className="font-medium text-gray-900">Front Desk Manager</span>
                  <span className="shrink-0 text-gray-500">Yesterday</span>
                </li>
              </ul>
            </div>
            <div className="rounded-2xl border border-gray-100/80 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-emerald-100 bg-white">
                  <span className="text-lg font-bold text-emerald-600">94%</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-gray-900">Security health</h3>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                      Optimized
                    </span>
                  </div>
                  <p className="mt-2 flex items-start gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    MFA enforced for admins, session timeouts aligned with policy.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
