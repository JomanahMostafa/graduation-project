import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
  Award,
  Loader2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { api } from "../utils/api";

/* ─── Animation helper ────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  animation: `fade-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
});

export default function PaymentSettlementPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Payment Form State
  const [cardholderName, setCardholderName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const fetchInvoice = async () => {
    setLoading(true);
    try {
      const data = await api.get(`invoices/${id}/`);
      setInvoice(data);
      if (data?.guest_details) {
        setCardholderName(`${data.guest_details.first_name} ${data.guest_details.last_name}`);
      }
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load invoice details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    if (!invoice || invoice.balance_due <= 0) return;
    setPaymentLoading(true);
    setPaymentError("");
    setPaymentSuccess(false);

    try {
      // Add a dummy transaction reference
      const ref = "TXN-" + Math.floor(100000 + Math.random() * 900000);
      await api.post(`invoices/${id}/add_payment/`, {
        amount: invoice.balance_due,
        payment_method: "credit_card",
        payment_reference: ref,
        notes: `Settled via online card processor by ${cardholderName}`,
      });
      setPaymentSuccess(true);
      fetchInvoice();
    } catch (err) {
      setPaymentError(err.message || "Payment process failed");
    } finally {
      setPaymentLoading(false);
    }
  };

  const formatMoney = (val) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(val || 0);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin text-[#0052CC] mb-3" />
        <p className="text-sm font-semibold">Loading statement &amp; billing profile...</p>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-gray-400">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-2" />
        <p className="text-sm font-bold text-gray-800">Error Loading Invoice</p>
        <p className="text-xs text-gray-500 mt-1">{error}</p>
        <button
          type="button"
          onClick={() => navigate("/payment")}
          className="mt-6 px-4 py-2 bg-blue-50 text-[#0052CC] hover:bg-blue-100 rounded-xl text-sm font-semibold transition-colors"
        >
          Back to Invoices
        </button>
      </div>
    );
  }

  const guest = invoice.guest_details || {};
  const booking = invoice.booking_details || {};
  const initials = ((guest.first_name?.[0] || "") + (guest.last_name?.[0] || "")).toUpperCase() || "G";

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
        <span className="text-[#0052CC]">Invoice Settlement ({invoice.invoice_number})</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
        {/* ══ LEFT ════════════════════════════════════════════════════════ */}
        <div className="space-y-6 min-w-0">
          
          {/* Main Guest Information Section */}
          <div style={fadeUp(0.05)} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl font-bold shadow-md">
                {initials}
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-0.5">Guest</p>
                <h2 className="text-xl font-bold text-gray-900">{guest.first_name} {guest.last_name}</h2>
                <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                  <span className="font-semibold text-gray-700">Room {booking.room_number || "Unassigned"}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300" />
                  <span>{booking.room_type || "Standard"}</span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide border ${
                booking.status === "checked_in" 
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                  : "bg-blue-50 text-blue-700 border-blue-200"
              }`}>
                <CheckCircle2 className="w-4 h-4" />
                {booking.status_display || "Active"}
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
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Email</p>
                <p className="text-sm font-semibold text-gray-900">{guest.email || "No Email"}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Nationality
                </p>
                <p className="text-sm font-semibold text-gray-900">{guest.nationality || "Not Specified"}</p>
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
              {/* Room Charges */}
              {invoice.room_charges > 0 && (
                <div className="flex justify-between items-start pb-4 border-b border-gray-100">
                  <div>
                    <p className="text-sm font-bold text-gray-900">Room Accommodation</p>
                    <p className="text-xs text-gray-500 mt-0.5">{booking.nights || 1} Nights</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{formatMoney(invoice.room_charges)}</p>
                </div>
              )}

              {/* Service Charges */}
              {invoice.service_charges > 0 && (
                <div className="flex justify-between items-start pb-4 border-b border-gray-100">
                  <div>
                    <p className="text-sm font-bold text-gray-900">Room Service &amp; Extra Booked Services</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{formatMoney(invoice.service_charges)}</p>
                </div>
              )}

              {/* Detailed Invoice Items */}
              {booking.invoice_items?.map((item) => (
                <div key={item.id} className="flex justify-between items-start pb-4 border-b border-gray-100">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{item.invoice_item_name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{item.quantity} x {formatMoney(item.unit_price)}</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{formatMoney(item.total_price)}</p>
                </div>
              ))}

              {/* Financial Summary */}
              <div className="pt-2 space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <p className="text-gray-500 font-medium">Subtotal</p>
                  <p className="font-semibold text-gray-900">{formatMoney(invoice.subtotal)}</p>
                </div>
                {invoice.discount_amount > 0 && (
                  <div className="flex justify-between items-center text-sm text-rose-600">
                    <p className="font-medium">Discount ({invoice.discount_rate}%)</p>
                    <p className="font-semibold">-{formatMoney(invoice.discount_amount)}</p>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm">
                  <p className="text-gray-500 font-medium">Tax ({invoice.tax_rate}%)</p>
                  <p className="font-semibold text-gray-900">{formatMoney(invoice.tax_amount)}</p>
                </div>
                <div className="flex justify-between items-center text-sm font-semibold text-emerald-600">
                  <p>Paid Amount</p>
                  <p>{formatMoney(invoice.paid_amount)}</p>
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                  <p className="text-base font-bold text-gray-900">Total Invoice Amount</p>
                  <p className="text-xl font-bold text-gray-900">{formatMoney(invoice.total_amount)}</p>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-base font-bold text-gray-900">Balance Due</p>
                  <p className="text-2xl font-bold text-[#0052CC] tracking-tight">{formatMoney(invoice.balance_due)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ══ RIGHT ═══════════════════════════════════════════════════════ */}
        <div className="space-y-6">
          {/* Status Alert if Paid */}
          {invoice.status === "paid" ? (
            <div style={fadeUp(0.2)} className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-bold text-emerald-900">Fully Settled</h3>
              <p className="text-sm text-emerald-700">This invoice has been paid in full. No further action is required.</p>
            </div>
          ) : (
            <div style={fadeUp(0.2)} className="bg-white rounded-3xl border border-gray-200 shadow-lg p-6 sm:p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Complete Settlement</h3>

              {paymentSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Payment posted successfully!
                </div>
              )}

              {paymentError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-semibold flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  {paymentError}
                </div>
              )}

              <form onSubmit={handleProcessPayment} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 ml-1">Cardholder Name</label>
                  <input
                    type="text"
                    required
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC] transition-all shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5 ml-1">Card Number</label>
                  <div className="relative">
                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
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
                      required
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC] transition-all shadow-sm font-mono"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-gray-700 mb-1.5 ml-1">CVV</label>
                    <input
                      type="password"
                      required
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      placeholder="123"
                      maxLength={4}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 focus:border-[#0052CC] transition-all shadow-sm font-mono"
                    />
                  </div>
                </div>

                {/* Primary CTA Button */}
                <button
                  type="submit"
                  disabled={paymentLoading || invoice.balance_due <= 0}
                  className="w-full py-4 mt-4 rounded-xl bg-[#0052CC] hover:bg-[#0047b3] text-white font-bold text-base shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {paymentLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-5 h-5" />
                  )}
                  Process Payment of {formatMoney(invoice.balance_due)}
                </button>
              </form>

              <p className="text-center text-[11px] text-gray-400 mt-4 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Secure SSL Encrypted Checkout
              </p>
            </div>
          )}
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
            +{Math.round(invoice.total_amount)} Loyalty Pts
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">Created By</p>
          <p className="text-sm font-medium text-gray-700">{invoice.created_by_name || "System"}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">Feedback Status</p>
          <p className="text-sm font-medium text-emerald-600">Review Requested</p>
        </div>
      </div>
    </div>
  );
}
