import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  CreditCard,
  FileText,
  Plus,
  RotateCcw,
  Upload,
  XCircle,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  AdminModal,
  formatDateIN,
  formatDateTimeIN,
  formatINR,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

export const BookingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const { notify } = useAdminToast();

  const [payOpen, setPayOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [travellerOpen, setTravellerOpen] = useState(false);

  const [payForm, setPayForm] = useState({
    amountINR: 50000,
    paymentKind: 'PARTIAL',
    paymentMethod: 'UPI',
    gatewayVerified: true,
    transactionReference: '',
    notes: '',
  });

  const [refundForm, setRefundForm] = useState({
    amountINR: 25000,
    refundMethod: 'BANK_TRANSFER',
    transactionReference: '',
    reason: '',
  });

  const [cancelForm, setCancelForm] = useState({
    reason: '',
    cancellationChargeINR: 0,
  });

  const [newTraveller, setNewTraveller] = useState({
    fullName: '',
    age: 32,
    gender: 'Male',
    travellerType: 'ADULT',
    passportOrIdNumber: '',
    roomAllocation: '',
  });

  const [docFile, setDocFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState('');

  const { data: booking, isLoading } = useQuery({
    queryKey: ['admin', 'booking', id],
    queryFn: () => adminApi.getBooking(id!),
    enabled: Boolean(id),
  });

  if (isLoading || !booking) return <TableSkeleton rows={8} />;

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.recordPayment({
        bookingId: booking.id,
        ...payForm,
        amountINR: Number(payForm.amountINR),
      });
      notify(
        payForm.paymentMethod === 'ONLINE_GATEWAY' && !payForm.gatewayVerified
          ? 'Gateway payment logged as PENDING VERIFICATION (balance unchanged until verified)'
          : 'Payment recorded & balance updated'
      );
      setPayOpen(false);
      qc.invalidateQueries({ queryKey: ['admin', 'booking', id] });
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] });
      qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      qc.invalidateQueries({ queryKey: ['admin', 'financials'] });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Payment error', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Bookings
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900">{booking.bookingCode}</h1>
            <StatusBadge value={booking.bookingStatus} />
            <StatusBadge value={booking.paymentStatus} />
            <span className="text-xs text-slate-400">Invoice #{booking.invoiceNumber}</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {booking.bookingTitle} · Guest:{' '}
            <Link
              to={`/admin/customers/${booking.customer.id}`}
              className="font-semibold text-forest hover:underline"
            >
              {booking.customer.fullName}
            </Link>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={adminApi.getInvoiceUrl(booking.id)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <FileText className="h-3.5 w-3.5" /> Printable Tax Invoice
          </a>
          {booking.bookingStatus !== 'CANCELLED' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setPayForm((p) => ({
                    ...p,
                    amountINR: booking.balanceAmountINR > 0 ? booking.balanceAmountINR : 25000,
                  }));
                  setPayOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
              >
                <CreditCard className="h-3.5 w-3.5" /> Record Payment
              </button>
              <button
                type="button"
                onClick={() => setRefundOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Refund
              </button>
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100"
              >
                <XCircle className="h-3.5 w-3.5" /> Cancel Booking
              </button>
            </>
          )}
        </div>
      </div>

      {/* Top Summary Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Financial Summary */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <h2 className="text-sm font-semibold text-slate-900">Financial &amp; GST Ledger (INR)</h2>
          <div className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Package Base Amount</span>
              <span className="tabular-nums font-medium">{formatINR(booking.packageAmountINR)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Additional Upgrades / Charges</span>
              <span className="tabular-nums font-medium">
                {formatINR(booking.additionalChargesINR)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Approved Discount</span>
              <span className="tabular-nums text-emerald-700">
                - {formatINR(booking.discountAmountINR)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">GST / Taxes ({booking.taxPercent}%)</span>
              <span className="tabular-nums font-medium">{formatINR(booking.taxAmountINR)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
              <span>Total Invoice Amount</span>
              <span className="tabular-nums">{formatINR(booking.totalAmountINR)}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>Amount Paid (Verified)</span>
              <span className="tabular-nums font-semibold">
                {formatINR(booking.amountPaidINR)}
              </span>
            </div>
            <div className="flex justify-between rounded bg-amber-50 px-2.5 py-2 font-bold text-amber-900">
              <span>Remaining Balance Due</span>
              <span className="tabular-nums">{formatINR(booking.balanceAmountINR)}</span>
            </div>
          </div>

          {/* Status Selector */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <label className="block text-[11px] font-medium text-slate-500">
              Update Booking Lifecycle Status
            </label>
            <select
              value={booking.bookingStatus}
              onChange={async (e) => {
                await adminApi.updateBooking(booking.id, { bookingStatus: e.target.value });
                notify(`Booking status updated to ${e.target.value}`);
                qc.invalidateQueries({ queryKey: ['admin', 'booking', id] });
              }}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-xs font-medium"
            >
              <option value="DRAFT">Draft</option>
              <option value="PENDING_CONFIRMATION">Pending Confirmation</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Trip & Manifest */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Traveller Manifest ({booking.travellers?.length || 0} listed / {booking.totalTravellers} total pax)
              </h2>
              <button
                type="button"
                onClick={() => setTravellerOpen(true)}
                className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3 w-3" /> Add Traveller
              </button>
            </div>
            <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
              <div>
                <strong>Departure:</strong> {formatDateIN(booking.departureDate)}
              </div>
              <div>
                <strong>Return:</strong> {formatDateIN(booking.returnDate)}
              </div>
              <div className="sm:col-span-2">
                <strong>Special Requirements:</strong> {booking.specialRequirements || 'None'}
              </div>
            </div>

            <table className="mt-4 w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Full Name</th>
                  <th className="px-3 py-2">Type / Age</th>
                  <th className="px-3 py-2">Passport / ID</th>
                  <th className="px-3 py-2">Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(booking.travellers || []).map((t: any) => (
                  <tr key={t.id}>
                    <td className="px-3 py-2 font-medium text-slate-800">{t.fullName}</td>
                    <td className="px-3 py-2">
                      {t.travellerType} {t.age ? `(${t.age})` : ''}
                    </td>
                    <td className="px-3 py-2">{t.passportOrIdNumber || '—'}</td>
                    <td className="px-3 py-2">{t.roomAllocation || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Recorded Payments */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Payment Transactions</h2>
            <table className="mt-3 w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Receipt</th>
                  <th className="px-3 py-2">Method</th>
                  <th className="px-3 py-2">Reference</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(booking.payments || []).map((p: any) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2 font-semibold">{p.paymentCode}</td>
                    <td className="px-3 py-2">{p.paymentMethod}</td>
                    <td className="px-3 py-2 text-slate-500">{p.transactionReference || '—'}</td>
                    <td className="px-3 py-2">
                      <StatusBadge value={p.status} />
                    </td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums">
                      {formatINR(p.amountINR)}
                    </td>
                  </tr>
                ))}
                {!(booking.payments || []).length && (
                  <tr>
                    <td colSpan={5} className="py-5 text-center text-slate-400">
                      No payments recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Booking Documents & Audit History */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Booking Vouchers &amp; Tickets
              </h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!docFile) return;
                  const fd = new FormData();
                  fd.append('file', docFile);
                  fd.append('title', docTitle || docFile.name);
                  fd.append('category', 'HOTEL_VOUCHER');
                  fd.append('bookingId', booking.id);
                  fd.append('customerId', booking.customerId);
                  await adminApi.uploadFile(fd);
                  setDocFile(null);
                  setDocTitle('');
                  notify('Voucher attached to booking');
                  qc.invalidateQueries({ queryKey: ['admin', 'booking', id] });
                }}
                className="mt-2 space-y-2"
              >
                <input
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="Voucher / Ticket label"
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="file"
                  required
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Upload className="h-3 w-3" /> Attach File
                </button>
              </form>
              <div className="mt-3 space-y-1.5">
                {(booking.documents || []).map((d: any) => (
                  <a
                    key={d.id}
                    href={d.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate text-xs font-medium text-forest hover:underline"
                  >
                    • {d.title}
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Booking Audit Trail
              </h3>
              <div className="mt-2 space-y-2">
                {(booking.activityLogs || []).map((a: any) => (
                  <div key={a.id} className="text-xs">
                    <div className="text-slate-800">{a.summary}</div>
                    <div className="text-[10px] text-slate-400">
                      {a.actor?.fullName || 'System'} · {formatDateTimeIN(a.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Record Payment Modal */}
      <AdminModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title="Record Booking Payment"
        subtitle="Automatically recalculates remaining balance and updates booking payment status."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Amount (INR) *</label>
              <input
                type="number"
                required
                min={1}
                value={payForm.amountINR}
                onChange={(e) => setPayForm({ ...payForm, amountINR: Number(e.target.value) })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Payment Type</label>
              <select
                value={payForm.paymentKind}
                onChange={(e) => setPayForm({ ...payForm, paymentKind: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="ADVANCE">Advance Deposit</option>
                <option value="PARTIAL">Partial Installment</option>
                <option value="BALANCE">Final Balance</option>
                <option value="FULL">Full Settlement</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Payment Method</label>
              <select
                value={payForm.paymentMethod}
                onChange={(e) =>
                  setPayForm({
                    ...payForm,
                    paymentMethod: e.target.value,
                    gatewayVerified: e.target.value !== 'ONLINE_GATEWAY',
                  })
                }
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer (NEFT / RTGS / IMPS)</option>
                <option value="CARD">Credit / Debit Card</option>
                <option value="CASH">Cash</option>
                <option value="ONLINE_GATEWAY">Online Payment Gateway</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                UTR / Transaction Ref
              </label>
              <input
                value={payForm.transactionReference}
                onChange={(e) =>
                  setPayForm({ ...payForm, transactionReference: e.target.value })
                }
                placeholder="e.g., UPI-433918201"
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {payForm.paymentMethod === 'ONLINE_GATEWAY' && (
            <label className="flex items-start gap-2 rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <input
                type="checkbox"
                checked={payForm.gatewayVerified}
                onChange={(e) => setPayForm({ ...payForm, gatewayVerified: e.target.checked })}
                className="mt-0.5"
              />
              <span>
                <strong>Verified Gateway Webhook / Settlement Confirmed:</strong> Unverified gateway
                transactions remain in <code>PENDING_VERIFICATION</code> and will not mark the
                booking as paid.
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPayOpen(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Save Payment Receipt
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Refund Modal */}
      <AdminModal
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        title="Process Booking Refund"
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminApi.recordRefund({
              bookingId: booking.id,
              ...refundForm,
              amountINR: Number(refundForm.amountINR),
            });
            notify('Refund recorded');
            setRefundOpen(false);
            qc.invalidateQueries({ queryKey: ['admin', 'booking', id] });
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">Refund Amount (INR) *</label>
            <input
              type="number"
              required
              min={1}
              value={refundForm.amountINR}
              onChange={(e) => setRefundForm({ ...refundForm, amountINR: Number(e.target.value) })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Reference #</label>
            <input
              value={refundForm.transactionReference}
              onChange={(e) =>
                setRefundForm({ ...refundForm, transactionReference: e.target.value })
              }
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Reason *</label>
            <textarea
              required
              rows={2}
              value={refundForm.reason}
              onChange={(e) => setRefundForm({ ...refundForm, reason: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRefundOpen(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Confirm Refund
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Cancel Booking Modal */}
      <AdminModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Booking"
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminApi.cancelBooking(booking.id, {
              reason: cancelForm.reason,
              cancellationChargeINR: Number(cancelForm.cancellationChargeINR),
            });
            notify('Booking cancelled');
            setCancelOpen(false);
            qc.invalidateQueries({ queryKey: ['admin', 'booking', id] });
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Cancellation Reason *
            </label>
            <textarea
              required
              rows={2}
              value={cancelForm.reason}
              onChange={(e) => setCancelForm({ ...cancelForm, reason: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Cancellation Retention Charge (INR)
            </label>
            <input
              type="number"
              min={0}
              value={cancelForm.cancellationChargeINR}
              onChange={(e) =>
                setCancelForm({ ...cancelForm, cancellationChargeINR: Number(e.target.value) })
              }
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCancelOpen(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs"
            >
              Keep Booking
            </button>
            <button
              type="submit"
              className="rounded bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Confirm Cancellation
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Add Traveller Modal */}
      <AdminModal
        open={travellerOpen}
        onClose={() => setTravellerOpen(false)}
        title="Add Traveller to Manifest"
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const nextList = [...(booking.travellers || []), newTraveller];
            await adminApi.updateBooking(booking.id, { travellers: nextList });
            notify('Traveller added to manifest');
            setTravellerOpen(false);
            setNewTraveller({
              fullName: '',
              age: 32,
              gender: 'Male',
              travellerType: 'ADULT',
              passportOrIdNumber: '',
              roomAllocation: '',
            });
            qc.invalidateQueries({ queryKey: ['admin', 'booking', id] });
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">Full Name *</label>
            <input
              required
              value={newTraveller.fullName}
              onChange={(e) => setNewTraveller({ ...newTraveller, fullName: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Age</label>
              <input
                type="number"
                value={newTraveller.age}
                onChange={(e) =>
                  setNewTraveller({ ...newTraveller, age: Number(e.target.value) })
                }
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Type</label>
              <select
                value={newTraveller.travellerType}
                onChange={(e) =>
                  setNewTraveller({ ...newTraveller, travellerType: e.target.value })
                }
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="ADULT">Adult</option>
                <option value="CHILD">Child</option>
                <option value="INFANT">Infant</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Passport / ID</label>
              <input
                value={newTraveller.passportOrIdNumber}
                onChange={(e) =>
                  setNewTraveller({ ...newTraveller, passportOrIdNumber: e.target.value })
                }
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Room Allocation</label>
              <input
                value={newTraveller.roomAllocation}
                onChange={(e) =>
                  setNewTraveller({ ...newTraveller, roomAllocation: e.target.value })
                }
                placeholder="e.g., Suite 102"
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTravellerOpen(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Add Traveller
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default BookingDetailPage;
