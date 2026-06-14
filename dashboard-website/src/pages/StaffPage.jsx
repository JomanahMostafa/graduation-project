import React, { useEffect, useMemo, useState, useCallback } from "react";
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
  Loader2,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { api } from "../utils/api";
import NewStaffModal from "../components/NewStaffModal";

const ROLE_BADGE = {
  owner: "bg-blue-50 text-blue-700 border-blue-100",
  manager: "bg-blue-50 text-blue-700 border-blue-100",
  admin: "bg-blue-50 text-blue-700 border-blue-100",
  receptionist: "bg-violet-50 text-violet-700 border-violet-100",
  housekeeping: "bg-slate-100 text-slate-700 border-slate-200",
};

const ROLE_DISPLAY = {
  owner: "Hotel Owner",
  manager: "Manager",
  admin: "Administrator",
  receptionist: "Receptionist",
  housekeeping: "Housekeeper",
};

const DEPT_MAPPING = {
  owner: "Management",
  manager: "Management",
  admin: "Management",
  receptionist: "Guest Services",
  housekeeping: "Operations",
};

const STATUS_CFG = {
  online: { label: "Online", dot: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-800 border-emerald-100" },
  offline: { label: "Offline", dot: "bg-gray-400", pill: "bg-gray-100 text-gray-700 border-gray-200" },
};

export default function StaffPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [newStaffOpen, setNewStaffOpen] = useState(false);
  
  const [staff, setStaff] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    if (searchParams.get("new") === "1") setNewStaffOpen(true);
  }, [searchParams]);

  const closeNewStaff = (success) => {
    setNewStaffOpen(false);
    if (searchParams.get("new") === "1") {
      setSearchParams({}, { replace: true });
    }
    if (success === true) {
      fetchStaff();
      fetchStats();
    }
  };

  const fetchStats = async () => {
    try {
      const data = await api.get("users/stats/");
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      let endpoint = `users/?page=${page}`;
      if (role !== "all") {
        endpoint += `&role=${role}`;
      }
      if (q) {
        endpoint += `&search=${encodeURIComponent(q)}`;
      }
      if (activeFilter === "true") {
        endpoint += `&active=true`;
      } else if (activeFilter === "false") {
        endpoint += `&active=false`;
      }
      const data = await api.get(endpoint);
      setStaff(data.results || []);
      setTotalPages(data.total_pages || 1);
      setTotalCount(data.count || 0);
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to retrieve directory listing");
    } finally {
      setLoading(false);
    }
  }, [page, role, q, activeFilter]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleToggleActive = async (user) => {
    setTogglingId(user.id);
    try {
      await api.post(`users/${user.id}/toggle_active/`);
      fetchStaff();
      fetchStats();
    } catch (err) {
      alert(err.message || "Cannot toggle status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleSearchChange = (e) => {
    setQ(e.target.value);
    setPage(1);
  };

  const handleRoleChange = (e) => {
    setRole(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e) => {
    setActiveFilter(e.target.value);
    setPage(1);
  };

  const roleOptions = ["owner", "manager", "receptionist", "housekeeping", "admin"];
  const departmentOptions = ["Management", "Guest Services", "Operations"];

  const showingFrom = totalCount === 0 ? 0 : (page - 1) * 20 + 1;
  const showingTo = Math.min(totalCount, page * 20);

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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
        <div className="rounded-2xl border border-gray-100/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between">
            <div className="rounded-xl bg-blue-50 p-3">
              <Users className="h-6 w-6 text-[#0052CC]" />
            </div>
            <span className="text-xs font-semibold text-emerald-600">
              +{stats?.recent_users || 0} recent
            </span>
          </div>
          <p className="text-sm font-medium text-gray-500">Active Staff</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">{stats?.active_users || 0}</p>
        </div>
        <div className="rounded-2xl border border-gray-100/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between">
            <div className="rounded-xl bg-violet-50 p-3">
              <Briefcase className="h-6 w-6 text-violet-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500">Total Users Registered</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">{stats?.total_users || 0}</p>
        </div>
        <div className="rounded-2xl border border-gray-100/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between">
            <div className="rounded-xl bg-emerald-50 p-3">
              <Activity className="h-6 w-6 text-emerald-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500">Housekeeping Staff</p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">
            {stats?.role_breakdown?.find((r) => r.role === "housekeeping")?.count || 0}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={q}
              onChange={handleSearchChange}
              type="search"
              placeholder="Search staff members by name or email..."
              className="w-full rounded-xl border border-gray-200 bg-[#F8F9FB] py-2.5 pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-[#0052CC]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20"
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:flex md:flex-wrap md:items-center md:gap-2">
            <select
              value={role}
              onChange={handleRoleChange}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 sm:min-w-[8.5rem]"
            >
              <option value="all">Role: All</option>
              {roleOptions.map((r) => (
                <option key={r} value={r}>
                  {ROLE_DISPLAY[r]}
                </option>
              ))}
            </select>
            <select
              value={activeFilter}
              onChange={handleStatusChange}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 sm:min-w-[8.5rem]"
            >
              <option value="all">Status: All</option>
              <option value="true">Online (Active)</option>
              <option value="false">Offline (Inactive)</option>
            </select>
          </div>
        </div>

        {/* Directory Listings */}
        <div className="mt-6 min-w-0 overflow-x-auto rounded-xl border border-gray-100">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin text-[#0052CC] mb-2" />
              <p className="text-sm font-medium">Fetching directory...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <AlertCircle className="w-10 h-10 text-rose-500 mb-2" />
              <p className="text-sm font-semibold text-gray-800">Failed to load staff</p>
              <p className="text-xs text-gray-500 mt-1">{error}</p>
            </div>
          ) : (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-gray-100 bg-[#F8F9FB] text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Staff Member</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {staff.map((m) => {
                  const mStatus = m.is_active ? "online" : "offline";
                  const st = STATUS_CFG[mStatus];
                  const initials = ((m.first_name?.[0] || "") + (m.last_name?.[0] || "")).toUpperCase() || "S";
                  const dept = DEPT_MAPPING[m.role] || "Operations";
                  
                  return (
                    <tr key={m.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0052CC] to-indigo-600 text-sm font-semibold text-white">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900">{m.first_name} {m.last_name}</p>
                            <p className="truncate text-xs text-gray-500">{m.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE[m.role] || "bg-gray-100 text-gray-700"}`}
                        >
                          {ROLE_DISPLAY[m.role] || m.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{dept}</td>
                      <td className="px-4 py-3 text-gray-600">{m.phone || "—"}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={togglingId === m.id}
                          onClick={() => handleToggleActive(m)}
                          className="flex items-center gap-1 hover:opacity-85 active:scale-95 transition-all text-left"
                        >
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.pill}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                            {st.label}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(m)}
                          disabled={togglingId === m.id}
                          className="inline-flex rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-rose-600 transition-colors"
                          aria-label="Deactivate/Activate User"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {staff.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">
                      No staff members match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500 sm:text-sm">
            Showing {showingFrom}-{showingTo} of {totalCount} staff members
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white p-2 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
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
        roleOptions={roleOptions}
        departmentOptions={departmentOptions}
      />
    </div>
  );
}
