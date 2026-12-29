import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, CheckCircle2, Clock, TrendingUp, Users } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/admin/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatWaitTime } from '../../utils/formatters';

export const AdminAnalyticsPage = () => {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAnalytics()
      .then((res) => setData(res))
      .catch((err) => toast.error(err.message || 'Could not load analytics.'))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <LoadingSpinner fullScreen label="Generating clinic analytics..." />;
  if (!data?.summary) return null;

  const { summary, dailyStats = [], statusDistribution = [], hourlyLoad = [], serviceBreakdown = [] } = data;

  return (
    <div className="space-y-7 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
          Analytics &amp; Performance
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          7-day operational insights for <strong>{data.clinic?.name}</strong>
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="7-Day Total Tokens"
          value={summary.totalTokens}
          subtitle={`Peak hour: ${summary.peakHour}`}
          icon={Users}
          accent="navy"
        />
        <StatCard
          title="Completion Rate"
          value={`${summary.completionRate}%`}
          subtitle={`${summary.completed} completed visits`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Avg. Wait Time"
          value={formatWaitTime(summary.avgWaitMinutes)}
          subtitle="Across past 7 days"
          icon={Clock}
          accent="teal"
        />
        <StatCard
          title="Cancelled / Skipped"
          value={summary.cancelled + summary.skipped}
          subtitle={`${summary.cancelled} cancelled • ${summary.skipped} skipped`}
          icon={Activity}
          accent="amber"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Patient Statistics */}
        <div className="lg:col-span-2 card-surface p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-navy-900">Daily Patient Statistics</h2>
              <p className="text-xs text-slate-500">Completed vs. cancelled tokens per day</p>
            </div>
            <TrendingUp className="w-5 h-5 text-teal-600" />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyStats} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 24px rgba(11,31,58,0.1)',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="completed" name="Completed" fill="#0D9488" radius={[6, 6, 0, 0]} />
                <Bar dataKey="cancelled" name="Cancelled" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="skipped" name="Skipped" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Donut */}
        <div className="card-surface p-6">
          <h2 className="text-lg font-bold text-navy-900">Token Outcomes</h2>
          <p className="text-xs text-slate-500 mb-4">7-day distribution breakdown</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={4}
                >
                  {statusDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {statusDistribution.map((entry) => (
              <div key={entry.name} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-navy-800">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}
                </span>
                <span className="font-bold text-navy-900">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Avg Wait Time Trend */}
        <div className="card-surface p-6">
          <h2 className="text-lg font-bold text-navy-900">Average Waiting Time Trend</h2>
          <p className="text-xs text-slate-500 mb-5">Minutes from booking to consultation</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyStats} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="waitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} unit="m" />
                <Tooltip
                  formatter={(v) => [`${v} min`, 'Avg. Wait']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="avgWaitMinutes"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  fill="url(#waitGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Peak Hours */}
        <div className="card-surface p-6">
          <h2 className="text-lg font-bold text-navy-900">Average Hourly Patient Load</h2>
          <p className="text-xs text-slate-500 mb-5">Identify busy periods for staffing</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyLoad} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="patients" name="Avg. Patients" fill="#0B1F3A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Today's Service Breakdown */}
      {serviceBreakdown.length > 0 && (
        <div className="card-surface p-6">
          <h2 className="text-lg font-bold text-navy-900 mb-4">Today&apos;s Demand by Doctor / Service</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {serviceBreakdown.map((item) => (
              <div
                key={item.name}
                className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
              >
                <span className="text-sm font-semibold text-navy-800 truncate pr-2">
                  {item.name}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-xs font-extrabold shrink-0">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnalyticsPage;
