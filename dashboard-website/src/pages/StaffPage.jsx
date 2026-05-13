import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  Users,
  UserPlus,
  Briefcase,
  Activity,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Shield,
} from "lucide-react";
import { staffMembers, staffSummary } from "../data/staffMockData";
import NewStaffModal from "../components/NewStaffModal";

const ROLE_BADGE = {
  purple: "bg-violet-50 text-violet-700 border-violet-100",
  blue: "bg-blue-50 text-blue-700 border-blue-100",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

const STATUS_CFG = {
  online: { label: "Online", dot: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-800 border-emerald-100" },
  away: { label: "Away", dot: "bg-amber-400", pill: "bg-amber-50 text-amber-900 border-amber-100" },
  offline: { label: "Offline", dot: "bg-gray-400", pill: "bg-gray-100 text-gray-700 border-gray-200" },
};

const PAGE_SIZE = 5;

export default function StaffPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [newStaffOpen, setNewStaffOpen] = useState(false);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [dept, setDept] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (searchParams.get("new") === "1") setNewStaffOpen(true);
  }, [searchParams]);

  const closeNewStaff = () => {
    setNewStaffOpen(false);
    if (searchParams.get("new") === "1") {
      setSearchParams({}, { replace: true });
    }
  };

  const departments = useMemo(
    () => ["all", ...new Set(staffMembers.map((m) => m.department))],
    []
  );
  const roles = useMemo(() => ["all", ...new Set(staffMembers.map((m) => m.role))], []);

  const formRoleOptions = useMemo(
    () => [...new Set(staffMembers.map((m) => m.role))].sort(),
    []
  );
  const formDepartmentOptions = useMemo(
    () => [...new Set(staffMembers.map((m) => m.department))].sort(),
    []
  );

  const filtered = useMemo(() => {
    return staffMembers.filter((m) => {
      const matchQ =
        !q.trim() ||
        m.name.toLowerCase().includes(q.toLowerCase()) ||
        m.email.toLowerCase().includes(q.toLowerCase());
      const matchRole = role === "all" || m.role === role;
      const matchDept = dept === "all" || m.department === dept;
      const matchStatus = status === "all" || m.status === status;
      return matchQ && matchRole && matchDept && matchStatus;
    });
  }, [q, role, dept, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const showingFrom = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const showingTo = Math.min(filtered.length, safePage * PAGE_SIZE);

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Staff Directory</h1>
          <p className="mt-1 text-sm text-gray-500 sm:text-base">
            Manage access and monitor activity for all property team members.
          </p>
        </div>
        <div className="flex flex-col gap-2 self-stretch sm:flex-row sm:items-center sm:self-auto sm:gap-3">
          <button
            type="button"
            onClick={() => setNewStaffOpen(true)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0052CC] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#0047b3] sm:w-auto sm:rounded-xl sm:py-2.5"
          >
            <UserPlus className="h-5 w-5 shrink-0" />
            + New Staff
          </button>
          <Link
            to="/staff/roles"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-gray-800 shadow-sm hover:bg-gray-50 sm:w-auto"
          >
            <Shield className="h-4 w-4 shrink-0 text-[#0052CC]" />
            Roles &amp; Permissions
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
        <div className="rounded-2xl border border-gray-100/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between">
            <div className="rounded-xl bg-blue-50 p-3">
              <Users className="h-6 w-6 text-[#0052CC]" />
            </div>
            <span className="text-xs font-semibold text-emerald-600">{staffSummary.activeDelta}</span>
          </div>
          <p className="text-sm font-medium text-gray-500">Active Staff</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">{staffSummary.activeStaff}</p>
        </div>
        <div className="rounded-2xl border border-gray-100/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between">
            <div className="rounded-xl bg-violet-50 p-3">
              <Briefcase className="h-6 w-6 text-violet-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500">Open Roles</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">{staffSummary.openRoles}</p>
          <p className="mt-1 text-xs text-gray-500">{staffSummary.openRolesNote}</p>
        </div>
        <div className="rounded-2xl border border-gray-100/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between">
            <div className="rounded-xl bg-emerald-50 p-3">
              <Activity className="h-6 w-6 text-emerald-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500">Last Activity</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">{staffSummary.lastActivity}</p>
          <p className="mt-1 text-xs text-gray-500">{staffSummary.lastActivityNote}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              type="search"
              placeholder="Search staff members..."
              className="w-full rounded-xl border border-gray-200 bg-[#F8F9FB] py-2.5 pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-[#0052CC]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20"
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:flex md:flex-wrap md:items-center md:gap-2">
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 sm:min-w-[8.5rem]"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  Role: {r === "all" ? "All" : r}
                </option>
              ))}
            </select>
            <select
              value={dept}
              onChange={(e) => {
                setDept(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 sm:min-w-[10rem]"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  Department: {d === "all" ? "All" : d}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 sm:min-w-[8.5rem]"
            >
              <option value="all">Status: All</option>
              <option value="online">Online</option>
              <option value="away">Away</option>
              <option value="offline">Offline</option>
            </select>
          </div>
        </div>

        <div className="mt-6 hidden md:block min-w-0 overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-gray-100 bg-[#F8F9FB] text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Staff Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {slice.map((m) => {
                const st = STATUS_CFG[m.status];
                return (
                  <tr key={m.id} className="hover:bg-gray-50/80">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0052CC] to-indigo-600 text-sm font-semibold text-white">
                          {m.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900">{m.name}</p>
                          <p className="truncate text-xs text-gray-500">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE[m.roleVariant]}`}
                      >
                        {m.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{m.department}</td>
                    <td className="px-4 py-3 text-gray-600">{m.lastActive}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.pill}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className="inline-flex rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                        aria-label="Actions"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-3 md:hidden">
          {slice.map((m) => {
            const st = STATUS_CFG[m.status];
            return (
              <div
                key={m.id}
                className="rounded-xl border border-gray-100 bg-[#F8F9FB]/50 p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0052CC] to-indigo-600 text-sm font-semibold text-white">
                      {m.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">{m.name}</p>
                      <p className="truncate text-xs text-gray-500">{m.email}</p>
                    </div>
                  </div>
                  <button type="button" className="shrink-0 rounded-lg p-2 text-gray-500 hover:bg-white" aria-label="Actions">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE[m.roleVariant]}`}
                  >
                    {m.role}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.pill}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                    {st.label}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:text-sm">
                  <div>
                    <dt className="text-gray-500">Department</dt>
                    <dd className="font-medium text-gray-900">{m.department}</dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">Last active</dt>
                    <dd className="font-medium text-gray-900">{m.lastActive}</dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500 sm:text-sm">
            Showing {showingFrom}-{showingTo} of {filtered.length} staff members
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white p-2 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white p-2 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <NewStaffModal
        open={newStaffOpen}
        onClose={closeNewStaff}
        roleOptions={formRoleOptions}
        departmentOptions={formDepartmentOptions}
      />
    </div>
  );
}
