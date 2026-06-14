import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  RotateCcw,
  ChevronDown,
  MoreVertical,
  Download,
  UserPlus,
  Star,
  ChevronLeft,
  ChevronRight,
  Mail,
  Send,
  TrendingUp,
  Users,
  Loader2,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";

/* ─── Animation helper ────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

/* ─── Status badge config ─────────────────────────────────────────────────── */
const STATUS_CFG = {
  "vip-platinum": {
    label: "VIP PLATINUM",
    cls: "bg-violet-50 text-violet-700 border border-violet-200",
    dot: "bg-violet-500",
  },
  active: {
    label: "ACTIVE",
    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    dot: "bg-emerald-500",
  },
  regular: {
    label: "REGULAR",
    cls: "bg-blue-50 text-blue-700 border border-blue-200",
    dot: "bg-blue-500",
  },
  blacklisted: {
    label: "BLACKLISTED",
    cls: "bg-rose-50 text-rose-700 border border-rose-200",
    dot: "bg-rose-500",
  },
};

/* ─── Avatar ──────────────────────────────────────────────────────────────── */
const AVATAR_COLORS = [
  "from-[#0052CC] to-blue-400",
  "from-slate-600 to-slate-400",
  "from-slate-500 to-slate-700",
  "from-gray-700 to-gray-500",
  "from-purple-600 to-indigo-500",
];

function GuestAvatar({ firstName, lastName, size = "md" }) {
  const f = firstName ? firstName[0] : "";
  const l = lastName ? lastName[0] : "";
  const initials = (f + l).toUpperCase() || "G";
  const sizeClass = size === "lg" ? "w-12 h-12 text-base" : "w-10 h-10 text-sm";
  
  // Deterministic color selection based on initials
  const charCodeSum = initials.charCodeAt(0) + (initials[1] ? initials.charCodeAt(1) : 0);
  const colorIndex = charCodeSum % AVATAR_COLORS.length;
  const gradient = AVATAR_COLORS[colorIndex];

  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold shrink-0 ring-2 ring-white shadow-sm`}
    >
      {initials}
    </div>
  );
}

/* ─── Status Badge ────────────────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG.regular;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${cfg.cls}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

/* ─── Dropdown button ─────────────────────────────────────────────────────── */
function Dropdown({ label, options, selected, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap"
      >
        {selected || label}
        <ChevronDown className="w-4 h-4 text-gray-400" />
      </button>
      {open && (
        <div className="absolute top-full mt-1 left-0 z-30 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 min-w-[160px]">
          <button
            type="button"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
            className={`w-full text-left px-4 py-2 text-sm transition-colors ${
              !selected
                ? "text-[#0052CC] font-semibold bg-blue-50"
                : "text-gray-700 hover:bg-gray-50"
            }`}
          >
            {label}
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                selected === opt
                  ? "text-[#0052CC] font-semibold bg-blue-50"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Sentiment bar chart ─────────────────────────────────────────────────── */
const BARS = [
  { h: 40, active: false },
  { h: 55, active: false },
  { h: 70, active: false },
  { h: 90, active: false },
  { h: 100, active: true },
];

function SentimentChart() {
  return (
    <div className="flex items-end gap-1.5 h-16">
      {BARS.map((b, i) => (
        <div
          key={i}
          className={`flex-1 rounded-t-md transition-all duration-300 ${
            b.active ? "bg-[#0052CC]" : "bg-blue-200"
          }`}
          style={{ height: `${b.h}%` }}
        />
      ))}
    </div>
  );
}

/* ─── Star rating ─────────────────────────────────────────────────────────── */
function StarRating({ value = 4.9, max = 5 }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${i < Math.round(value) ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"}`}
        />
      ))}
    </div>
  );
}

