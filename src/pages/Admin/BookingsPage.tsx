import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Search } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  AdminModal,
  formatDateIN,
  formatINR,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

export const BookingsPage: React.FC = () => {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { notify } = useAdminToast();

  const [search, setSearch] = useState('');
  const [bookingStatus, setBookingStatus] = useState('ALL');
  const [paymentStatus, setPaymentStatus] = useState('ALL');
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    customerId: '',
    tourPackageId: '',
    bookingTitle: '',
    destinationName: '',
    travelScope: 'DOMESTIC',
    departureDate: new Date(Date.now() + 21 * 86400 * 1000).toISOString().slice(0, 10),
    returnDate: new Date(Date.now() + 27 * 86400 * 1000).toISOString().slice(0, 10),
    adults: 2,
    children: 0,
    infants: 0,
    packageAmountINR: 160000,
    additionalChargesINR: 0,
    discountAmountINR: 0,
    taxPercent: 5,
    advanceRequiredINR: 50000,
    bookingStatus: 'PENDING_CONFIRMATION',
    specialRequirements: '',
  });

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['admin', 'bookings', search, bookingStatus, paymentStatus],
    queryFn: () => adminApi.listBookings({ search, bookingStatus, paymentStatus }),
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['admin', 'customers-select'],
    queryFn: () => adminApi.listCustomers(),
  });

  const { data: tours = [] } = useQuery({
    queryKey: ['admin', 'tours-select'],
    queryFn: () => adminApi.listTours(),
  });

  const subtotal = Math.max(
    0,
    Number(form.packageAmountINR || 0) +
      Number(form.additionalChargesINR || 0) -
      Number(form.discountAmountINR || 0)
  );
  const taxAmt = Math.round(subtotal * (Number(form.taxPercent || 0) / 100));
  const estTotal = subtotal + taxAmt;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await adminApi.createBooking(form);
      notify(`Created Booking ${created.bookingCode}`);
      setCreateOpen(false);
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      navigate(`/admin/bookings/${created.id}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create booking', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Booking Management</h1>
          <p className="text-xs text-slate-500">
            Manage reservations, traveller manifests, GST tax invoices, payment balances, and cancellations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
        >
          <Plus className="h-3.5 w-3.5" /> Create Booking
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3.5 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="BK-code, INV-code, customer, destination…"
            className="w-full rounded-md border border-slate-200 py-1.5 pl-8 pr-3 text-xs focus:border-forest focus:outline-none"
          />
        </div>
        <select
          value={bookingStatus}
          onChange={(e) => setBookingStatus(e.target.value)}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="ALL">All Booking Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PENDING_CONFIRMATION">Pending Confirmation</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="ALL">All Payment Statuses</option>
          <option value="UNPAID">Unpaid</option>
          <option value="PARTIALLY_PAID">Partially Paid</option>
          <option value="PAID">Paid</option>
          <option value="OVERDUE">Overdue</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </div>

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking / Invoice</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Package &amp; Dates</th>
                  <th className="px-4 py-3">Total (INR)</th>
                  <th className="px-4 py-3">Paid / Balance</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b: any) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/bookings/${b.id}`}
                        className="font-semibold text-forest hover:underline"
                      >
                        {b.bookingCode}
                      </Link>
                      <div className="text-[11px] text-slate-400">{b.invoiceNumber}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/customers/${b.customer.id}`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        {b.customer.fullName}
                      </Link>
                      <div className="text-[11px] text-slate-400">{b.totalTravellers} Pax</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="max-w-[240px] truncate font-medium text-slate-800">
                        {b.bookingTitle}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatDateIN(b.departureDate)} → {formatDateIN(b.returnDate)}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-slate-900">
                      {formatINR(b.totalAmountINR)}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <div className="text-emerald-700">{formatINR(b.amountPaidINR)}</div>
                      {b.balanceAmountINR > 0 && (
                        <div className="text-[11px] font-medium text-amber-700">
                          Due: {formatINR(b.balanceAmountINR)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={b.bookingStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={b.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <a
                        href={adminApi.getInvoiceUrl(b.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <FileText className="h-3 w-3" /> PDF
                      </a>
                    </td>
                  </tr>
                ))}
                {!bookings.length && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400">
                      No bookings match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Booking Modal */}
      <AdminModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Booking"
        subtitle="Select a customer and tour package (or enter custom itinerary details) with exact GST tariff calculation."
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Customer *</label>
            <select
              required
              value={form.customerId}
              onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="">Select Customer…</option>
              {customers.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.customerCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Link Published Package (Optional)
            </label>
            <select
              value={form.tourPackageId}
              onChange={(e) => {
                const pkg = tours.find((t: any) => t.id === e.target.value);
                setForm({
                  ...form,
                  tourPackageId: e.target.value,
                  bookingTitle: pkg ? pkg.title : form.bookingTitle,
                  destinationName: pkg ? pkg.destinationName : form.destinationName,
                  travelScope:
                    pkg?.scope === 'international' ? 'INTERNATIONAL' : 'DOMESTIC',
                  packageAmountINR: pkg?.basePriceINR
                    ? pkg.basePriceINR * form.adults
                    : form.packageAmountINR,
                });
              }}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="">Custom / Tailor-Made Itinerary</option>
              {tours.map((t: any) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.durationLabel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Booking Title *</label>
            <input
              required
              value={form.bookingTitle}
              onChange={(e) => setForm({ ...form, bookingTitle: e.target.value })}
              placeholder="e.g., Kashmir Lakes & Gulmarg Private Tour"
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Destination *</label>
            <input
              required
              value={form.destinationName}
              onChange={(e) => setForm({ ...form, destinationName: e.target.value })}
              placeholder="e.g., Kashmir"
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Departure Date *</label>
            <input
              type="date"
              required
              value={form.departureDate}
              onChange={(e) => setForm({ ...form, departureDate: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Return Date *</label>
            <input
              type="date"
              required
              value={form.returnDate}
              onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Adults / Children / Infants
            </label>
            <div className="mt-1 grid grid-cols-3 gap-2">
              <input
                type="number"
                min={1}
                value={form.adults}
                onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })}
                className="rounded border border-slate-300 px-2.5 py-2 text-xs"
              />
              <input
                type="number"
                min={0}
                value={form.children}
                onChange={(e) => setForm({ ...form, children: Number(e.target.value) })}
                className="rounded border border-slate-300 px-2.5 py-2 text-xs"
              />
              <input
                type="number"
                min={0}
                value={form.infants}
                onChange={(e) => setForm({ ...form, infants: Number(e.target.value) })}
                className="rounded border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Initial Status</label>
            <select
              value={form.bookingStatus}
              onChange={(e) => setForm({ ...form, bookingStatus: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="DRAFT">Draft</option>
              <option value="PENDING_CONFIRMATION">Pending Confirmation</option>
              <option value="CONFIRMED">Confirmed</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Package Amount (INR) *</label>
            <input
              type="number"
              min={0}
              required
              value={form.packageAmountINR}
              onChange={(e) => setForm({ ...form, packageAmountINR: Number(e.target.value) })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Add-Ons / Discount / GST %
            </label>
            <div className="mt-1 grid grid-cols-3 gap-2">
              <input
                type="number"
                min={0}
                placeholder="Add-on"
                value={form.additionalChargesINR}
                onChange={(e) =>
                  setForm({ ...form, additionalChargesINR: Number(e.target.value) })
                }
                className="rounded border border-slate-300 px-2 py-2 text-xs"
              />
              <input
                type="number"
                min={0}
                placeholder="Discount"
                value={form.discountAmountINR}
                onChange={(e) => setForm({ ...form, discountAmountINR: Number(e.target.value) })}
                className="rounded border border-slate-300 px-2 py-2 text-xs"
              />
              <input
                type="number"
                min={0}
                max={28}
                value={form.taxPercent}
                onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) })}
                className="rounded border border-slate-300 px-2 py-2 text-xs"
              />
            </div>
          </div>

          <div className="rounded-md bg-slate-50 p-3 text-xs sm:col-span-2">
            <div className="flex justify-between">
              <span className="text-slate-600">Taxable Subtotal + GST ({form.taxPercent}%):</span>
              <span className="font-bold text-slate-900">
                {formatINR(subtotal)} + {formatINR(taxAmt)} = {formatINR(estTotal)}
              </span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Special Requirements</label>
            <textarea
              rows={2}
              value={form.specialRequirements}
              onChange={(e) => setForm({ ...form, specialRequirements: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Save Booking
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default BookingsPage;
