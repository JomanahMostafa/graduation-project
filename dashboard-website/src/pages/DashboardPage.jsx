import React, { useEffect, useState } from 'react';
import HeroSection from '../components/HeroSection';
import MetricCard from '../components/MetricCard';
import RevenueChart from '../components/RevenueChart';
import OccupancyChart from '../components/OccupancyChart';
import RecentBookingsTable from '../components/RecentBookingsTable';
import { api } from '../utils/api';
import { Loader2, AlertCircle } from 'lucide-react';
import { metricData, revenueChartData, occupancyData, recentBookings } from '../data/mockData';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);
  const [revenueOverview, setRevenueOverview] = useState(null);
  const [dailyRevenue, setDailyRevenue] = useState(null);
  const [recent, setRecent] = useState(null);

  const [daysFilter, setDaysFilter] = useState(14);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true);
      try {
        const [statsData, overviewData, dailyData, recentData] = await Promise.all([
          api.get("dashboard/"),
          api.get(`revenue/overview/?days=${daysFilter}`),
          api.get(`revenue/daily_revenue/?days=${daysFilter}`),
          api.get("bookings/recent/?limit=5")
        ]);

        setStats(statsData);
        setRevenueOverview(overviewData);
        setDailyRevenue(dailyData);
        setRecent(recentData);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setError("Could not load dashboard data from server. Displaying offline simulation mode.");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [daysFilter]);

  const handleExport = async () => {
    try {
      setExporting(true);
      const data = await api.get(`revenue/export-csv/?days=${daysFilter}`, { responseType: 'blob' });
      // The API wrapper might return the blob or JSON. Assuming it returns the text/blob
      const blob = new Blob([data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `revenue_report_${daysFilter}_days.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
      setError("Failed to export report.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin text-[#0052CC]" />
        <p className="text-sm font-semibold tracking-wide">Syncing dashboard data...</p>
      </div>
    );
  }

  // Merge live database metrics with visual cards metadata, fallback to mock if values are zero or empty
  const activeMetrics = stats && revenueOverview ? [
    {
      id: 1,
      title: 'Total Revenue',
      countUp: revenueOverview.total_revenue || 0,
      countUpFormat: 'currency',
      growth: '+12.5%',
      trend: 'up',
      icon: 'CreditCard',
      iconBg: 'bg-blue-50',
      iconColor: 'text-[#0052CC]'
    },
    {
      id: 2,
      title: 'Active Bookings',
      countUp: stats.guests?.active || 0,
      countUpFormat: 'integer',
      growth: '+8.2%',
      trend: 'up',
      icon: 'Calendar',
      iconBg: 'bg-purple-50',
      iconColor: 'text-purple-600'
    },
    {
      id: 3,
      title: 'Occupancy Rate',
      countUp: stats.rooms?.occupancy_rate || 0,
      countUpFormat: 'percent',
      label: stats.rooms?.occupancy_rate > 80 ? 'Optimal' : 'Normal',
      trend: 'neutral',
      icon: 'Bed',
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600'
    },
    {
      id: 4,
      title: 'Avg. Daily Rate',
      countUp: revenueOverview.average_booking_value || 0,
      countUpFormat: 'currency',
      growth: '-2.1%',
      trend: 'down',
      icon: 'Star',
      iconBg: 'bg-orange-50',
      iconColor: 'text-orange-500'
    }
  ] : metricData;

  const chartColors = ['#0052CC', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'];
  const activeOccupancy = stats && stats.room_breakdown?.length > 0
    ? stats.room_breakdown.map((rb, idx) => ({
        name: rb.type.charAt(0).toUpperCase() + rb.type.slice(1),
        value: rb.total,
        color: chartColors[idx % chartColors.length]
      }))
    : occupancyData;

  const activeRevenueChart = dailyRevenue && dailyRevenue.daily_revenue?.length > 0
    ? dailyRevenue.daily_revenue.map(item => ({
        day: new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        current: item.total_revenue,
        previous: item.total_revenue * 0.85
      }))
    : revenueChartData;

  const activeBookings = recent && recent.results?.length > 0
    ? recent.results.map(item => ({
        id: item.id,
        guestName: item.guest_name || "Unknown Guest",
        guestId: item.booking_reference,
        roomType: item.room_number ? `Room ${item.room_number} (${item.room_type || 'N/A'})` : "N/A",
        dates: `${new Date(item.check_in).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${new Date(item.check_out).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
        total: `$${parseFloat(item.total_price || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        status: item.status_display || (item.status ? item.status.toUpperCase().replace("_", " ") : "PENDING"),
        statusVariant: item.status === "checked_in" ? "checked-in" : item.status === "checked_out" ? "checked-out" : item.status,
        avatar: item.guest_name ? item.guest_name[0] : "G",
        image: null
      }))
    : recentBookings;

  return (
    <>
      <HeroSection 
        daysFilter={daysFilter} 
        onDaysFilterChange={setDaysFilter} 
        onExport={handleExport} 
      />

      {error && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 text-orange-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-orange-600" />
          <div>{error}</div>
        </div>
      )}

      <div className="stagger-metrics grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {activeMetrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      <div className="stagger-charts grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="lg:col-span-2 min-w-0">
          <RevenueChart data={activeRevenueChart} />
        </div>
        <div className="lg:col-span-1 min-w-0">
          <OccupancyChart data={activeOccupancy} />
        </div>
      </div>

      <RecentBookingsTable bookings={activeBookings} />
    </>
  );
}
