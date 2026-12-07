import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CreditCard, RotateCcw, Wallet } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  formatDateIN,
  formatINR,
  StatusBadge,
  TableSkeleton,
} from '../../components/admin/AdminUI';

export const FinancePage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'financials'],
    queryFn: () => adminApi.listFinancials(),
  });

  if (isLoading || !data) return <TableSkeleton rows={7} />;

  const { summary, payments, refunds, overdueBookings } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Payments, Receivables &amp; Financial Ledger
        </h1>
        <p className="text-xs text-slate-500">
          Decimal-accurate INR accounting across UPI, NEFT/RTGS, Card, Cash, Verified Gateways, and Refunds.
        </p>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Gross Collected Revenue</span>
            <CreditCard className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {formatINR(summary.completedRevenueINR)}
          </div>
          <div className="mt-1 text-[11px] text-emerald-700">
            Net after refunds: {formatINR(summary.netRevenueINR)}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Pending Receivables</span>
            <Wallet className="h-4 w-4 text-amber-700" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-amber-800">
            {formatINR(summary.pendingReceivablesINR)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Across active bookings</div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Overdue Balances</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-rose-700">
            {formatINR(summary.overdueAmountINR)}
          </div>
          <div className="mt-1 text-[11px] text-rose-600">
            {summary.overdueCount} booking(s) past deadline
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Processed Refunds</span>
            <RotateCcw className="h-4 w-4 text-purple-600" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {formatINR(summary.totalRefundedINR)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">{refunds.length} refund record(s)</div>
        </div>
      </div>

      {/* Overdue Alert Strip */}
      {overdueBookings.length > 0 && (
        <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-rose-800">
            Overdue Balance Alerts
          </h2>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {overdueBookings.map((b: any) => (
              <Link
                key={b.id}
                to={`/admin/bookings/${b.id}`}
                className="flex items-center justify-between rounded border border-rose-200 bg-white px-3 py-2 text-xs hover:bg-rose-50"
              >
                <div>
                  <span className="font-semibold text-slate-900">{b.bookingCode}</span>
                  <span className="ml-2 text-slate-600">{b.destinationName}</span>
                </div>
                <span className="font-bold tabular-nums text-rose-700">
                  Due: {formatINR(b.balanceAmountINR)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Payment Ledger Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">Complete Payment Transactions Ledger</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Receipt #</th>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Type &amp; Method</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p: any) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{p.paymentCode}</td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/admin/bookings/${p.booking.id}`}
                      className="font-medium text-forest hover:underline"
                    >
                      {p.booking.bookingCode}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{p.customer.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDateIN(p.paidAt)}</td>
                  <td className="px-4 py-3">
                    {p.paymentKind} · <strong>{p.paymentMethod}</strong>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{p.transactionReference || '—'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={p.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900">
                    {formatINR(p.amountINR)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund Ledger */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">Refund Register</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Refund #</th>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {refunds.map((r: any) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-semibold">{r.refundCode}</td>
                  <td className="px-4 py-3">{r.booking.bookingCode}</td>
                  <td className="px-4 py-3 text-slate-600">{r.reason}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={r.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-purple-700">
                    {formatINR(r.amountINR)}
                  </td>
                </tr>
              ))}
              {!refunds.length && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400">
                    No refunds recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinancePage;
