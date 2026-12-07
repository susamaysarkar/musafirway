import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, ShieldCheck, UserCheck, UserX } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  AdminModal,
  formatDateTimeIN,
  formatINR,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

export const EmployeesPage: React.FC = () => {
  const qc = useQueryClient();
  const { notify } = useAdminToast();
  const [activeTab, setActiveTab] = useState<'directory' | 'rbac'>('directory');
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    roleName: 'SALES_EXECUTIVE',
    department: 'Sales & Concierge',
    designation: 'Travel Specialist',
    monthlyTargetRevenueINR: 1500000,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'employees'],
    queryFn: () => adminApi.listEmployees(),
  });

  const employees = data?.employees || [];
  const roles = data?.roles || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createEmployee(form);
      notify('Employee account created with RBAC permissions');
      setCreateOpen(false);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        roleName: 'SALES_EXECUTIVE',
        department: 'Sales & Concierge',
        designation: 'Travel Specialist',
        monthlyTargetRevenueINR: 1500000,
      });
      qc.invalidateQueries({ queryKey: ['admin', 'employees'] });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create employee', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Employees &amp; Role-Based Access Control (RBAC)
          </h1>
          <p className="text-xs text-slate-500">
            Manage staff credentials, 7 granular role matrices, active status, and CRM/booking workload metrics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
        >
          <Plus className="h-3.5 w-3.5" /> Add Employee
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('directory')}
          className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
            activeTab === 'directory' ? 'bg-forest text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Staff Directory &amp; Workload ({employees.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('rbac')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold ${
            activeTab === 'rbac' ? 'bg-forest text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> 7-Role Permission Matrix
        </button>
      </div>

      {activeTab === 'directory' && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          {isLoading ? (
            <TableSkeleton rows={6} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Workload &amp; Revenue</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last Login</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((emp: any) => (
                    <tr key={emp.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{emp.fullName}</div>
                        <div className="text-[11px] text-slate-500">
                          {emp.email} · {emp.employeeCode}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={emp.role}
                          onChange={async (e) => {
                            try {
                              await adminApi.updateEmployee(emp.id, { roleName: e.target.value });
                              notify(`Updated ${emp.fullName} to ${e.target.value}`);
                              qc.invalidateQueries({ queryKey: ['admin', 'employees'] });
                            } catch (err) {
                              notify(err instanceof Error ? err.message : 'Update failed', 'error');
                            }
                          }}
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                        >
                          {roles
                            .filter((r: any) => r.name !== 'CUSTOMER')
                            .map((r: any) => (
                              <option key={r.id} value={r.name}>
                                {r.label}
                              </option>
                            ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <div>{emp.department}</div>
                        <div className="text-[11px] text-slate-400">{emp.designation}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <div>
                          <span className="font-semibold text-slate-900">
                            {emp.metrics?.totalLeads || 0}
                          </span>{' '}
                          leads ({emp.metrics?.conversionRate || 0}% conv.) ·{' '}
                          <span className="font-semibold text-slate-900">
                            {emp.metrics?.bookingsCount || 0}
                          </span>{' '}
                          bookings
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Managed: {formatINR(emp.metrics?.revenueManagedINR || 0)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge value={emp.isActive ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {emp.lastLoginAt ? formatDateTimeIN(emp.lastLoginAt) : 'Never'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await adminApi.updateEmployee(emp.id, { isActive: !emp.isActive });
                              notify(
                                emp.isActive
                                  ? `Deactivated ${emp.fullName}`
                                  : `Activated ${emp.fullName}`
                              );
                              qc.invalidateQueries({ queryKey: ['admin', 'employees'] });
                            } catch (err) {
                              notify(err instanceof Error ? err.message : 'Action denied', 'error');
                            }
                          }}
                          className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-medium ${
                            emp.isActive
                              ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {emp.isActive ? (
                            <>
                              <UserX className="h-3 w-3" /> Deactivate
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3 w-3" /> Activate
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'rbac' && (
        <div className="grid gap-4 md:grid-cols-2">
          {roles.map((r: any) => (
            <div key={r.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{r.label}</h3>
                  <div className="font-mono text-[11px] text-slate-400">{r.name}</div>
                </div>
                <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-xs font-semibold text-forest">
                  {r.permissions?.length || 0} API Permissions
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600">{r.description}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {(r.permissions || []).map((p: any) => (
                  <span
                    key={p.code}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-700"
                  >
                    {p.code}
                  </span>
                ))}
                {(r.permissions || []).length === 0 && (
                  <span className="text-xs italic text-slate-400">
                    Public customer scope only (no admin API permissions)
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Employee Modal */}
      <AdminModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Provision Employee Account"
      >
        <form onSubmit={handleCreate} className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Full Name *</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Work Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Initial Password (min 8 chars) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">RBAC Role *</label>
            <select
              value={form.roleName}
              onChange={(e) => setForm({ ...form, roleName: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="MANAGER">Admin / Manager</option>
              <option value="SALES_EXECUTIVE">Sales / Travel Executive</option>
              <option value="BOOKING_EXECUTIVE">Booking / Operations Executive</option>
              <option value="ACCOUNTANT">Accountant / Finance</option>
              <option value="CONTENT_MANAGER">Content Manager</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Department</label>
            <input
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Designation</label>
            <input
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Create Account
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default EmployeesPage;
