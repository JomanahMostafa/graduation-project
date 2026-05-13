import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

function CustomTooltip({ active, payload }) {
  if (active && payload?.length) {
    const p = payload[0];
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
        <p className="text-sm font-semibold text-gray-900">{p.name}</p>
        <p className="text-sm text-gray-600">${Number(p.value).toLocaleString()}</p>
      </div>
    );
  }
  return null;
}

export default function RevenueSourceDonut({ data, centerLabel = "RETENTION", centerValue = "78%" }) {
  return (
    <div className="flex min-h-[280px] flex-col rounded-2xl border border-gray-100/80 bg-white p-4 shadow-sm sm:min-h-[300px] sm:p-6 lg:h-[380px]">
      <div className="mb-2 shrink-0">
        <h2 className="text-base font-bold text-gray-900 sm:text-lg">Revenue by Source</h2>
        <p className="text-xs text-gray-500 sm:text-sm">Booking channel mix</p>
      </div>
      <div className="relative flex flex-1 flex-col items-center justify-center py-2 min-h-0">
        <div className="relative mx-auto h-[180px] w-full max-w-[240px] shrink-0 sm:h-[200px] sm:max-w-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius="62%"
                outerRadius="88%"
                paddingAngle={2}
                dataKey="value"
                stroke="none"
                animationDuration={900}
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-2xl font-bold tabular-nums text-gray-900 sm:text-3xl">{centerValue}</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-gray-500">{centerLabel}</p>
          </div>
        </div>
        <ul className="mt-3 w-full max-w-xs space-y-2 border-t border-gray-100 pt-3 shrink-0">
          {data.map((item) => (
            <li key={item.name} className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="flex min-w-0 items-center gap-2 text-gray-600">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-gray-900">
                ${item.value.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
