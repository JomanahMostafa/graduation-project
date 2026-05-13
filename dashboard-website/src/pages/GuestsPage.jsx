import React, { useState } from "react";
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
} from "lucide-react";
import { useNavigate } from "react-router-dom";

/* ─── Animation helper ────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

/* ─── Mock guest data ─────────────────────────────────────────────────────── */
const GUESTS = [
  {
    id: "g1",
    name: "Nada Mohammed",
    since: "Guest since Nov 2022",
    email: "nada.c@thestrokes.com",
    phone: "+1 (555) 092-8831",
    status: "vip-gold",
    lastStayDates: "Dec 12 – 15, 2023",
    lastRoom: "Penthouse Suite 402",
    stays: 12,
    revenue: "$14,250.00",
    initials: "NM",
  },
  {
    id: "g2",
    name: "Jomanah Mostafa",
    since: "Guest since Jan 2023",
    email: "j.shellstrop@architect.io",
    phone: "+1 (555) 441-2920",
    status: "active",
    lastStayDates: "Currently In",
    lastRoom: "Deluxe King 104",
    stays: 4,
    revenue: "$3,840.50",
    initials: "JM",
  },
  {
    id: "g3",
    name: "Donia Farouk",
    since: "Guest since May 2023",
    email: "Do.anagonye@uni.edu",
    phone: "+1 (555) 772-1049",
    status: "corporate",
    lastStayDates: "Jan 05, 2024",
    lastRoom: "Standard Queen 209",
    stays: 2,
    revenue: "$1,120.00",
    initials: "DF",
  },
  {
    id: "g4",
    name: "Nour Atef",
    since: "Guest since Mar 2021",
    email: "noura@al-jamil.uk",
    phone: "+44 20 7948 0121",
    status: "vip-platinum",
    lastStayDates: "Nov 22, 2023",
    lastRoom: "Royal Suite 901",
    stays: 28,
    revenue: "$52,900.00",
    initials: "NA",
  },
];

/* ─── Status badge config ─────────────────────────────────────────────────── */
const STATUS_CFG = {
  "vip-gold": {
    label: "VIP GOLD",
    cls: "bg-amber-50 text-amber-700 border border-amber-200",
    dot: "bg-amber-400",
  },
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
  corporate: {
    label: "CORPORATE",
    cls: "bg-blue-50 text-blue-700 border border-blue-200",
    dot: "bg-blue-500",
  },
};

/* ─── Avatar ──────────────────────────────────────────────────────────────── */
const AVATAR_GRADIENTS = {
  NM: "from-[#0052CC] to-blue-400",
  JM: "from-slate-600 to-slate-400",
  DF: "from-slate-500 to-slate-700",
  NA: "from-gray-700 to-gray-500",
};

function GuestAvatar({ initials, size = "md" }) {
  const sizeClass = size === "lg" ? "w-12 h-12 text-base" : "w-10 h-10 text-sm";
  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br ${
        AVATAR_GRADIENTS[initials] || "from-[#0052CC] to-purple-600"
      } flex items-center justify-center text-white font-bold shrink-0 ring-2 ring-white shadow-sm`}
    >
      {initials}
    </div>
  );
}

/* ─── Status Badge ────────────────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG.active;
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
function Dropdown({ label, options }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(label);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap"
      >
        {selected}
        <ChevronDown className="w-4 h-4 text-gray-400" />
      </button>
      {open && (
        <div className="absolute top-full mt-1 left-0 z-30 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 min-w-[160px]">
          {[label, ...options].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => { setSelected(opt); setOpen(false); }}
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
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm border-0 appearance-none cursor-default"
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

/* ─── Main Page ───────────────────────────────────────────────────────────── */
export default function GuestsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [showCampaign, setShowCampaign] = useState(false);

  const filtered = GUESTS.filter(
    (g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.email.toLowerCase().includes(search.toLowerCase())
  );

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
              1,284 Total Guests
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/25 focus:border-blue-300 transition-all bg-gray-50"
            />
          </div>

          <Dropdown
            label="All Types"
            options={["VIP", "Regular", "Corporate"]}
          />
          <Dropdown
            label="Any Status"
            options={["Active", "Checked-Out", "Returning"]}
          />

          {/* Date input */}
          <input
            type="date"
            className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/25 shadow-sm"
          />

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Filter className="w-4 h-4 text-gray-500" />
            Filter
          </button>
          <button
            type="button"
            onClick={() => setSearch("")}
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
        {/* Table head */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                {[
                  "Guest Details",
                  "Contact Info",
                  "Status",
                  "Last Stay",
                  "Stats",
                  "Action",
                ].map((h) => (
                  <th key={h} className="px-5 py-3 text-left">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {h}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((guest, i) => (
                <tr
                  key={guest.id}
                  style={{
                    animation: `fade-slide-up 0.45s cubic-bezier(0.22,1,0.36,1) ${0.12 + i * 0.06}s both`,
                  }}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors cursor-pointer group"
                  onClick={() => navigate(`/guests/${guest.name.toLowerCase().replace(/\s+/g, "-")}`)}
                >
                  {/* Guest Details */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <GuestAvatar initials={guest.initials} />
                        {(guest.status === "vip-gold" ||
                          guest.status === "vip-platinum") && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-amber-400 rounded-full border-2 border-white flex items-center justify-center">
                            <Star className="w-2 h-2 text-white fill-white" />
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 group-hover:text-[#0052CC] transition-colors">
                          {guest.name}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{guest.since}</p>
                      </div>
                    </div>
                  </td>

                  {/* Contact */}
                  <td className="px-5 py-4">
                    <p className="text-sm text-gray-700 font-medium">{guest.email}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{guest.phone}</p>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <StatusBadge status={guest.status} />
                  </td>

                  {/* Last Stay */}
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900">{guest.lastStayDates}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{guest.lastRoom}</p>
                  </td>

                  {/* Stats */}
                  <td className="px-5 py-4">
                    <p className="text-sm font-bold text-gray-900">
                      {guest.stays} stays
                    </p>
                    <p className="text-xs font-semibold text-[#0052CC] mt-0.5 tabular-nums">
                      {guest.revenue}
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

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-400 text-sm">
                    No guests match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Showing <span className="font-semibold text-gray-800">1 to 10</span> of{" "}
            <span className="font-semibold text-gray-800">1,284</span> entries
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 transition-colors"
              disabled
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {[1, 2, 3].map((p) => (
              <button
                key={p}
                type="button"
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
                  p === 1
                    ? "bg-[#0052CC] text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {p}
              </button>
            ))}
            <span className="px-1 text-gray-400 text-sm">…</span>
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
            >
              128
            </button>
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Analytics cards ───────────────────────────────────────────────── */}
      <div
        style={fadeUp(0.22)}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {/* Card 1 — Loyalty Growth */}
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
              Loyalty Growth
            </p>
            <p className="text-4xl font-bold text-white tabular-nums leading-none">
              +12.4%
            </p>
          </div>
          <p className="text-sm text-blue-200 mt-4 leading-relaxed max-w-[160px]">
            Increase in returning guests compared to last quarter.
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
              Send a seasonal offer to your top 100 VIP guests.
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
    </div>
  );
}
