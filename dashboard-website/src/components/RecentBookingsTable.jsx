import React from 'react';
import { MoreVertical } from 'lucide-react';

const statusClass = {
  'checked-in': 'bg-emerald-50 text-emerald-800 border border-emerald-100',
  pending: 'bg-sky-50 text-sky-700 border border-sky-100',
  vip: 'bg-purple-50 text-purple-800 border border-purple-100',
  cancelled: 'bg-red-50 text-red-700 border border-red-100'
};

export default function RecentBookingsTable({ bookings }) {
  return (
    <div className="table-card-enter bg-white rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 sm:p-6 border-b border-gray-100">
        <h2 className="text-gray-900 font-bold text-base sm:text-lg">Recent Bookings</h2>
        <a
          href="#bookings"
          className="text-[#0052CC] hover:text-[#0047b3] text-sm font-semibold transition-colors duration-200 shrink-0 self-start sm:self-auto"
        >
          View All Bookings -&gt;
        </a>
      </div>

      <div className="overflow-x-auto -mx-px">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-gray-100 bg-[#FAFBFC]">
              <th className="px-3 sm:px-6 py-3 text-left">
                <span className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Guest</span>
              </th>
              <th className="px-3 sm:px-6 py-3 text-left">
                <span className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Room Type</span>
              </th>
              <th className="px-3 sm:px-6 py-3 text-left">
                <span className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Dates</span>
              </th>
              <th className="px-3 sm:px-6 py-3 text-left">
                <span className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Total</span>
              </th>
              <th className="px-3 sm:px-6 py-3 text-left">
                <span className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Status</span>
              </th>
              <th className="px-3 sm:px-6 py-3 text-center">
                <span className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Action</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr
                key={booking.id}
                className="booking-row border-b border-gray-100 last:border-0 bg-white transition-all duration-200"
              >
                <td className="px-3 sm:px-6 py-3 sm:py-4">
                  <div className="flex items-center gap-3">
                    {booking.image ? (
                      <img
                        src={booking.image}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover shadow-sm ring-1 ring-gray-100"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-200 to-gray-400 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-sm">
                        {booking.avatar}
                      </div>
                    )}
                    <div>
                      <p className="text-gray-900 text-sm font-semibold">{booking.guestName}</p>
                      <p className="text-gray-500 text-xs">{booking.guestId}</p>
                    </div>
                  </div>
                </td>

                <td className="px-3 sm:px-6 py-3 sm:py-4">
                  <p className="text-gray-900 text-sm font-medium">{booking.roomType}</p>
                </td>

                <td className="px-3 sm:px-6 py-3 sm:py-4">
                  <p className="text-gray-600 text-sm">{booking.dates}</p>
                </td>

                <td className="px-3 sm:px-6 py-3 sm:py-4">
                  <p className="text-gray-900 text-sm font-semibold tabular-nums">{booking.total}</p>
                </td>

                <td className="px-3 sm:px-6 py-3 sm:py-4">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${statusClass[booking.statusVariant]}`}
                  >
                    {booking.status}
                  </span>
                </td>

                <td className="px-6 py-4 text-center">
                  <button
                    type="button"
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 active:scale-95 inline-flex"
                    aria-label="Row actions"
                  >
                    <MoreVertical className="w-4 h-4 text-gray-400" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
