import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Clock, Plus } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useAuth } from '../../context/AuthContext';
import {
  AdminModal,
  formatDateTimeIN,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

export const FollowUpsPage: React.FC = () => {
  const qc = useQueryClient();
  const { user } = useAuth();
  const { notify } = useAdminToast();

  const [bucket, setBucket] = useState<'all' | 'overdue' | 'today' | 'upcoming' | 'completed'>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<any | null>(null);
  const [newDate, setNewDate] = useState('');

  const [form, setForm] = useState({
    title: '',
    notes: '',
    scheduledAt: '',
    channel: 'PHONE',
    assignedToId: '',
  });

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin', 'follow-ups', bucket],
    queryFn: () => adminApi.listFollowUps({ bucket }),
  });

  const { data: teamData } = useQuery({
    queryKey: ['admin', 'employees-lite'],
    queryFn: () => adminApi.listEmployees(),
  });

  const employees = teamData?.employees || [];

  const handleMarkDone = async (id: string) => {
    await adminApi.updateFollowUp(id, {
      status: 'COMPLETED',
      outcome: 'Completed and logged in CRM.',
    });
    notify('Follow-up marked completed');
    qc.invalidateQueries({ queryKey: ['admin', 'follow-ups'] });
    qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Follow-Up Task Manager</h1>
          <p className="text-xs text-slate-500">
            Track overdue calls, today&apos;s WhatsApp check-ins, and upcoming proposal reminders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
        >
          <Plus className="h-3.5 w-3.5" /> Schedule Follow-Up
        </button>
      </div>

      {/* Bucket Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'all', label: 'All Tasks' },
          { id: 'overdue', label: 'Overdue' },
          { id: 'today', label: "Today's Tasks" },
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'completed', label: 'Completed History' },
        ].map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setBucket(b.id as any)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
              bucket === b.id
                ? 'border-forest bg-forest text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Task &amp; Notes</th>
                <th className="px-4 py-3">Linked Lead / Customer</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Scheduled For</th>
                <th className="px-4 py-3">Assignee</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((f: any) => {
                const isOverdue =
                  f.status === 'PENDING' && new Date(f.scheduledAt) < new Date();
                return (
                  <tr key={f.id} className={isOverdue ? 'bg-rose-50/30' : 'hover:bg-slate-50'}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{f.title}</div>
                      {f.notes && <div className="text-[11px] text-slate-500">{f.notes}</div>}
                    </td>
                    <td className="px-4 py-3">
                      {f.lead ? (
                        <Link
                          to={`/admin/leads/${f.lead.id}`}
                          className="font-medium text-forest hover:underline"
                        >
                          {f.lead.fullName} ({f.lead.leadCode})
                        </Link>
                      ) : f.customer ? (
                        <Link
                          to={`/admin/customers/${f.customer.id}`}
                          className="font-medium text-forest hover:underline"
                        >
                          {f.customer.fullName}
                        </Link>
                      ) : (
                        'General Task'
                      )}
                    </td>
                    <td className="px-4 py-3">{f.channel}</td>
                    <td className="px-4 py-3">
                      <span className={isOverdue ? 'font-semibold text-rose-700' : 'text-slate-700'}>
                        {formatDateTimeIN(f.scheduledAt)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{f.assignedTo?.fullName}</td>
                    <td className="px-4 py-3">
                      <StatusBadge value={isOverdue ? 'OVERDUE' : f.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {f.status !== 'COMPLETED' && (
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMarkDone(f.id)}
                            className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            <Check className="h-3 w-3" /> Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleTarget(f);
                              setNewDate('');
                            }}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Clock className="h-3 w-3" /> Reschedule
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!items.length && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No follow-up tasks in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Follow-Up Modal */}
      <AdminModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Schedule New Follow-Up"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminApi.createFollowUp({
              ...form,
              assignedToId: form.assignedToId || user!.id,
            });
            notify('Follow-up scheduled');
            setCreateOpen(false);
            setForm({ title: '', notes: '', scheduledAt: '', channel: 'PHONE', assignedToId: '' });
            qc.invalidateQueries({ queryKey: ['admin', 'follow-ups'] });
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">Task Summary *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Date &amp; Time *</label>
              <input
                type="datetime-local"
                required
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Channel</label>
              <select
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="PHONE">Phone Call</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="EMAIL">Email</option>
                <option value="MEETING">Meeting</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Assign To</label>
            <select
              value={form.assignedToId}
              onChange={(e) => setForm({ ...form, assignedToId: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="">Assign to myself</option>
              {employees.map((emp: any) => (
                <option key={emp.id} value={emp.id}>
                  {emp.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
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
              Save Follow-Up
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Reschedule Modal */}
      <AdminModal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Follow-Up"
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!rescheduleTarget) return;
            await adminApi.updateFollowUp(rescheduleTarget.id, { scheduledAt: newDate });
            notify('Follow-up rescheduled');
            setRescheduleTarget(null);
            qc.invalidateQueries({ queryKey: ['admin', 'follow-ups'] });
          }}
          className="space-y-4"
        >
          <p className="text-xs text-slate-600">{rescheduleTarget?.title}</p>
          <div>
            <label className="block text-xs font-medium text-slate-700">New Date &amp; Time *</label>
            <input
              type="datetime-local"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRescheduleTarget(null)}
              className="rounded border border-slate-300 px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Confirm Reschedule
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default FollowUpsPage;
