import React, { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { X, UserPlus, Loader2, AlertCircle } from "lucide-react";
import { api } from "../utils/api";

const initialForm = {
  fullName: "",
  email: "",
  mobile: "",
  role: "",
  department: "",
};

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-gray-200 bg-[#F8F9FB] px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#0052CC]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]/15";

export default function NewStaffModal({ open, onClose, roleOptions = [], departmentOptions = [] }) {
  const titleId = useId();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ROLE_MAPPINGS = {
    "Front Desk": "receptionist",
    "Admin": "admin",
    "Housekeeping": "housekeeping",
    "Manager": "manager",
    "Concierge": "receptionist",
    "Maintenance": "housekeeping",
  };

  useEffect(() => {
    if (open) {
      setForm({
        ...initialForm,
        role: roleOptions[0] ?? "",
        department: departmentOptions[0] ?? "",
      });
      setError("");
      setLoading(false);
    }
  }, [open, roleOptions, departmentOptions]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const parts = form.fullName.trim().split(/\s+/);
    const firstName = parts[0] || "";
    const lastName = parts.slice(1).join(" ") || "Staff";

    // Standardize selected role option to backend choices (lowercase choices)
    let backendRole = form.role.toLowerCase();
    if (ROLE_MAPPINGS[form.role]) {
      backendRole = ROLE_MAPPINGS[form.role];
    } else if (ROLE_MAPPINGS[ROLE_MAPPINGS[form.role]]) {
      backendRole = ROLE_MAPPINGS[ROLE_MAPPINGS[form.role]];
    }

    // Default choices mapping check
    if (!["owner", "manager", "receptionist", "housekeeping", "admin"].includes(backendRole)) {
      backendRole = "receptionist";
    }

    // Generate a clean username from the email
    const username = form.email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "") + "_" + Math.floor(100 + Math.random() * 900);

    const payload = {
      username: username,
      email: form.email,
      first_name: firstName,
      last_name: lastName,
      phone: form.mobile,
      role: backendRole,
      password: "GrandPlaza2026!",
      password_confirm: "GrandPlaza2026!",
    };

    try {
      await api.post("users/", payload);
      onClose(true); // Success
    } catch (err) {
      setError(err.message || "Failed to add staff member.");
    } finally {
      setLoading(false);
    }
  };

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        aria-label="Close dialog"
        onClick={() => onClose(false)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[101] flex max-h-[min(92dvh,720px)] w-full max-w-lg flex-col rounded-t-2xl border border-gray-200 bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0052CC] text-white">
              <UserPlus className="h-5 w-5" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <h2 id={titleId} className="text-lg font-bold text-gray-900 sm:text-xl">
                New Staff
              </h2>
              <p className="text-xs text-gray-500 sm:text-sm">Add a team member to the directory</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onClose(false)}
            className="shrink-0 rounded-xl p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 text-rose-800 text-xs font-semibold flex items-center gap-2 border border-rose-100">
              <AlertCircle className="w-4.5 h-4.5 shrink-0 text-rose-600" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-600">
              Full Name
              <input
                required
                type="text"
                autoComplete="name"
                value={form.fullName}
                onChange={set("fullName")}
                placeholder="e.g. Farid Ahmed"
                className={fieldClass}
              />
            </label>
            <label className="block text-sm font-medium text-gray-600">
              Email Address
              <input
                required
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={set("email")}
                placeholder="name@grandplaza.com"
                className={fieldClass}
              />
            </label>
            <label className="block text-sm font-medium text-gray-600">
              Mobile Phone
              <input
                required
                type="tel"
                autoComplete="tel"
                value={form.mobile}
                onChange={set("mobile")}
                placeholder="+1 (555) 000-0000"
                className={fieldClass}
              />
            </label>
            <label className="block text-sm font-medium text-gray-600">
              Role
              <select required value={form.role} onChange={set("role")} className={fieldClass}>
                {roleOptions.length === 0 ? (
                  <option value="">Select role</option>
                ) : (
                  roleOptions.map((r) => (
                    <option key={r} value={r}>
                      {r.toUpperCase()}
                    </option>
                  ))
                )}
              </select>
            </label>
            <label className="block text-sm font-medium text-gray-600">
              Department
              <select required value={form.department} onChange={set("department")} className={fieldClass}>
                {departmentOptions.length === 0 ? (
                  <option value="">Select department</option>
                ) : (
                  departmentOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))
                )}
              </select>
            </label>
            <p className="text-[10px] text-gray-400 leading-normal">
              * The new staff member will be registered with email credential login and a default temporary password: <strong>GrandPlaza2026!</strong>.
            </p>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => onClose(false)}
              className="btn-secondary w-full rounded-xl py-3 text-sm sm:w-auto sm:px-6"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full rounded-xl py-3 text-sm sm:w-auto sm:px-6 flex items-center justify-center gap-1.5"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Add staff
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
