import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpDown, Download, Printer } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { formatINR, TableSkeleton } from '../../components/admin/AdminUI';

const REPORT_TYPES = [
  { id: 'enquiries', label: '1. Enquiry / Lead Report' },
  { id: 'conversion', label: '2. Lead Conversion Funnel Report' },
  { id: 'employeePerformance', label: '3. Employee Performance Report' },
  { id: 'bookings', label: '4. Booking Register Report' },
  { id: 'revenue', label: '5. Verified Revenue Ledger' },
  { id: 'pendingPayments', label: '6. Pending & Overdue Payment Report' },
  { id: 'destinationPerformance', label: '7. Destination Performance Report' },
  { id: 'packagePerformance', label: '8. Package Popularity Report' },
  { id: 'cancelledBookings', label: '9. Cancellation & Refund Report' },
  { id: 'monthlyFinancial', label: '10. Monthly Financial Summary' },
  { id: 'customerGrowth', label: '11. Customer Growth & Retention Report' },
];

export const ReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState('enquiries');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'reports', from, to],
    queryFn: () => adminApi.getReports({ from: from || undefined, to: to || undefined }),
  });

  const rows: Record<string, unknown>[] = data?.[reportType] || [];
  const columns = rows.length > 0 ? Object.keys(rows[0]).filter((c) => c !== 'id') : [];

  const sortedRows = useMemo(() => {
    if (!sortCol) return rows;
    return [...rows].sort((a, b) => {
      const va = a[sortCol];
      const vb = b[sortCol];
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortDir === 'asc' ? va - vb : vb - va;
      }
      return sortDir === 'asc'
        ? String(va ?? '').localeCompare(String(vb ?? ''))
        : String(vb ?? '').localeCompare(String(va ?? ''));
    });
  }, [rows, sortCol, sortDir]);

  const activeTitle =
    REPORT_TYPES.find((r) => r.id === reportType)?.label || 'Analytical Report';

  const handleExportCsv = () => {
    if (sortedRows.length === 0) return;
    const header = columns.join(',');
    const body = sortedRows
      .map((row) =>
        columns
          .map((c) => `"${String(row[c] ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `musafirway-${reportType}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderCell = (col: string, val: unknown) => {
    if (typeof val === 'number' && col.toLowerCase().includes('inr')) {
      return <span className="font-semibold tabular-nums">{formatINR(val)}</span>;
    }
    return String(val ?? '—');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center print:hidden">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Business Intelligence &amp; Financial Reports
          </h1>
          <p className="text-xs text-slate-500">
            11 live PostgreSQL analytical reports with date-range filtering, column sorting, CSV export, and print formatting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
          >
            <Printer className="h-3.5 w-3.5" /> Print Report
          </button>
        </div>
      </div>

      {/* Report Selector + Date Filters */}
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-4 print:hidden">
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Select Report
          </label>
          <select
            value={reportType}
            onChange={(e) => {
              setReportType(e.target.value);
              setSortCol(null);
            }}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs font-medium"
          >
            {REPORT_TYPES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            From Date
          </label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            To Date
          </label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Report Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{activeTitle}</h2>
            <p className="text-[11px] text-slate-500">
              MusafirWay Travel Management · {sortedRows.length} rows queried live from PostgreSQL
            </p>
          </div>
          {(from || to) && (
            <button
              type="button"
              onClick={() => {
                setFrom('');
                setTo('');
              }}
              className="text-xs font-semibold text-forest hover:underline print:hidden"
            >
              Clear Date Filter
            </button>
          )}
        </div>

        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : sortedRows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No records match the selected date range.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-white text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  {columns.map((col) => (
                    <th key={col} className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (sortCol === col) {
                            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                          } else {
                            setSortCol(col);
                            setSortDir('desc');
                          }
                        }}
                        className="inline-flex items-center gap-1 font-semibold hover:text-slate-900"
                      >
                        {col.replace(/([A-Z])/g, ' $1')}
                        <ArrowUpDown className="h-3 w-3 text-slate-400 print:hidden" />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    {columns.map((col) => (
                      <td key={col} className="px-4 py-2.5 text-slate-700">
                        {renderCell(col, row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
