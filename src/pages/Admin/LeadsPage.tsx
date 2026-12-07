import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Plus, Search } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  AdminModal,
  formatDateIN,
  formatINR,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

const PIPELINE_STAGES = [
  'ALL',
  'NEW',
  'CONTACTED',
  'QUALIFIED',
  'PROPOSAL_SENT',
  'NEGOTIATION',
  'CONVERTED',
  'LOST',
];

export const LeadsPage: React.FC = () => {
  const qc = useQueryClient();
  const { notify } = useAdminToast();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [priority, setPriority] = useState('ALL');
  const [scope, setScope] = useState('ALL');
  const [assignedToId, setAssignedToId] = useState('ALL');
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkAssignee, setBulkAssignee] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  // Create Lead form state
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    destinationName: '',
    interestedTourTitle: '',
    travelScope: 'DOMESTIC',
    adults: 2,
    children: 0,
    estimatedBudgetINR: '',
    enquirySource: 'PHONE_CALL',
    priority: 'MEDIUM',
    additionalRequirements: '',
    assignedToId: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'leads', search, status, priority, scope, assignedToId, page],
    queryFn: () =>
      adminApi.listLeads({
        search,
        status,
        priority,
        scope,
        assignedToId,
        page,
        pageSize: 20,
      }),
  });

  const { data: teamData } = useQuery({
    queryKey: ['admin', 'employees-lite'],
    queryFn: () => adminApi.listEmployees(),
  });

  const employees = teamData?.employees || [];

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkApply = async () => {
    if (!selectedIds.length) return;
    const patch: any = {};
    if (bulkStatus) patch.status = bulkStatus;
    if (bulkAssignee) patch.assignedToId = bulkAssignee === 'UNASSIGNED' ? null : bulkAssignee;
    if (!Object.keys(patch).length) return;

    await adminApi.bulkUpdateLeads(selectedIds, patch);
    notify(`Updated ${selectedIds.length} lead(s)`);
    setSelectedIds([]);
    setBulkStatus('');
    setBulkAssignee('');
    qc.invalidateQueries({ queryKey: ['admin', 'leads'] });
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createLead({
        ...form,
        adults: Number(form.adults),
        children: Number(form.children),
        estimatedBudgetINR: form.estimatedBudgetINR ? Number(form.estimatedBudgetINR) : null,
        assignedToId: form.assignedToId || null,
      });
      notify('CRM Lead created');
      setCreateOpen(false);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        destinationName: '',
        interestedTourTitle: '',
        travelScope: 'DOMESTIC',
        adults: 2,
        children: 0,
        estimatedBudgetINR: '',
        enquirySource: 'PHONE_CALL',
        priority: 'MEDIUM',
        additionalRequirements: '',
        assignedToId: '',
      });
      qc.invalidateQueries({ queryKey: ['admin', 'leads'] });
      qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create lead', 'error');
    }
  };

  const pipelineCounts = data?.pipelineCounts || {};

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">CRM Leads &amp; Enquiry Pipeline</h1>
          <p className="text-xs text-slate-500">
            Website enquiries enter automatically. Qualify, assign, schedule follow-ups, and convert into customers or bookings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/api/v1/admin/leads/export.csv"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
          >
            <Plus className="h-3.5 w-3.5" /> Add Lead
          </button>
        </div>
      </div>

      {/* Pipeline Stage Pills */}
      <div className="flex flex-wrap gap-1.5">
        {PIPELINE_STAGES.map((stage) => {
          const count =
            stage === 'ALL'
              ? Object.values(pipelineCounts).reduce((a: number, b: any) => a + Number(b), 0)
              : pipelineCounts[stage] || 0;
          return (
            <button
              key={stage}
              type="button"
              onClick={() => {
                setStatus(stage);
                setPage(1);
              }}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                status === stage
                  ? 'border-forest bg-forest text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {stage.replace(/_/g, ' ')} <span className="ml-1 opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3.5 sm:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Name, email, phone, INQ-…, destination"
            className="w-full rounded-md border border-slate-200 py-1.5 pl-8 pr-3 text-xs focus:border-forest focus:outline-none"
          />
        </div>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="ALL">All Priorities</option>
          <option value="URGENT">Urgent</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        <select
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="ALL">All Scopes (India &amp; Global)</option>
          <option value="DOMESTIC">Domestic (India)</option>
          <option value="INTERNATIONAL">International</option>
        </select>
        <select
          value={assignedToId}
          onChange={(e) => setAssignedToId(e.target.value)}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="ALL">All Sales Specialists</option>
          <option value="UNASSIGNED">Unassigned Only</option>
          {employees.map((emp: any) => (
            <option key={emp.id} value={emp.id}>
              {emp.fullName} ({emp.roleLabel})
            </option>
          ))}
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs">
          <span className="font-semibold text-emerald-950">
            {selectedIds.length} lead(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              className="rounded border border-emerald-300 bg-white px-2.5 py-1 text-xs"
            >
              <option value="">Change Stage…</option>
              {PIPELINE_STAGES.filter((s) => s !== 'ALL').map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <select
              value={bulkAssignee}
              onChange={(e) => setBulkAssignee(e.target.value)}
              className="rounded border border-emerald-300 bg-white px-2.5 py-1 text-xs"
            >
              <option value="">Assign Employee…</option>
              <option value="UNASSIGNED">Unassign</option>
              {employees.map((emp: any) => (
                <option key={emp.id} value={emp.id}>
                  {emp.fullName}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleBulkApply}
              className="rounded bg-forest px-3 py-1 font-semibold text-white"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {/* Leads Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="w-9 px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all visible leads"
                      checked={
                        (data?.items?.length || 0) > 0 &&
                        selectedIds.length === data?.items?.length
                      }
                      onChange={(e) =>
                        setSelectedIds(
                          e.target.checked ? data.items.map((x: any) => x.id) : []
                        )
                      }
                    />
                  </th>
                  <th className="px-4 py-3">Lead / Ref</th>
                  <th className="px-4 py-3">Destination &amp; Interest</th>
                  <th className="px-4 py-3">Party &amp; Est. Budget</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Assigned To</th>
                  <th className="px-4 py-3">Next Follow-Up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.items || []).map((lead: any) => (
                  <tr key={lead.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(lead.id)}
                        onChange={() => toggleSelect(lead.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/leads/${lead.id}`}
                        className="font-semibold text-slate-900 hover:text-forest"
                      >
                        {lead.fullName}
                      </Link>
                      <div className="text-[11px] text-slate-500">
                        {lead.leadCode} · <span className="text-clay">{lead.referenceCode}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{lead.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">
                        {lead.destinationName || 'Custom'}
                      </div>
                      <div className="max-w-[220px] truncate text-[11px] text-slate-500">
                        {lead.interestedTourTitle || lead.enquirySource.replace(/_/g, ' ')}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        {lead.adults}A{lead.children > 0 ? ` + ${lead.children}C` : ''}
                      </div>
                      <div className="font-medium tabular-nums text-slate-700">
                        {lead.estimatedBudgetINR
                          ? formatINR(lead.estimatedBudgetINR)
                          : lead.budgetRangeText || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={lead.priority} />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Change stage for ${lead.fullName}`}
                        value={lead.status}
                        onChange={async (e) => {
                          await adminApi.updateLead(lead.id, { status: e.target.value });
                          notify(`Moved ${lead.fullName} to ${e.target.value}`);
                          qc.invalidateQueries({ queryKey: ['admin', 'leads'] });
                        }}
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-800"
                      >
                        {PIPELINE_STAGES.filter((s) => s !== 'ALL').map((s) => (
                          <option key={s} value={s}>
                            {s.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {lead.assignedTo?.fullName || (
                        <span className="text-amber-600">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDateIN(lead.nextFollowUpAt)}
                    </td>
                  </tr>
                ))}
                {!(data?.items || []).length && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400">
                      No leads match your current filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span>
              Page {data.page} of {data.totalPages} ({data.total} total leads)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded border border-slate-300 px-2.5 py-1 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border border-slate-300 px-2.5 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Lead Modal */}
      <AdminModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New CRM Lead"
        subtitle="Log a phone, WhatsApp, referral, or walk-in travel enquiry directly into the pipeline."
      >
        <form onSubmit={handleCreateLead} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Customer Name *</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Phone / WhatsApp *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Travel Scope</label>
            <select
              value={form.travelScope}
              onChange={(e) => setForm({ ...form, travelScope: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="DOMESTIC">Domestic (India)</option>
              <option value="INTERNATIONAL">International</option>
              <option value="BOTH">Exploring Both</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Destination</label>
            <input
              value={form.destinationName}
              onChange={(e) => setForm({ ...form, destinationName: e.target.value })}
              placeholder="e.g., Kashmir, Kerala, Switzerland"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Interested Package</label>
            <input
              value={form.interestedTourTitle}
              onChange={(e) => setForm({ ...form, interestedTourTitle: e.target.value })}
              placeholder="Optional package title"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Adults / Children</label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                value={form.adults}
                onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })}
                className="rounded-md border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                min={0}
                value={form.children}
                onChange={(e) => setForm({ ...form, children: Number(e.target.value) })}
                className="rounded-md border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Estimated Budget (INR)</label>
            <input
              type="number"
              min={0}
              value={form.estimatedBudgetINR}
              onChange={(e) => setForm({ ...form, estimatedBudgetINR: e.target.value })}
              placeholder="e.g., 180000"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Source</label>
            <select
              value={form.enquirySource}
              onChange={(e) => setForm({ ...form, enquirySource: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="PHONE_CALL">Phone Call</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="WALK_IN">Walk-In</option>
              <option value="REFERRAL">Referral</option>
              <option value="SOCIAL_MEDIA">Social Media</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Priority &amp; Owner</label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="rounded-md border border-slate-300 px-2 py-2 text-xs"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
              <select
                value={form.assignedToId}
                onChange={(e) => setForm({ ...form, assignedToId: e.target.value })}
                className="rounded-md border border-slate-300 px-2 py-2 text-xs"
              >
                <option value="">Assign to me</option>
                {employees.map((emp: any) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Requirements &amp; Notes</label>
            <textarea
              rows={3}
              value={form.additionalRequirements}
              onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-md border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-light"
            >
              Save Lead
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default LeadsPage;