/* ─── Campaign modal ──────────────────────────────────────────────────────── */
function CampaignModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm border-0 appearance-none cursor-default w-full h-full"
        onClick={onClose}
        aria-label="Close"
      />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm z-10 overflow-hidden"
        style={{ animation: "fade-slide-up 0.2s cubic-bezier(0.22,1,0.36,1) both" }}
      >
        <div className="bg-[#0052CC] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-200">Campaign Manager</p>
              <h3 className="text-lg font-bold text-white">Launch Campaign</h3>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-3">
          <p className="text-sm text-gray-600">
            A seasonal offer will be sent to your top{" "}
            <span className="font-bold text-gray-900">100 VIP guests</span>.
          </p>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-800 font-medium">
            Estimated reach: <span className="font-bold">100 guests</span> · Avg. open rate:{" "}
            <span className="font-bold">68%</span>
          </div>
        </div>
        <div className="px-6 pb-6 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold text-sm transition-colors"
          >
            Launch Now
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Add Guest modal ─────────────────────────────────────────────────────── */
function AddGuestModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    title: "mr",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    passport_id: "",
    country: "Egypt",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.first_name || !formData.last_name || !formData.phone || !formData.passport_id) {
      setError("Please fill in all required fields (First Name, Last Name, Phone, Passport ID)");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await api.post("guests/", formData);
      onSuccess();
    } catch (err) {
      console.error("Failed to add guest:", err);
      setError(err.message || "Failed to create guest. Ensure email, phone, and passport ID are unique.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm border-0 appearance-none cursor-default w-full h-full"
        onClick={onClose}
        aria-label="Close"
      />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg z-10 overflow-hidden flex flex-col max-h-[90vh]"
        style={{ animation: "fade-slide-up 0.2s cubic-bezier(0.22,1,0.36,1) both" }}
      >
        {/* Header */}
        <div className="bg-[#0052CC] px-6 py-5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-200">Database Manager</p>
              <h3 className="text-lg font-bold text-white">Add New Guest</h3>
            </div>
          </div>
        </div>

        {/* Content/Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4 flex-1">
          {error && (
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 flex items-start gap-2 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Title</label>
              <select
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#0052CC]/25 focus:outline-none"
              >
                <option value="mr">Mr.</option>
                <option value="mrs">Mrs.</option>
                <option value="ms">Ms.</option>
                <option value="dr">Dr.</option>
                <option value="prof">Prof.</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">First Name *</label>
              <input
                type="text"
                name="first_name"
                required
                value={formData.first_name}
                onChange={handleChange}
                placeholder="e.g. John"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#0052CC]/25 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Last Name *</label>
            <input
              type="text"
              name="last_name"
              required
              value={formData.last_name}
              onChange={handleChange}
              placeholder="e.g. Smith"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#0052CC]/25 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john.smith@example.com"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#0052CC]/25 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Phone Number *</label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#0052CC]/25 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Passport / National ID *</label>
              <input
                type="text"
                name="passport_id"
                required
                value={formData.passport_id}
                onChange={handleChange}
                placeholder="ID number"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#0052CC]/25 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Country *</label>
              <input
                type="text"
                name="country"
                required
                value={formData.country}
                onChange={handleChange}
                placeholder="e.g. United States"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#0052CC]/25 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Preferences / Notes</label>
            <textarea
              name="notes"
              rows="3"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Allergies, floor preferences, service notes..."
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#0052CC]/25 focus:outline-none resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="pt-2 flex gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Guest"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Sentiment bar chart ─────────────────────────────────────────────────── */
const BARS = [
  { h: 40, active: false },
  { h: 55, active: false },
  { h: 70, active: false },
  { h: 90, active: false },
  { h: 100, active: true },
];

function SentimentChart() {
  return (
    <div className="flex items-end gap-1.5 h-16">
      {BARS.map((b, i) => (
        <div
          key={i}
          className={`flex-1 rounded-t-md transition-all duration-300 ${b.active ? "bg-[#0052CC]" : "bg-blue-200"}`}
          style={{ height: `${b.h}%` }}
        />
      ))}
    </div>
  );
}

/* ─── Main Page ───────────────────────────────────────────────────────────── */
export default function GuestsPage() {
  const navigate = useNavigate();

  // State managers
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState(""); // "All Types", "VIP", "Regular"
  const [statusFilter, setStatusFilter] = useState(""); // "Any Status", "Active", "Checked-Out", "Returning"
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Modals state
  const [showCampaign, setShowCampaign] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Statistics state
  const [stats, setStats] = useState({
    totalGuests: 0,
    vipGuests: 0,
    blacklistedGuests: 0,
    activeGuests: 0,
    newGuestsThisMonth: 0,
  });

  const pageSize = 20;

  const fetchStats = async () => {
    try {
      const statsData = await api.get("guests/stats/");
      setStats({
        totalGuests: statsData.total_guests || 0,
        vipGuests: statsData.vip_guests || 0,
        blacklistedGuests: statsData.blacklisted_guests || 0,
        activeGuests: statsData.active_guests || 0,
        newGuestsThisMonth: statsData.new_guests_this_month || 0,
      });
    } catch (err) {
      console.error("Failed to load guest stats:", err);
    }
  };

  const fetchGuests = async () => {
    setLoading(true);
    setError("");
    try {
      const params = [];
      if (search) params.push(`search=${encodeURIComponent(search)}`);
      
      if (typeFilter === "VIP") {
        params.push("is_vip=true");
      } else if (typeFilter === "Regular") {
        params.push("is_vip=false&is_blacklisted=false");
      } else if (typeFilter === "Corporate") {
        // Fallback or ignore since no corporate field
      }

      if (statusFilter) {
        if (statusFilter === "Active") params.push("status=active");
        if (statusFilter === "Checked-Out") params.push("status=checked_out");
        if (statusFilter === "Returning") params.push("status=returning");
      }

      params.push(`page=${page}`);

      const query = params.length > 0 ? `?${params.join("&")}` : "";
      const data = await api.get(`guests/${query}`);

      setGuests(data.results || []);
      setCount(data.count || 0);
      setTotalPages(data.total_pages || 1);
    } catch (err) {
      console.error("Failed to fetch guests list:", err);
      setError(err.message || "Could not retrieve guests from the database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, [search, typeFilter, statusFilter, page]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleReset = () => {
    setSearch("");
    setTypeFilter("");
    setStatusFilter("");
    setPage(1);
  };

  const handleAddSuccess = () => {
    setShowAddModal(false);
    setPage(1);
    fetchGuests();
    fetchStats();
  };

  const getGuestStatus = (guest) => {
    if (guest.is_blacklisted) return "blacklisted";
    if (guest.is_vip) return "vip-platinum";
    if (guest.is_active) return "active";
    return "regular";
  };

  return (
    <div className="space-y-6">
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div
        style={fadeUp(0)}
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#0052CC] mb-1">
            Grand Plaza
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Guests Database
          </h1>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-xs font-bold text-[#0052CC]">
              <Users className="w-3.5 h-3.5" />
              {stats.totalGuests} Total Guests
            </span>
            <span className="text-gray-400 text-sm hidden sm:block">·</span>
            <p className="text-gray-500 text-sm">Managing your premium relationships</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 shadow-sm transition-all"
          >
            <Download className="w-4 h-4 text-gray-500" />
            Export List
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98]"
          >
            <UserPlus className="w-4 h-4" />
            Add New Guest
          </button>
        </div>
      </div>

      {/* ── Filter toolbar ────────────────────────────────────────────────── */}
      <div
        style={fadeUp(0.06)}
        className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4"
      >
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or email"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/25 focus:border-blue-300 transition-all bg-gray-50"
            />
          </div>

          <Dropdown
            label="All Types"
            options={["VIP", "Regular"]}
            selected={typeFilter}
            onChange={(val) => {
              setTypeFilter(val);
              setPage(1);
            }}
          />
          <Dropdown
            label="Any Status"
            options={["Active", "Checked-Out", "Returning"]}
            selected={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
          />

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0052CC] hover:text-[#0047b3] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* ── Guest table ───────────────────────────────────────────────────── */}
      <div
        style={fadeUp(0.1)}
        className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
      >
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin text-[#0052CC] mb-2" />
              <p className="text-sm font-medium">Fetching guest database...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <AlertCircle className="w-10 h-10 text-rose-500 mb-2" />
              <p className="text-sm font-semibold text-gray-800">Error Loading Data</p>
              <p className="text-xs text-gray-500 mt-1">{error}</p>
            </div>
          ) : (
            <table className="w-full min-w-[820px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {["Guest Details", "Contact Info", "Status", "Origin & ID", "Stats", "Action"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {h}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {guests.map((guest, i) => (
                  <tr
                    key={guest.id}
                    style={{
                      animation: `fade-slide-up 0.45s cubic-bezier(0.22,1,0.36,1) ${0.12 + i * 0.04}s both`,
                    }}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors cursor-pointer group"
                    onClick={() => navigate(`/guests/${guest.id}`)}
                  >
                    {/* Guest Details */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <GuestAvatar firstName={guest.first_name} lastName={guest.last_name} />
                          {guest.is_vip && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-amber-400 rounded-full border-2 border-white flex items-center justify-center">
                              <Star className="w-2 h-2 text-white fill-white" />
                            </span>
                          )}
                          {guest.is_blacklisted && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-rose-500 rounded-full border-2 border-white flex items-center justify-center">
                              <ShieldAlert className="w-2.5 h-2.5 text-white" />
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 group-hover:text-[#0052CC] transition-colors">
                            {guest.display_name}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            Guest since {new Date(guest.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700 font-medium">{guest.email || "No email"}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{guest.phone}</p>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <StatusBadge status={getGuestStatus(guest)} />
                    </td>

                    {/* Origin & ID */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">{guest.nationality || "Unknown origin"}</p>
                      <p className="text-xs text-gray-400 mt-0.5">ID: {guest.passport_id}</p>
                    </td>

                    {/* Stats */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-gray-900">
                        {guest.stays_count || 0} stays
                      </p>
                      <p className="text-xs font-semibold text-[#0052CC] mt-0.5 tabular-nums">
                        {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(guest.total_spent || 0)}
                      </p>
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                        aria-label="Actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}

                {guests.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-gray-400 text-sm">
                      No guests match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {!loading && !error && guests.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Showing <span className="font-semibold text-gray-800">{((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, count)}</span> of{" "}
              <span className="font-semibold text-gray-800">{count}</span> entries
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
                    p === page
                      ? "bg-[#0052CC] text-white shadow-sm"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Analytics cards ───────────────────────────────────────────────── */}
      <div
        style={fadeUp(0.22)}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {/* Card 1 — Active / New Guests */}
        <div
          className="relative rounded-2xl overflow-hidden p-6 flex flex-col justify-between min-h-[180px]"
          style={{
            background: "linear-gradient(135deg, #0052CC 0%, #1a73e8 60%, #3b82f6 100%)",
            animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) 0.26s both`,
          }}
        >
          {/* Background icon watermark */}
          <div className="absolute bottom-0 right-0 w-32 h-32 opacity-10 translate-x-4 translate-y-4">
            <TrendingUp className="w-full h-full text-white" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-3">
              Growth Metrics
            </p>
            <p className="text-4xl font-bold text-white tabular-nums leading-none">
              +{stats.newGuestsThisMonth}
            </p>
          </div>
          <p className="text-sm text-blue-200 mt-4 leading-relaxed max-w-[180px]">
            New guests registered this month.
          </p>
        </div>

        {/* Card 2 — Guest Sentiment */}
        <div
          className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow duration-300"
          style={{
            animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) 0.32s both`,
          }}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">
            Guest Sentiment
          </p>

          <SentimentChart />

          <div className="mt-3 flex items-end gap-2">
            <p className="text-3xl font-bold text-gray-900 tabular-nums leading-none">
              4.9
            </p>
            <div className="pb-0.5">
              <StarRating value={4.9} />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-1.5">
            Based on 842 post-stay surveys this month.
          </p>
        </div>

        {/* Card 3 — Campaign Manager */}
        <div
          className="bg-gray-50 border border-gray-200 rounded-2xl shadow-sm p-6 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow duration-300 gap-4"
          style={{
            animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) 0.38s both`,
          }}
        >
          <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center">
            <Mail className="w-7 h-7 text-[#0052CC]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">Campaign Manager</h3>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">
              Send a seasonal offer to your top VIP guests.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCampaign(true)}
            className="w-full py-2.5 rounded-xl bg-white border border-gray-200 hover:border-[#0052CC] hover:text-[#0052CC] text-sm font-bold text-gray-900 shadow-sm transition-all active:scale-[0.98]"
          >
            Launch Campaign
          </button>
        </div>
      </div>

      {/* Campaign modal */}
      {showCampaign && (
        <CampaignModal onClose={() => setShowCampaign(false)} />
      )}

      {/* Add New Guest Modal */}
      {showAddModal && (
        <AddGuestModal onClose={() => setShowAddModal(false)} onSuccess={handleAddSuccess} />
    </div>
  );
}
