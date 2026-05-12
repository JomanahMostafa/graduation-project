import React from 'react';
import HeroSection from '../components/HeroSection';
import MetricCard from '../components/MetricCard';
import RevenueChart from '../components/RevenueChart';
import OccupancyChart from '../components/OccupancyChart';
import RecentBookingsTable from '../components/RecentBookingsTable';
import { metricData, revenueChartData, occupancyData, recentBookings } from '../data/mockData';

export default function DashboardPage() {
  return (
    <>
      <HeroSection />

      <div className="stagger-metrics grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {metricData.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      <div className="stagger-charts grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="lg:col-span-2 min-w-0">
          <RevenueChart data={revenueChartData} />
        </div>
        <div className="lg:col-span-1 min-w-0">
          <OccupancyChart data={occupancyData} />
        </div>
      </div>

      <RecentBookingsTable bookings={recentBookings} />
    </>
  );
}
