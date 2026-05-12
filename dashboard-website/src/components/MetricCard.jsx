import React from 'react';
import { CreditCard, Calendar, Bed, Star } from 'lucide-react';
import { useCountUp } from '../hooks/useCountUp';

const iconMap = {
  CreditCard,
  Calendar,
  Bed,
  Star
};

function formatAnimatedValue(metric, animated) {
  if (metric.countUpFormat === 'currency') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(animated);
  }
  if (metric.countUpFormat === 'percent') {
    return `${animated.toFixed(1)}%`;
  }
  return new Intl.NumberFormat('en-US').format(Math.round(animated));
}

export default function MetricCard({ metric }) {
  const IconComponent = iconMap[metric.icon];
  const isPositiveTrend = metric.trend === 'up';
  const isNeutralTrend = metric.trend === 'neutral';
  const decimals =
    metric.countUpFormat === 'percent'
      ? 1
      : metric.countUpFormat === 'currency' && metric.countUp % 1 !== 0
        ? 1
        : metric.countUpFormat === 'currency'
          ? 0
          : 0;

  const animated = useCountUp(metric.countUp, 1500, decimals, true);
  const display = formatAnimatedValue(metric, animated);

  return (
    <div className="metric-card-enter bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100/80 hover:shadow-md transition-shadow duration-300">
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className={`${metric.iconBg} p-3 rounded-xl`}>
          {IconComponent && <IconComponent className={`${metric.iconColor} w-6 h-6`} strokeWidth={2} />}
        </div>
        {!isNeutralTrend && (
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
              isPositiveTrend ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
            }`}
          >
            {metric.growth}
          </span>
        )}
        {isNeutralTrend && (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
            {metric.label}
          </span>
        )}
      </div>

      <h3 className="text-gray-500 text-sm font-medium mb-1">{metric.title}</h3>
      <p className="text-gray-900 text-2xl sm:text-3xl font-bold tabular-nums tracking-tight">{display}</p>
    </div>
  );
}
