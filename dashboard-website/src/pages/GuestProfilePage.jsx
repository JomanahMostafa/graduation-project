import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  StickyNote,
  CalendarPlus,
  MapPin,
  Mail,
  Phone,
  BedDouble,
  Utensils,
  Moon,
  AlarmClock,
  Building2,
  CheckCircle2,
  Clock,
  Gem,
  Star,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Droplets,
  Wind,
  Loader2,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../utils/api";

/* ─── Animation helper ────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

const STAY_STATUS = {
  checked_out: {
    label: "Completed",
    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    dot: "bg-emerald-500",
  },
  checked_in: {
    label: "In House",
    cls: "bg-orange-50 text-orange-700 border border-orange-200",
    dot: "bg-orange-500",
  },
  confirmed: {
    label: "Upcoming",
    cls: "bg-blue-50 text-blue-700 border border-blue-200",
    dot: "bg-[#0052CC]",
  },
  pending: {
    label: "Pending",
    cls: "bg-purple-50 text-purple-700 border border-purple-200",
    dot: "bg-purple-500",
  },
  cancelled: {
    label: "Cancelled",
    cls: "bg-rose-50 text-rose-700 border border-rose-200",
    dot: "bg-rose-500",
  },
  no_show: {
    label: "No Show",
    cls: "bg-amber-50 text-amber-700 border border-amber-200",
    dot: "bg-amber-500",
  },
};

/* ─── Stat card ───────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, iconBg, iconColor, label, value, sub, delay }) {
  return (
    <div
      style={fadeUp(delay)}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition-shadow duration-300"
    >
      <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

/* ─── Preference item ─────────────────────────────────────────────────────── */
function PrefItem({ icon: Icon, iconBg, iconColor, label, detail, warning }) {
  return (
    <div className="flex items-start gap-3 p-3 bg-gray-50 hover:bg-gray-100/70 rounded-xl transition-colors">
      <div className={`w-9 h-9 rounded-lg ${iconBg} flex items-center justify-center shrink-0 border border-white shadow-sm`}>
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-900">{label}</p>
        {detail && <p className="text-xs text-gray-400 mt-0.5">{detail}</p>}
        {warning && (
          <p className="text-xs font-semibold text-rose-600 mt-1 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 inline-block" />
            {warning}
          </p>
        )}
      </div>
    </div>
  );
}

