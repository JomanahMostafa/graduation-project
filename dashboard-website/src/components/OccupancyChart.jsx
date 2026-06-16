import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-2 rounded-lg shadow-lg border border-gray-200">
        <p className="text-sm font-semibold text-gray-900">{payload[0].name}</p>
        <p className="text-sm text-gray-600">{payload[0].value} rooms</p>
      </div>
    );
  }
  return null;
};

export default function OccupancyChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100/80 flex flex-col min-h-[300px] sm:h-[340px] lg:h-[380px]">
      <div className="mb-2 shrink-0">
        <h2 className="text-gray-900 font-bold text-base sm:text-lg">Occupancy Status</h2>
        <p className="text-gray-500 text-xs sm:text-sm">Capacity by Room Type</p>
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-center min-h-0 py-2">
        <div className="relative w-full h-[200px] sm:h-[220px] max-w-[280px] mx-auto shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius="58%"
                outerRadius="82%"
                paddingAngle={2}
                dataKey="value"
                stroke="none"
                isAnimationActive
                animationBegin={200}
                animationDuration={1100}
                animationEasing="ease-out"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-1">
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 tabular-nums leading-none">{total}</p>
            <p className="text-[10px] font-semibold tracking-widest text-gray-500 mt-1.5 uppercase">Total Rooms</p>
          </div>
        </div>

        <ul className="w-full max-w-xs mt-3 sm:mt-4 space-y-2 sm:space-y-2.5 pt-2 border-t border-gray-100 shrink overflow-y-auto custom-scrollbar min-h-[60px] pb-2">
          {data.map((item) => (
            <li key={item.name} className="flex items-center justify-between text-xs sm:text-sm gap-2">
              <span className="flex items-center gap-2 text-gray-600 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="font-semibold text-gray-900 tabular-nums shrink-0">{item.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
