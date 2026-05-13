import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { useMediaQuery } from '../hooks/useMediaQuery';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const cur = payload.find((p) => p.dataKey === 'current');
    const prev = payload.find((p) => p.dataKey === 'previous');
    return (
      <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200 max-w-[90vw]">
        {cur && (
          <p className="text-sm font-semibold text-[#0052CC]">
            Current: ${Number(cur.value).toLocaleString()}
          </p>
        )}
        {prev && (
          <p className="text-sm text-sky-600">Previous: ${Number(prev.value).toLocaleString()}</p>
        )}
      </div>
    );
  }
  return null;
};

export default function RevenueChart({
  data,
  title = 'Revenue Trends',
  subtitle = 'Net revenue growth over the last 14 days',
}) {
  const isSm = useMediaQuery('(min-width: 640px)');
  const isMd = useMediaQuery('(min-width: 768px)');

  const xTick = { fontSize: isSm ? 11 : 9, fill: '#94a3b8' };
  const yTick = { fontSize: isSm ? 11 : 10, fill: '#94a3b8' };
  const chartMargin = { top: 8, right: isSm ? 12 : 4, left: 0, bottom: isMd ? 0 : 8 };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100/80 min-h-[280px] h-[300px] sm:h-[340px] lg:h-[380px]">
      <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-gray-900 font-bold text-base sm:text-lg">{title}</h2>
          <p className="text-gray-500 text-xs sm:text-sm leading-snug">{subtitle}</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="72%">
        <BarChart
          data={data}
          margin={chartMargin}
          barGap={isSm ? 4 : 2}
          barCategoryGap={isSm ? '18%' : '12%'}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
          <XAxis
            dataKey="day"
            tick={xTick}
            axisLine={false}
            tickLine={false}
            interval={isMd ? 0 : 2}
            angle={isMd ? 0 : -35}
            textAnchor={isMd ? 'middle' : 'end'}
            height={isMd ? 30 : 52}
          />
          <YAxis
            width={isSm ? 44 : 40}
            tick={yTick}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v / 1000}k`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0, 82, 204, 0.04)' }} />
          <Legend
            verticalAlign="top"
            align={isSm ? 'right' : 'center'}
            wrapperStyle={{ paddingBottom: isSm ? 8 : 4, fontSize: 11 }}
            formatter={(value) => (
              <span className="text-xs text-gray-600 font-medium">{value}</span>
            )}
          />
          <Bar
            name="Current"
            dataKey="current"
            fill="#0052CC"
            radius={[6, 6, 0, 0]}
            maxBarSize={isSm ? 28 : 20}
            animationDuration={1200}
            animationEasing="ease-out"
          />
          <Bar
            name="Previous"
            dataKey="previous"
            fill="#93C5FD"
            radius={[6, 6, 0, 0]}
            maxBarSize={isSm ? 28 : 20}
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