/* ─── Note Edit Modal ─────────────────────────────────────────────────────── */
function NoteEditModal({ initialNotes, onClose, onSave }) {
  const [notes, setNotes] = useState(initialNotes || "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(notes);
    setSaving(false);
    onClose();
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
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md z-10 overflow-hidden"
        style={{ animation: "fade-slide-up 0.2s cubic-bezier(0.22,1,0.36,1) both" }}
      >
        <div className="bg-[#0052CC] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-200">Notes Manager</p>
              <h3 className="text-lg font-bold text-white">Edit Guest Notes</h3>
            </div>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Internal Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="5"
              placeholder="Enter special preferences, allergies, or restrictions..."
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#0052CC]/25 focus:outline-none resize-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Main page ───────────────────────────────────────────────────────────── */
export default function GuestProfilePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 pb-4">
      {/* ── Breadcrumb ──────────────────────────────────────────────────── */}
      <div style={fadeUp(0)} className="flex items-center gap-1.5 text-xs text-gray-400 font-semibold">
        <button
          type="button"
          onClick={() => navigate("/guests")}
          className="hover:text-[#0052CC] transition-colors flex items-center gap-1"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Guests
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#0052CC]">Donia Farouk</span>
      </div>

      {/* ── Two-column layout ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_296px] gap-6">

        {/* ══ LEFT ════════════════════════════════════════════════════════ */}
        <div className="space-y-5 min-w-0">

          {/* Guest header card */}
          <div style={fadeUp(0.05)} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Banner */}
            <div
              className="h-20 relative"
              style={{ background: "linear-gradient(135deg, #0052CC 0%, #7c3aed 60%, #a855f7 100%)" }}
            >
              <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full bg-white/10" />
              <div className="absolute top-2 right-16 w-16 h-16 rounded-full bg-white/5" />
            </div>

            <div className="px-6 pb-6">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">
                {/* Avatar + name */}
                <div className="flex items-end gap-4">
                  <div className="relative -mt-10">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center text-white text-2xl font-bold shadow-xl ring-4 ring-white">
                      DF
                    </div>
                    <span className="absolute -top-2 -right-2 inline-flex items-center gap-0.5 px-2 py-0.5 bg-violet-600 text-white text-[9px] font-bold uppercase tracking-wider rounded-full shadow-md">
                      <Gem className="w-2.5 h-2.5" />
                      VIP
                    </span>
                  </div>
                  <div className="pb-1">
                    <h1 className="text-2xl font-bold text-gray-900 leading-tight">Donia Farouk</h1>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 bg-violet-50 border border-violet-200 px-2.5 py-0.5 rounded-full">
                        <ShieldCheck className="w-3 h-3" />
                        Premium Loyalty Member
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2 flex-wrap pb-1">
                  <button type="button" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all shadow-sm">
                    <Pencil className="w-4 h-4 text-gray-400" />
                    Edit Profile
                  </button>
                  <button type="button" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all shadow-sm">
                    <StickyNote className="w-4 h-4 text-gray-400" />
                    Add Note
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/reservations/new")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98]"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    New Booking
                  </button>
                </div>
              </div>

              {/* Contact info */}
              <div className="flex flex-wrap gap-4">
                {[
                  { Icon: Mail, text: "Do.anagonye@uni.edu" },
                  { Icon: Phone, text: "+1 (555) 772-1049" },
                  { Icon: MapPin, text: "Sharm El Sheikh, Egypt" },
                ].map(({ Icon, text }) => (
                  <div key={text} className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Icon className="w-4 h-4 text-gray-400 shrink-0" />
                    {text}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={BedDouble}     iconBg="bg-blue-50"   iconColor="text-[#0052CC]"    label="Total Stays"       value="24"      sub="Since May 2023"  delay={0.10} />
            <StatCard icon={TrendingUp}    iconBg="bg-emerald-50" iconColor="text-emerald-600" label="Total Revenue"     value="$12,450" sub="Lifetime value"   delay={0.15} />
            <StatCard icon={Sparkles}      iconBg="bg-violet-50" iconColor="text-violet-600"   label="Avg. Nightly Rate" value="$485"    sub="Per night avg."   delay={0.20} />
            <StatCard icon={CalendarPlus}  iconBg="bg-amber-50"  iconColor="text-amber-600"    label="Last Visit"        value="Oct 12"  sub="2023"            delay={0.25} />
          </div>

          {/* Guest Preferences */}
          <div style={fadeUp(0.28)} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center">
                <Star className="w-4 h-4 text-violet-600" />
              </div>
              Guest Preferences
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <PrefItem icon={Building2}  iconBg="bg-blue-50"    iconColor="text-[#0052CC]"   label="High Floors"       detail="City view suites only" />
              <PrefItem icon={AlarmClock} iconBg="bg-amber-50"   iconColor="text-amber-600"   label="Early Check-In"    detail="Preferred between 10 – 11 AM" />
              <PrefItem icon={Utensils}   iconBg="bg-emerald-50" iconColor="text-emerald-600" label="Vegan Meals"        detail="Plant-based menu only" warning="Allergy: No nuts or seeds" />
              <PrefItem icon={Moon}       iconBg="bg-slate-100"  iconColor="text-slate-600"   label="Buckwheat Pillow"  detail="Firm memory foam as backup" />
              <PrefItem icon={Droplets}   iconBg="bg-cyan-50"    iconColor="text-cyan-600"    label="Sparkling Water"   detail="Chilled upon arrival" />
              <PrefItem icon={Wind}       iconBg="bg-sky-50"     iconColor="text-sky-600"     label="Room Temperature"  detail="Preferred 21°C / 70°F" />
            </div>
          </div>

          {/* Stay History */}
          <div style={fadeUp(0.32)} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Clock className="w-4 h-4 text-[#0052CC]" />
                </div>
                Stay History
              </h2>
              <button type="button" className="text-xs font-bold text-[#0052CC] hover:underline underline-offset-2">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px]">
                <thead>
                  <tr className="bg-gray-50/60 border-b border-gray-100">
                    {["Room", "Dates", "Nights", "Amount", "Status"].map((h) => (
                      <th key={h} className="px-5 py-3 text-left">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{h}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {STAYS.map((s, i) => {
                    const cfg = STAY_STATUS[s.status];
                    return (
                      <tr
                        key={s.id}
                        style={{ animation: `fade-slide-up 0.4s cubic-bezier(0.22,1,0.36,1) ${0.34 + i * 0.06}s both` }}
                        className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors group"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-gray-900 group-hover:text-[#0052CC] transition-colors">{s.room}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{s.type}</p>
                        </td>
                        <td className="px-5 py-4"><p className="text-sm text-gray-700 tabular-nums">{s.dates}</p></td>
                        <td className="px-5 py-4"><p className="text-sm font-semibold text-gray-900">{s.nights}</p></td>
                        <td className="px-5 py-4"><p className="text-sm font-bold text-gray-900 tabular-nums">{s.amount}</p></td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${cfg.cls}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                            {cfg.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ══ RIGHT ═══════════════════════════════════════════════════════ */}
        <div className="space-y-5">

          {/* Loyalty membership card */}
          <div
            style={fadeUp(0.08)}
            className="rounded-2xl overflow-hidden shadow-md"
          >
            <div style={{ background: "linear-gradient(145deg, #4f46e5 0%, #7c3aed 50%, #9333ea 100%)" }}>
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-violet-300 mb-0.5">Grand Plaza Loyalty</p>
                    <p className="text-xs font-bold text-white/80">Membership Card</p>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                    <Gem className="w-5 h-5 text-white" />
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-violet-300 mb-0.5">Membership Tier</p>
                  <p className="text-xl font-bold text-white">Elite Platinum</p>
                </div>

                <div className="mb-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-violet-300 mb-0.5">Current Points</p>
                  <p className="text-3xl font-bold text-white tabular-nums">42,850 <span className="text-base font-semibold text-violet-300">pts</span></p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Progress to Diamond</p>
                    <span className="text-[10px] font-bold text-white">85%</span>
                  </div>
                  <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-white/80 to-white" style={{ width: "85%" }} />
                  </div>
                  <p className="text-[10px] text-violet-300 mt-1.5">7,150 pts remaining for Diamond status</p>
                </div>
              </div>

              <div className="px-5 py-3 bg-black/15 flex items-center justify-between">
                <p className="text-xs font-bold text-white/70">Donia Farouk</p>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className={`w-3 h-3 ${i <= 4 ? "text-amber-300 fill-amber-300" : "text-white/30 fill-white/30"}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Internal notes */}
          <div style={fadeUp(0.14)} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-amber-600" />
                </div>
                Internal Notes
              </h3>
              <button type="button" className="text-[10px] font-bold text-[#0052CC] hover:underline underline-offset-2 uppercase tracking-wide">+ Add</button>
            </div>
            <div className="space-y-2.5">
              <NoteCard dept="Reception"   deptColor="text-blue-700"    deptBg="bg-blue-50"    text="Guest prefers chilled sparkling water upon arrival. Always have two bottles ready in the room before check-in." />
              <NoteCard dept="Housekeeping" deptColor="text-violet-700" deptBg="bg-violet-50"  text="Provide extra-large robe and slippers. Guest has sensitivity to strong cleaning products — use fragrance-free." />
              <NoteCard dept="F&B"          deptColor="text-emerald-700" deptBg="bg-emerald-50" text="Strict vegan. No nuts or seeds. Always confirm allergy card is included with room service orders." />
            </div>
          </div>

          {/* Quick actions */}
          <div style={fadeUp(0.20)} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Quick Actions</p>
            {[
              { Icon: BedDouble,    label: "View Reservations",  color: "text-[#0052CC]",    bg: "bg-blue-50" },
              { Icon: CheckCircle2, label: "Check-In Guest",     color: "text-emerald-600",  bg: "bg-emerald-50" },
              { Icon: Gem,          label: "Upgrade Membership", color: "text-violet-600",   bg: "bg-violet-50" },
            ].map(({ Icon, label, color, bg }) => (
              <button
                key={label}
                type="button"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-gray-50 border border-gray-100 transition-colors text-left group"
              >
                <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                <span className="text-sm font-semibold text-gray-800 group-hover:text-[#0052CC] transition-colors">{label}</span>
                <ChevronRight className="w-4 h-4 text-gray-300 ml-auto group-hover:text-[#0052CC] transition-colors" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
