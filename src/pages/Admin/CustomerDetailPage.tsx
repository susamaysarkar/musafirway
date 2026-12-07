import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, FileUp, Upload } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  formatDateIN,
  formatDateTimeIN,
  formatINR,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

type CustomerTab =
  | 'overview'
  | 'personal'
  | 'bookings'
  | 'payments'
  | 'enquiries'
  | 'documents'
  | 'communications'
  | 'notes';

const TABS: { id: CustomerTab; label: string }[] = [
  { id: 'overview', label: '1. Overview' },
  { id: 'personal', label: '2. Personal Info' },
  { id: 'bookings', label: '3. Booking History' },
  { id: 'payments', label: '4. Payments' },
  { id: 'enquiries', label: '5. Enquiries' },
  { id: 'documents', label: '6. Documents' },
  { id: 'communications', label: '7. Communications' },
  { id: 'notes', label: '8. Notes' },
];

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const { notify } = useAdminToast();

  const [tab, setTab] = useState<CustomerTab>('overview');
  const [editInfo, setEditInfo] = useState<any>({});
  const [notesDraft, setNotesDraft] = useState('');
  const [commSummary, setCommSummary] = useState('');
  const [commType, setCommType] = useState('WHATSAPP');
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('PASSPORT');
  const [docFile, setDocFile] = useState<File | null>(null);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['admin', 'customer', id],
    queryFn: () => adminApi.getCustomerProfile(id!),
    enabled: Boolean(id),
  });

  useEffect(() => {
    if (profile) {
      setEditInfo({
        fullName: profile.fullName || '',
        email: profile.email || '',
        phone: profile.phone || '',
        whatsapp: profile.whatsapp || '',
        address: profile.address || '',
        city: profile.city || '',
        state: profile.state || '',
        country: profile.country || 'India',
        category: profile.category || 'REGULAR',
        status: profile.status || 'ACTIVE',
      });
      setNotesDraft(profile.notes || '');
    }
  }, [profile]);

  if (isLoading || !profile) return <TableSkeleton rows={7} />;

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminApi.updateCustomer(profile.id, editInfo);
    notify('Customer personal information updated');
    qc.invalidateQueries({ queryKey: ['admin', 'customer', id] });
    qc.invalidateQueries({ queryKey: ['admin', 'customers'] });
  };

  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) return;
    const fd = new FormData();
    fd.append('file', docFile);
    fd.append('title', docTitle || docFile.name);
    fd.append('category', docCategory);
    fd.append('customerId', profile.id);
    try {
      await adminApi.uploadFile(fd);
      notify('Document uploaded to customer dossier');
      setDocTitle('');
      setDocFile(null);
      qc.invalidateQueries({ queryKey: ['admin', 'customer', id] });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/admin/customers"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Customer Directory
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900">{profile.fullName}</h1>
            <StatusBadge value={profile.category} />
            <StatusBadge value={profile.status} />
            <span className="text-xs text-slate-400">{profile.customerCode}</span>
          </div>
          <Link
            to="/admin/bookings"
            className="rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
          >
            + Create Booking for Guest
          </Link>
        </div>
      </div>

      {/* 8 Profile Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200 pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === t.id
                ? 'bg-forest text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. Overview */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Total Bookings</div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {profile.metrics.totalBookings}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Lifetime Paid Spending</div>
              <div className="mt-1 text-2xl font-bold text-emerald-700">
                {formatINR(profile.metrics.totalSpendingINR)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Outstanding Balance</div>
              <div className="mt-1 text-2xl font-bold text-amber-700">
                {formatINR(profile.metrics.outstandingBalanceINR)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">KYC &amp; Travel Documents</div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {profile.metrics.documentsCount}
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">Contact &amp; Location Summary</h3>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-slate-400">Email</dt>
                  <dd className="font-medium text-slate-800">{profile.email}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Phone / WhatsApp</dt>
                  <dd className="font-medium text-slate-800">{profile.phone}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-400">Address</dt>
                  <dd className="font-medium text-slate-800">
                    {[profile.address, profile.city, profile.state, profile.country]
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">Dietary, Room &amp; VIP Notes</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {profile.notes || 'No guest preferences saved yet. Edit in the Notes tab.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Personal Information */}
      {tab === 'personal' && (
        <form
          onSubmit={handleSavePersonal}
          className="grid max-w-3xl gap-4 rounded-lg border border-slate-200 bg-white p-6 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">Full Name</label>
            <input
              value={editInfo.fullName || ''}
              onChange={(e) => setEditInfo({ ...editInfo, fullName: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={editInfo.email || ''}
              onChange={(e) => setEditInfo({ ...editInfo, email: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Phone</label>
            <input
              value={editInfo.phone || ''}
              onChange={(e) => setEditInfo({ ...editInfo, phone: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">WhatsApp</label>
            <input
              value={editInfo.whatsapp || ''}
              onChange={(e) => setEditInfo({ ...editInfo, whatsapp: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">City</label>
            <input
              value={editInfo.city || ''}
              onChange={(e) => setEditInfo({ ...editInfo, city: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">State</label>
            <input
              value={editInfo.state || ''}
              onChange={(e) => setEditInfo({ ...editInfo, state: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Segment</label>
            <select
              value={editInfo.category || 'REGULAR'}
              onChange={(e) => setEditInfo({ ...editInfo, category: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="REGULAR">Regular</option>
              <option value="VIP">VIP</option>
              <option value="FAMILY">Family</option>
              <option value="HONEYMOON">Honeymoon</option>
              <option value="CORPORATE">Corporate</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Account Status</label>
            <select
              value={editInfo.status || 'ACTIVE'}
              onChange={(e) => setEditInfo({ ...editInfo, status: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Street Address</label>
            <input
              value={editInfo.address || ''}
              onChange={(e) => setEditInfo({ ...editInfo, address: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-light"
            >
              Save Changes
            </button>
          </div>
        </form>
      )}

      {/* 3. Booking History */}
      {tab === 'bookings' && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Booking #</th>
                <th className="px-4 py-3">Journey</th>
                <th className="px-4 py-3">Departure</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Balance</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profile.bookings.map((b: any) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      to={`/admin/bookings/${b.id}`}
                      className="font-semibold text-forest hover:underline"
                    >
                      {b.bookingCode}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">{b.bookingTitle}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDateIN(b.departureDate)}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {formatINR(b.totalAmountINR)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatINR(b.balanceAmountINR)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={b.bookingStatus} />
                  </td>
                </tr>
              ))}
              {!profile.bookings.length && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No bookings recorded for this customer yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. Payments */}
      {tab === 'payments' && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Receipt #</th>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profile.payments.map((p: any) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold">{p.paymentCode}</td>
                  <td className="px-4 py-3">{p.booking?.bookingCode}</td>
                  <td className="px-4 py-3">{formatDateIN(p.paidAt)}</td>
                  <td className="px-4 py-3">{p.paymentMethod}</td>
                  <td className="px-4 py-3 text-slate-500">{p.transactionReference || '—'}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums text-emerald-700">
                    {formatINR(p.amountINR)}
                  </td>
                </tr>
              ))}
              {!profile.payments.length && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No payment transactions recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. Enquiries */}
      {tab === 'enquiries' && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Lead #</th>
                <th className="px-4 py-3">Destination / Tour</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profile.leads.map((l: any) => (
                <tr key={l.id}>
                  <td className="px-4 py-3">
                    <Link
                      to={`/admin/leads/${l.id}`}
                      className="font-semibold text-forest hover:underline"
                    >
                      {l.leadCode}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{l.interestedTourTitle || l.destinationName}</td>
                  <td className="px-4 py-3">{l.enquirySource}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={l.status} />
                  </td>
                  <td className="px-4 py-3">{formatDateIN(l.createdAt)}</td>
                </tr>
              ))}
              {!profile.leads.length && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No prior enquiry records linked.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. Documents */}
      {tab === 'documents' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleUploadDoc}
            className="space-y-3 rounded-lg border border-slate-200 bg-white p-5 lg:col-span-5"
          >
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Upload className="h-4 w-4 text-forest" /> Upload Passport / Visa / KYC Document
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-700">Document Title</label>
              <input
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g., Passport Front Scan — Siddharth"
                className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Category</label>
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
              >
                <option value="PASSPORT">Passport</option>
                <option value="VISA">Visa</option>
                <option value="ID_PROOF">Government ID / Aadhaar</option>
                <option value="TICKET">Flight / Rail Ticket</option>
                <option value="HOTEL_VOUCHER">Hotel Voucher</option>
                <option value="INSURANCE">Travel Insurance</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                File (JPG, PNG, WEBP, PDF — max 8MB)
              </label>
              <input
                type="file"
                required
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="mt-1 w-full text-xs"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              <FileUp className="h-3.5 w-3.5" /> Upload Document
            </button>
          </form>

          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-7">
            <h3 className="text-sm font-semibold text-slate-900">Uploaded Files</h3>
            <div className="mt-3 divide-y divide-slate-100">
              {profile.documents.map((d: any) => (
                <div key={d.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <div className="font-medium text-slate-800">{d.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {d.category} · {formatDateIN(d.createdAt)}
                    </div>
                  </div>
                  <a
                    href={d.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-forest hover:bg-slate-50"
                  >
                    Open File
                  </a>
                </div>
              ))}
              {!profile.documents.length && (
                <p className="py-8 text-center text-xs text-slate-400">
                  No documents uploaded yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. Communication History */}
      {tab === 'communications' && (
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!commSummary.trim()) return;
              await adminApi.createCommunication({
                type: commType,
                direction: 'OUTBOUND',
                summary: commSummary.trim(),
                customerId: profile.id,
              });
              setCommSummary('');
              notify('Customer communication logged');
              qc.invalidateQueries({ queryKey: ['admin', 'customer', id] });
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <select
              value={commType}
              onChange={(e) => setCommType(e.target.value)}
              className="rounded border border-slate-300 px-3 py-1.5 text-xs"
            >
              <option value="WHATSAPP">WhatsApp</option>
              <option value="PHONE_CALL">Phone Call</option>
              <option value="EMAIL">Email</option>
              <option value="INTERNAL_NOTE">Internal Note</option>
            </select>
            <input
              value={commSummary}
              onChange={(e) => setCommSummary(e.target.value)}
              placeholder="Record interaction summary…"
              className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="rounded bg-forest px-4 py-1.5 text-xs font-semibold text-white"
            >
              Log Entry
            </button>
          </form>

          <div className="mt-4 divide-y divide-slate-100">
            {profile.communications.map((c: any) => (
              <div key={c.id} className="py-3 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-800">{c.type}</span>
                  <span className="text-slate-400">{formatDateTimeIN(c.occurredAt)}</span>
                </div>
                <p className="mt-1 text-slate-600">{c.summary}</p>
              </div>
            ))}
            {!profile.communications.length && (
              <p className="py-6 text-center text-xs text-slate-400">No communication records.</p>
            )}
          </div>
        </div>
      )}

      {/* 8. Notes */}
      {tab === 'notes' && (
        <div className="max-w-2xl rounded-lg border border-slate-200 bg-white p-5">
          <label className="block text-xs font-semibold text-slate-800">
            Permanent Guest Preferences, Dietary Notes &amp; Rooming Remarks
          </label>
          <textarea
            rows={5}
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            className="mt-2 w-full rounded border border-slate-300 p-3 text-xs"
          />
          <button
            type="button"
            onClick={async () => {
              await adminApi.updateCustomer(profile.id, { notes: notesDraft });
              notify('Customer notes saved');
              qc.invalidateQueries({ queryKey: ['admin', 'customer', id] });
            }}
            className="mt-3 rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
          >
            Save Notes
          </button>
        </div>
      )}
    </div>
  );
};

export default CustomerDetailPage;
