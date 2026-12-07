import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, ShieldAlert } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  formatDateTimeIN,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

export const ActivityNotificationsPage: React.FC = () => {
  const qc = useQueryClient();
  const { notify } = useAdminToast();
  const [tab, setTab] = useState<'logs' | 'notifications'>('logs');
  const [moduleFilter, setModuleFilter] = useState('ALL');

  const { data: logs = [], isLoading: logsLoading } = useQuery({
    queryKey: ['admin', 'activity-logs', moduleFilter],
    queryFn: () => adminApi.listActivityLogs(moduleFilter),
  });

  const { data: notifData, isLoading: notifLoading } = useQuery({
    queryKey: ['admin', 'notifications'],
    queryFn: () => adminApi.listNotifications(),
  });

  const notifications = notifData?.items || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Audit Trail &amp; Notification Center
          </h1>
          <p className="text-xs text-slate-500">
            Immutable PostgreSQL activity logs across logins, leads, bookings, payments, refunds, and CMS edits.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('logs')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold ${
              tab === 'logs'
                ? 'bg-forest text-white'
                : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" /> Audit Logs ({logs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('notifications')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold ${
              tab === 'notifications'
                ? 'bg-forest text-white'
                : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            <Bell className="h-3.5 w-3.5" /> Notifications ({notifData?.unreadCount || 0} unread)
          </button>
        </div>
      </div>

      {tab === 'logs' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3.5">
            <label className="text-xs font-medium text-slate-600">Filter by Module:</label>
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="rounded border border-slate-300 px-3 py-1.5 text-xs"
            >
              <option value="ALL">All Modules</option>
              <option value="Auth">Auth</option>
              <option value="CRM">CRM</option>
              <option value="Bookings">Bookings</option>
              <option value="Finance">Finance</option>
              <option value="Catalog">Catalog</option>
              <option value="CMS">CMS</option>
              <option value="Operations">Operations</option>
              <option value="Employees">Employees</option>
              <option value="Documents">Documents</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            {logsLoading ? (
              <TableSkeleton rows={6} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Module</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Summary</th>
                      <th className="px-4 py-3">IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logs.map((log: any) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                          {formatDateTimeIN(log.createdAt)}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {log.actor?.fullName || 'Public / System'}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                          {log.module}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge value={log.action} />
                        </td>
                        <td className="px-4 py-3 text-slate-700">{log.summary}</td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                          {log.ipAddress || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={async () => {
                await adminApi.markAllNotificationsRead();
                notify('All notifications marked read');
                qc.invalidateQueries({ queryKey: ['admin', 'notifications'] });
              }}
              className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
            </button>
          </div>

          {notifLoading ? (
            <TableSkeleton rows={4} />
          ) : (
            notifications.map((n: any) => (
              <div
                key={n.id}
                className={`flex items-start justify-between gap-4 rounded-lg border p-4 ${
                  n.isRead ? 'border-slate-200 bg-white' : 'border-forest/30 bg-emerald-50/30'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <StatusBadge value={n.type} />
                    <span className="font-semibold text-slate-900">{n.title}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{n.message}</p>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {formatDateTimeIN(n.createdAt)}
                  </div>
                </div>
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.markNotificationRead(n.id);
                      qc.invalidateQueries({ queryKey: ['admin', 'notifications'] });
                    }}
                    className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default ActivityNotificationsPage;
