import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Apple,
  ShieldCheck,
  User,
  MapPin,
  FileText,
  Clock,
  Star,
  UserCheck,
  Award,
} from "lucide-react";

/* ─── Animation helper ────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

export default function PaymentSettlementPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 pb-4">
      {/* ── Breadcrumb ──────────────────────────────────────────────────── */}
      <div style={fadeUp(0)} className="flex items-center gap-1.5 text-xs text-gray-400 font-semibold">
        <button
          type="button"
          onClick={() => navigate("/payment")}
          className="hover:text-[#0052CC] transition-colors flex items-center gap-1"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Payment
        </button>
        <ChevronLeft className="w-3.5 h-3.5 rotate-180" />
        <span className="text-[#0052CC]">Invoice Settlement</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
        {/* ══ LEFT ════════════════════════════════════════════════════════ */}
        <div className="space-y-6 min-w-0">
          
          {/* Main Guest Information Section */}
          <div style={fadeUp(0.05)} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl font-bold shadow-md">
                AW
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-0.5">Guest</p>
                <h2 className="text-xl font-bold text-gray-900">Alexander Westmore</h2>
                <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                  <span className="font-semibold text-gray-700">Room 402</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300" />
                  <span>Executive Suite</span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold uppercase tracking-wide">
                <CheckCircle2 className="w-4 h-4" />
                Guest Checked In
              </span>
            </div>
          </div>

          {/* Billing Profile Card */}
          <div style={fadeUp(0.1)} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center">
                <User className="w-4 h-4 text-indigo-600" />
              </div>
              Billing Profile
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Name</p>
                <p className="text-sm font-semibold text-gray-900">Donia Mohammed Farouk</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Address
                </p>
                <p className="text-sm font-semibold text-gray-900">221B Baker Street, London</p>
              </div>
            </div>
          </div>

          {/* Account Statement Section */}
          <div style={fadeUp(0.15)} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-[#0052CC]" />
                </div>
                Account Statement
              </h3>
            </div>
            <div className="p-6 space-y-4">
              {/* Item 1 */}
              <div className="flex justify-between items-start pb-4 border-b border-gray-100">
                <div>
                  <p className="text-sm font-bold text-gray-900">Room Accommodation</p>
                  <p className="text-xs text-gray-500 mt-0.5">3 Nights × $450</p>
                </div>
                <p className="text-sm font-bold text-gray-900">$1,350.00</p>
              </div>
              {/* Item 2 */}
              <div className="flex justify-between items-start pb-4 border-b border-gray-100">
                <div>
                  <p className="text-sm font-bold text-gray-900">Room Service &amp; Mini Bar</p>
                </div>
                <p className="text-sm font-bold text-gray-900">$84.50</p>
              </div>
              {/* Item 3 */}
              <div className="flex justify-between items-start pb-4 border-b border-gray-100">
                <div>
                  <p className="text-sm font-bold text-gray-900">Wellness Treatment</p>
                  <p className="text-xs text-gray-500 mt-0.5">Couples Therapy Session</p>
                </div>
                <p className="text-sm font-bold text-gray-900">$320.00</p>
              </div>

              {/* Financial Summary */}
              <div className="pt-2 space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <p className="text-gray-500 font-medium">Subtotal</p>
                  <p className="font-semibold text-gray-900">$1,754.50</p>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <p className="text-gray-500 font-medium">Tax (12%)</p>
                  <p className="font-semibold text-gray-900">$210.54</p>
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                  <p className="text-base font-bold text-gray-900">Final Total Due</p>
                  <p className="text-2xl font-bold text-[#0052CC] tracking-tight">$1,965.04</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ══ RIGHT ═══════════════════════════════════════════════════════ */}
        <div className="space-y-6">
          
          {/* Right Payment Card */}
          <div style={fadeUp(0.2)} className="bg-white rounded-3xl border border-gray-200 shadow-lg p-6 sm:p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Complete Settlement</h3>
            
            {/* Quick payment buttons */}
            <div className="flex gap-3 mb-6">
              <button type="button" className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-semibold transition-colors shadow-sm">
                <Apple className="w-5 h-5 fill-current" />
                Pay
              </button>
              <button type="button" className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-900 font-semibold transition-colors shadow-sm">
                <Smartphone className="w-5 h-5" />
                GPay
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex-1 h-px bg-gray-200" />
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Or pay with card</p>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Card Form Fields */}
            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 ml-1">Cardholder Name</label>
                <input
                  type="text"
                  placeholder="Donia Mohammed Farouk"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC] transition-all shadow-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 ml-1">Card Number</label>
                <div className="relative">
                  <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="0000 0000 0000 0000"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC] transition-all shadow-sm font-mono"
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 ml-1">Expiry Date</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC] transition-all shadow-sm font-mono"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 ml-1">CVV</label>
                  <input
                    type="text"
                    placeholder="123"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC] transition-all shadow-sm font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Primary CTA Button */}
            <button
              type="button"
              className="w-full py-4 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-bold text-base shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-5 h-5" />
              Process Payment of $1,965.04
            </button>
            <p className="text-center text-[11px] text-gray-400 mt-4 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Secure SSL Encrypted Checkout
            </p>
          </div>

        </div>
      </div>

      {/* ── Bottom Footer Info Section ──────────────────────────────────── */}
      <div style={fadeUp(0.25)} className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-gray-200 mt-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">Policy</p>
          <p className="text-sm font-medium text-gray-700">Standard 24h Cancelation</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">Points Earned</p>
          <p className="text-sm font-semibold text-violet-600 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            +1,965 Loyalty Pts
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">Concierge</p>
          <p className="text-sm font-medium text-gray-700">Handled by J.</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">Feedback Status</p>
          <p className="text-sm font-medium text-emerald-600">Review Requested</p>
        </div>
      </div>
    </div>
  );
}
