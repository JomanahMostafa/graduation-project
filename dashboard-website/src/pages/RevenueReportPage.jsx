import React, { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Filter,
  Search,
  DollarSign,
  BedDouble,
  Sparkles,
  Receipt,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import RevenueChart from "../components/RevenueChart";
import RevenueSourceDonut from "../components/RevenueSourceDonut";
import {
  revenueReportMetrics,
  revenueReportChartData,
  revenueBySource,
  dailyRevenueRows,
} from "../data/revenueReportData";

const iconMap = {
  DollarSign,
  BedDouble,
  Sparkles,
  Receipt,
};

function formatMoney(n) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

export default function RevenueReportPage() {
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const total = 31;
  const totalPages = Math.ceil(total / pageSize);
  const slice = dailyRevenueRows;

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Revenue Report</h1>
        <p className="mt-1 text-sm text-gray-500 sm:text-base">
          Track performance, sources, and daily settlement across the property.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-6">
        {revenueReportMetrics.map((m) => {
          const Icon = iconMap[m.icon] || DollarSign;
          const up = m.trend === "up";
          return (
            <div
              key={m.id}
              className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6"
            >
              <div className="mb-4 flex items-start justify-between gap-2">
                <div className={`rounded-xl p-3 ${m.iconBg}`}>
                  <Icon className={`h-6 w-6 ${m.iconColor}`} strokeWidth={2} />
                </div>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${
                    up ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                  }`}
                >
                  {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                  {m.change}
                </span>
              </div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-gray-500">{m.title}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900 sm:text-3xl">
                {m.format === "currency" ? formatMoney(m.value) : m.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <RevenueChart
            data={revenueReportChartData}
            title="Revenue over time"
            subtitle="Current period vs previous — daily net"
          />
        </div>
        <div className="min-w-0 lg:col-span-1">
          <RevenueSourceDonut data={revenueBySource} centerLabel="Retention" centerValue="78%" />
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-gray-900">Daily revenue breakdown</h2>
            <p className="text-sm text-gray-500">Room, service, taxes, and verification status</p>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              className="inline-flex rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50"
              aria-label="Filter"
            >
              <Filter className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="inline-flex rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 hidden min-w-0 overflow-x-auto md:block">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-gray-100 bg-[#F8F9FB] text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Room revenue</th>
                <th className="px-4 py-3">Service revenue</th>
                <th className="px-4 py-3">Taxes</th>
                <th className="px-4 py-3 text-[#0052CC]">Total daily</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {slice.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50/80">
                  <td className="px-4 py-3 font-medium text-gray-900">{row.date}</td>
                  <td className="px-4 py-3 text-gray-700">{row.room}</td>
                  <td className="px-4 py-3 text-gray-700">{row.service}</td>
                  <td className="px-4 py-3 text-gray-700">{row.taxes}</td>
                  <td className="px-4 py-3 font-semibold text-[#0052CC]">{row.total}</td>
                  <td className="px-4 py-3">
                    {row.status === "verified" ? (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-800">
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-3 md:hidden">
          {slice.map((row, idx) => (
            <div key={idx} className="rounded-xl border border-gray-100 bg-[#F8F9FB]/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-gray-900">{row.date}</p>
                {row.status === "verified" ? (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                    Verified
                  </span>
                ) : (
                  <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-800">
                    Pending
                  </span>
                )}
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:text-sm">
                <div>
                  <dt className="text-gray-500">Room</dt>
                  <dd className="font-medium text-gray-900">{row.room}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Service</dt>
                  <dd className="font-medium text-gray-900">{row.service}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Taxes</dt>
                  <dd className="font-medium text-gray-900">{row.taxes}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Total</dt>
                  <dd className="font-semibold text-[#0052CC]">{row.total}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500 sm:text-sm">
            Showing {slice.length} of {total} days
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex rounded-xl border border-gray-200 bg-white p-2 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Previous"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex rounded-xl border border-gray-200 bg-white p-2 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Next"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
