import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Briefcase,
  CalendarClock,
  MessageSquare,
  Pin,
  UserCheck,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useAuth } from '../../context/AuthContext';
import {
  AdminModal,
  formatDateIN,
  formatDateTimeIN,
  formatINR,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

const STAGES = [
  'NEW',
  'CONTACTED',
  'QUALIFIED',
  'PROPOSAL_SENT',
  'NEGOTIATION',
  'CONVERTED',
  'LOST',
];

export const LeadDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();
  const { notify } = useAdminToast();

  const [noteContent, setNoteContent] = useState('');
  const [pinNote, setPinNote] = useState(false);

  const [fuTitle, setFuTitle] = useState('');
  const [fuDate, setFuDate] = useState('');
  const [fuChannel, setFuChannel] = useState('PHONE');

  const [commType, setCommType] = useState('WHATSAPP');
  const [commSummary, setCommSummary] = useState('');

  const [convertBookingOpen, setConvertBookingOpen] = useState(false);
  const [bkForm, setBkForm] = useState({
    departureDate: new Date(Date.now() + 21 * 86400 * 1000).toISOString().slice(0, 10),
    packageAmountINR: 150000,
    discountAmountINR: 0,
    taxPercent: 5,
    advanceRequiredINR: 50000,
  });

  const { data: lead, isLoading } = useQuery({
    queryKey: ['admin', 'lead', id],
    queryFn: () => adminApi.getLead(id!),
    enabled: Boolean(id),
  });

  const { data: teamData } = useQuery({
    queryKey: ['admin', 'employees-lite'],
    queryFn: () => adminApi.listEmployees(),
  });

  if (isLoading || !lead) return <TableSkeleton rows={8} />;

  const employees = teamData?.employees || [];

  const handleStageClick = async (nextStage: string) => {
    await adminApi.updateLead(lead.id, { status: nextStage });
    notify(`Pipeline stage updated to ${nextStage}`);
    qc.invalidateQueries({ queryKey: ['admin', 'lead', id] });
    qc.invalidateQueries({ queryKey: ['admin', 'leads'] });
  };

  const handleConvertCustomer = async () => {
    try {
      const res = await adminApi.convertLeadToCustomer(lead.id);
      notify(`Linked to Customer ${res.customer.customerCode}`);
      qc.invalidateQueries({ queryKey: ['admin', 'lead', id] });
      qc.invalidateQueries({ queryKey: ['admin', 'customers'] });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Conversion failed', 'error');
    }
  };

  const handleConvertBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const bk = await adminApi.convertLeadToBooking(lead.id, {
        departureDate: bkForm.departureDate,
        packageAmountINR: Number(bkForm.packageAmountINR),
        discountAmountINR: Number(bkForm.discountAmountINR),
        taxPercent: Number(bkForm.taxPercent),
        advanceRequiredINR: Number(bkForm.advanceRequiredINR),
      });
      notify(`Created Booking ${bk.bookingCode}`);
      setConvertBookingOpen(false);
      navigate(`/admin/bookings/${bk.id}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Booking conversion failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/admin/leads"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Leads Pipeline
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900">{lead.fullName}</h1>
            <StatusBadge value={lead.status} />
            <StatusBadge value={lead.priority} />
            <span className="text-xs text-slate-400">
              {lead.leadCode} · Public Ref #{lead.referenceCode}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lead.customer ? (
            <Link
              to={`/admin/customers/${lead.customer.id}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900"
            >
              <UserCheck className="h-3.5 w-3.5" /> Customer {lead.customer.customerCode}
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleConvertCustomer}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <UserCheck className="h-3.5 w-3.5" /> Convert to Customer
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setBkForm((prev) => ({
                ...prev,
                packageAmountINR: lead.estimatedBudgetINR || 150000,
              }));
              setConvertBookingOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
          >
            <Briefcase className="h-3.5 w-3.5" /> Convert Qualified Lead → Booking
          </button>
        </div>
      </div>

      {/* Pipeline Stepper */}
      <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-7">
        {STAGES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => handleStageClick(s)}
            className={`rounded py-2 text-center text-[11px] font-semibold transition ${
              lead.status === s
                ? 'bg-forest text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Enquiry Dossier & Assignment */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Lead &amp; Trip Requirements</h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-slate-400">Email</dt>
                <dd className="font-medium text-slate-800">{lead.email}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Phone / WhatsApp</dt>
                <dd className="font-medium text-slate-800">{lead.phone}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Destination</dt>
                <dd className="font-medium text-slate-800">{lead.destinationName || '—'}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Travel Scope</dt>
                <dd className="font-medium text-slate-800">{lead.travelScope}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-400">Interested Package</dt>
                <dd className="font-medium text-slate-800">{lead.interestedTourTitle || 'Custom'}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Travellers</dt>
                <dd className="font-medium text-slate-800">
                  {lead.adults} Adult(s), {lead.children} Child(ren), {lead.infants} Infant(s)
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Estimated Budget</dt>
                <dd className="font-semibold text-slate-900">
                  {lead.estimatedBudgetINR
                    ? formatINR(lead.estimatedBudgetINR)
                    : lead.budgetRangeText || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Preferred Dates</dt>
                <dd className="font-medium text-slate-800">
                  {lead.preferredDatesText || formatDateIN(lead.departureDate)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Source</dt>
                <dd className="font-medium text-slate-800">
                  {lead.enquirySource.replace(/_/g, ' ')}
                </dd>
              </div>
            </dl>

            {(lead.additionalRequirements || lead.customizedNotes) && (
              <div className="mt-4 rounded-md bg-slate-50 p-3 text-xs text-slate-700">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Guest Notes &amp; Customizations
                </div>
                <p className="mt-1 whitespace-pre-line">
                  {[lead.additionalRequirements, lead.customizedNotes].filter(Boolean).join('\n\n')}
                </p>
              </div>
            )}

            {/* Ownership & Priority */}
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-500">
                  Assigned Employee
                </label>
                <select
                  value={lead.assignedToId || ''}
                  onChange={async (e) => {
                    await adminApi.updateLead(lead.id, {
                      assignedToId: e.target.value || null,
                    });
                    notify('Updated lead owner');
                    qc.invalidateQueries({ queryKey: ['admin', 'lead', id] });
                  }}
                  className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  <option value="">Unassigned</option>
                  {employees.map((emp: any) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500">Priority</label>
                <select
                  value={lead.priority}
                  onChange={async (e) => {
                    await adminApi.updateLead(lead.id, { priority: e.target.value });
                    notify('Updated priority');
                    qc.invalidateQueries({ queryKey: ['admin', 'lead', id] });
                  }}
                  className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>
          </div>

          {/* Schedule Follow-up Box */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <CalendarClock className="h-4 w-4 text-forest" /> Schedule Follow-Up
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminApi.createFollowUp({
                  title: fuTitle,
                  scheduledAt: fuDate,
                  channel: fuChannel,
                  leadId: lead.id,
                  customerId: lead.customerId || undefined,
                  assignedToId: lead.assignedToId || user!.id,
                });
                setFuTitle('');
                setFuDate('');
                notify('Follow-up scheduled');
                qc.invalidateQueries({ queryKey: ['admin', 'lead', id] });
              }}
              className="mt-3 space-y-3"
            >
              <input
                required
                value={fuTitle}
                onChange={(e) => setFuTitle(e.target.value)}
                placeholder="e.g., Follow up on hotel quote & flight timings"
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="datetime-local"
                  required
                  value={fuDate}
                  onChange={(e) => setFuDate(e.target.value)}
                  className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <select
                  value={fuChannel}
                  onChange={(e) => setFuChannel(e.target.value)}
                  className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  <option value="PHONE">Phone Call</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="EMAIL">Email</option>
                  <option value="MEETING">Video / Office Meeting</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full rounded bg-forest py-1.5 text-xs font-semibold text-white hover:bg-forest-light"
              >
                Schedule Task
              </button>
            </form>

            {lead.followUps?.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                {lead.followUps.map((f: any) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between rounded bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-800">{f.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateTimeIN(f.scheduledAt)} · {f.channel}
                      </div>
                    </div>
                    <StatusBadge value={f.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Internal Notes & Communication History */}
        <div className="space-y-6 lg:col-span-7">
          {/* Internal Notes */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Pin className="h-4 w-4 text-clay" /> Internal Notes
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!noteContent.trim()) return;
                await adminApi.addLeadNote(lead.id, noteContent.trim(), pinNote);
                setNoteContent('');
                setPinNote(false);
                notify('Note saved');
                qc.invalidateQueries({ queryKey: ['admin', 'lead', id] });
              }}
              className="mt-3 space-y-2"
            >
              <textarea
                rows={2}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Add internal team note (hotel availability, pricing margin, family notes)…"
                className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={pinNote}
                    onChange={(e) => setPinNote(e.target.checked)}
                  />
                  Pin note to top
                </label>
                <button
                  type="submit"
                  className="rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Add Note
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-2.5">
              {(lead.notes || []).map((n: any) => (
                <div
                  key={n.id}
                  className={`rounded-md border p-3 text-xs ${
                    n.isPinned ? 'border-amber-200 bg-amber-50/50' : 'border-slate-100 bg-slate-50'
                  }`}
                >
                  <p className="text-slate-800">{n.content}</p>
                  <div className="mt-1 text-[10px] text-slate-400">
                    {n.author?.fullName || 'Staff'} · {formatDateTimeIN(n.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Communication Timeline */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MessageSquare className="h-4 w-4 text-forest" /> Communication Log (Calls, WhatsApp, Email)
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!commSummary.trim()) return;
                await adminApi.createCommunication({
                  type: commType,
                  direction: 'OUTBOUND',
                  summary: commSummary.trim(),
                  leadId: lead.id,
                  customerId: lead.customerId || undefined,
                });
                setCommSummary('');
                notify('Communication logged');
                qc.invalidateQueries({ queryKey: ['admin', 'lead', id] });
              }}
              className="mt-3 flex flex-col gap-2 sm:flex-row"
            >
              <select
                value={commType}
                onChange={(e) => setCommType(e.target.value)}
                className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              >
                <option value="WHATSAPP">WhatsApp</option>
                <option value="PHONE_CALL">Phone Call</option>
                <option value="EMAIL">Email</option>
                <option value="INTERNAL_NOTE">Internal Memo</option>
              </select>
              <input
                value={commSummary}
                onChange={(e) => setCommSummary(e.target.value)}
                placeholder="Log summary of conversation or proposal shared…"
                className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="rounded bg-forest px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                Log Entry
              </button>
            </form>

            <div className="mt-4 divide-y divide-slate-100">
              {(lead.communications || []).map((c: any) => (
                <div key={c.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {c.type.replace(/_/g, ' ')} {c.subject ? `— ${c.subject}` : ''}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatDateTimeIN(c.occurredAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{c.summary}</p>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    Logged by {c.loggedBy?.fullName || 'Team'}
                  </div>
                </div>
              ))}
              {!(lead.communications || []).length && (
                <p className="py-6 text-center text-xs text-slate-400">
                  No communication entries logged yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Convert to Booking Modal */}
      <AdminModal
        open={convertBookingOpen}
        onClose={() => setConvertBookingOpen(false)}
        title="Convert Qualified Lead into Booking"
        subtitle="Creates or links the Customer record and initializes a Pending Confirmation booking with GST invoice calculation."
      >
        <form onSubmit={handleConvertBooking} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Departure Date *</label>
            <input
              type="date"
              required
              value={bkForm.departureDate}
              onChange={(e) => setBkForm({ ...bkForm, departureDate: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Base Package Amount (INR) *
            </label>
            <input
              type="number"
              required
              min={1000}
              value={bkForm.packageAmountINR}
              onChange={(e) => setBkForm({ ...bkForm, packageAmountINR: Number(e.target.value) })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Discount (INR)</label>
            <input
              type="number"
              min={0}
              value={bkForm.discountAmountINR}
              onChange={(e) => setBkForm({ ...bkForm, discountAmountINR: Number(e.target.value) })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">GST / Tax (%)</label>
            <input
              type="number"
              min={0}
              max={28}
              value={bkForm.taxPercent}
              onChange={(e) => setBkForm({ ...bkForm, taxPercent: Number(e.target.value) })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">
              Advance Deposit Required (INR)
            </label>
            <input
              type="number"
              min={0}
              value={bkForm.advanceRequiredINR}
              onChange={(e) => setBkForm({ ...bkForm, advanceRequiredINR: Number(e.target.value) })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setConvertBookingOpen(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-light"
            >
              Create Booking &amp; Open Ledger
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default LeadDetailPage;
