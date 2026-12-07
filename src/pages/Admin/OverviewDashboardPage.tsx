import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Compass,
  CreditCard,
  Inbox,
  PlaneTakeoff,
  Plus,
  Users,
  XCircle,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  formatDateIN,
  formatDateTimeIN,
  formatINR,
  StatusBadge,
  TableSkeleton,
} from '../../components/admin/AdminUI';

const CHART_COLORS = ['#162A22', '#9E6B4B', '#2D6A4F', '#4A7C59', '#D97706', '#64748B'];

export const OverviewDashboardPage: React.FC = () => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'dashboard', fromDate, toDate],
    queryFn: () => adminApi.getDashboard({ from: fromDate || undefined, to: toDate || undefined }),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-72 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white" />
          ))}
        </div>
        <TableSkeleton rows={6} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        Failed to load dashboard metrics: {error instanceof Error ? error.message : 'Unknown error'}
      </div>
    );
  }

  const { stats, charts, widgets } = data;

  const statCards = [
    { label: 'Total Revenue', value: formatINR(stats.totalRevenueINR), sub: `Monthly: ${formatINR(stats.monthlyRevenueINR)}`, icon: CreditCard, tone: 'text-emerald-700 bg-emerald-50' },
    { label: 'Monthly Revenue', value: formatINR(stats.monthlyRevenueINR), sub: 'Collected this month', icon: CreditCard, tone: 'text-forest bg-emerald-50' },
    { label: 'Outstanding Balances', value: formatINR(stats.outstandingBalancesINR), sub: `${stats.pendingPaymentsCount} booking(s) pending`, icon: AlertTriangle, tone: 'text-amber-700 bg-amber-50' },
    { label: 'Total Bookings', value: stats.totalBookings, sub: `${stats.confirmedBookings} confirmed · ${stats.cancelledBookings} cancelled`, icon: Briefcase, tone: 'text-indigo-700 bg-indigo-50' },
    { label: 'Confirmed Bookings', value: stats.confirmedBookings, sub: `${stats.upcomingTrips} upcoming departures`, icon: CheckCircle2, tone: 'text-emerald-700 bg-emerald-50' },
    { label: 'Upcoming Trips', value: stats.upcomingTrips, sub: 'Confirmed future departures', icon: PlaneTakeoff, tone: 'text-sky-700 bg-sky-50' },
    { label: 'Total Enquiries', value: stats.totalEnquiries, sub: `${stats.newLeads} new · ${stats.activeLeads} active in pipeline`, icon: Inbox, tone: 'text-violet-700 bg-violet-50' },
    { label: 'New & Active Leads', value: `${stats.newLeads} / ${stats.activeLeads}`, sub: 'New vs Active pipeline leads', icon: Compass, tone: 'text-amber-800 bg-amber-50' },
    { label: 'Total Customers', value: stats.totalCustomers, sub: 'Verified CRM directory', icon: Users, tone: 'text-teal-700 bg-teal-50' },
    { label: 'Pending Payments', value: stats.pendingPaymentsCount, sub: 'Awaiting installment/balance', icon: CalendarClock, tone: 'text-orange-700 bg-orange-50' },
    { label: 'Cancelled Bookings', value: stats.cancelledBookings, sub: 'Tracked with audit trail', icon: XCircle, tone: 'text-rose-700 bg-rose-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            MusafirWay Executive Operations Dashboard
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Every Journey Has a Story. · Real-time PostgreSQL intelligence across CRM enquiries, bookings, revenue, and departures.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="Filter from date"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="Filter to date"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          />
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate('');
                setToDate('');
              }}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
            >
              Reset
            </button>
          )}
          <Link
            to="/admin/leads"
            className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-light"
          >
            <Plus className="h-3.5 w-3.5" /> Manage Leads
          </Link>
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Briefcase className="h-3.5 w-3.5" /> New Booking
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
        {statCards.slice(0, 8).map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <span className={`rounded-md p-1.5 ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2.5 text-2xl font-bold tabular-nums tracking-tight text-slate-900">
                {card.value}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Secondary KPI strip */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        {statCards.slice(8).map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm"
            >
              <div>
                <div className="text-xs font-medium text-slate-500">{card.label}</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                  {card.value}
                </div>
                <div className="text-[11px] text-slate-400">{card.sub}</div>
              </div>
              <span className={`rounded-md p-2 ${card.tone}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1: Monthly Revenue & Booking Trends */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Monthly Collected Revenue (INR)</h2>
              <p className="text-xs text-slate-500">Verified completed payments across trailing 6 months</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyTrends}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#162A22" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#162A22" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(val: any) => formatINR(Number(val))} />
                <Area
                  type="monotone"
                  dataKey="revenueINR"
                  name="Revenue"
                  stroke="#162A22"
                  strokeWidth={2}
                  fill="url(#revFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Enquiry Conversion Funnel</h2>
            <p className="text-xs text-slate-500">Active CRM pipeline stage distribution</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.conversionFunnel} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="stage" type="category" width={96} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" name="Leads" fill="#9E6B4B" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Booking Trends, Booking Status, Lead Sources & Top Destinations */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Enquiries vs Bookings Trend</h2>
          <p className="mb-3 text-xs text-slate-500">Monthly volume comparison</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="enquiries" name="Enquiries" fill="#9E6B4B" radius={[3, 3, 0, 0]} />
                <Bar dataKey="bookings" name="Bookings" fill="#162A22" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Booking Status Distribution</h2>
          <p className="mb-3 text-xs text-slate-500">Current reservation portfolio</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.bookingStatusDistribution}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={42}
                  outerRadius={72}
                  paddingAngle={3}
                >
                  {charts.bookingStatusDistribution.map((_: any, i: number) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Popular Destinations &amp; Sources</h2>
          <p className="mb-3 text-xs text-slate-500">Top revenue destinations &amp; lead channels</p>
          <div className="space-y-2.5">
            {charts.popularDestinations.slice(0, 4).map((d: any) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-medium text-slate-800">{d.name}</span>
                  <span className="ml-1.5 text-[11px] text-slate-400">
                    ({d.bookings} bk · {d.enquiries} enq)
                  </span>
                </div>
                <span className="font-semibold tabular-nums text-slate-900">
                  {formatINR(d.revenueINR)}
                </span>
              </div>
            ))}
            <div className="border-t border-slate-100 pt-2">
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Lead Acquisition Sources
              </div>
              <div className="flex flex-wrap gap-1.5">
                {charts.leadSources.map((s: any) => (
                  <span
                    key={s.source}
                    className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                  >
                    {s.source}: <strong>{s.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Widgets: Today's & Overdue Follow-ups + Upcoming Departures */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Overdue &amp; Today&apos;s Follow-Ups
            </h2>
            <Link to="/admin/follow-ups" className="text-xs font-medium text-forest hover:underline">
              View all →
            </Link>
          </div>

          <div className="mt-3 space-y-2.5">
            {widgets.overdueFollowUps.map((f: any) => (
              <div
                key={f.id}
                className="rounded-md border border-rose-200 bg-rose-50/60 p-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-rose-900">{f.title}</span>
                  <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                    OVERDUE
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-rose-700">
                  {f.lead?.fullName || f.customer?.fullName} · Assigned: {f.assignedTo?.fullName}
                </div>
              </div>
            ))}
            {widgets.todaysFollowUps.map((f: any) => (
              <div
                key={f.id}
                className="rounded-md border border-amber-200 bg-amber-50/50 p-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{f.title}</span>
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    TODAY
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-600">
                  {f.lead?.fullName || f.customer?.fullName} · {f.channel}
                </div>
              </div>
            ))}
            {!widgets.overdueFollowUps.length && !widgets.todaysFollowUps.length && (
              <p className="py-6 text-center text-xs text-slate-400">
                No overdue or scheduled follow-ups for today.
              </p>
            )}
          </div>
        </div>

        {/* Upcoming Departures */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Upcoming Departures</h2>
            <Link to="/admin/operations" className="text-xs font-medium text-forest hover:underline">
              Operations →
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {widgets.upcomingDepartures.map((dep: any) => {
              const pct = Math.min(100, Math.round((dep.bookedSeats / dep.capacity) * 100));
              return (
                <div key={dep.id} className="rounded-md border border-slate-100 bg-slate-50/70 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">{dep.departureCode}</span>
                    <StatusBadge value={dep.status} />
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-700">{dep.title}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{formatDateIN(dep.startDate)}</span>
                    <span>
                      {dep.bookedSeats}/{dep.capacity} seats
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full bg-forest" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Audit Activity</h2>
            <Link to="/admin/activity" className="text-xs font-medium text-forest hover:underline">
              Full log →
            </Link>
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {widgets.recentActivities.slice(0, 6).map((act: any) => (
              <div key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-xs text-slate-800">{act.summary}</p>
                <div className="mt-0.5 text-[10px] text-slate-400">
                  {act.actor?.fullName || 'Public Website'} · {formatDateTimeIN(act.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Tables: Recent Enquiries & Recent Bookings */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">Recent CRM Enquiries</h2>
            <Link
              to="/admin/leads"
              className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline"
            >
              Open CRM <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Lead</th>
                  <th className="px-4 py-2.5">Destination</th>
                  <th className="px-4 py-2.5">Stage</th>
                  <th className="px-4 py-2.5">Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {widgets.recentEnquiries.map((l: any) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5">
                      <Link
                        to={`/admin/leads/${l.id}`}
                        className="font-semibold text-slate-900 hover:text-forest"
                      >
                        {l.fullName}
                      </Link>
                      <div className="text-[11px] text-slate-400">{l.leadCode}</div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">{l.destinationName}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge value={l.status} />
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{l.assignedTo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">Recent Bookings</h2>
            <Link
              to="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline"
            >
              All Bookings <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Booking</th>
                  <th className="px-4 py-2.5">Amount</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {widgets.recentBookings.map((b: any) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5">
                      <Link
                        to={`/admin/bookings/${b.id}`}
                        className="font-semibold text-slate-900 hover:text-forest"
                      >
                        {b.bookingCode}
                      </Link>
                      <div className="text-[11px] text-slate-500">{b.customerName}</div>
                    </td>
                    <td className="px-4 py-2.5 font-semibold tabular-nums text-slate-900">
                      {formatINR(b.totalAmountINR)}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge value={b.bookingStatus} />
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge value={b.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewDashboardPage;
