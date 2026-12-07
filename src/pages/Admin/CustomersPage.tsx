import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  AdminModal,
  formatDateIN,
  formatINR,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

export const CustomersPage: React.FC = () => {
  const qc = useQueryClient();
  const { notify } = useAdminToast();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    whatsapp: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    category: 'REGULAR',
    notes: '',
  });

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['admin', 'customers', search, category],
    queryFn: () => adminApi.listCustomers({ search, category }),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createCustomer(form);
      notify('Customer record created');
      setCreateOpen(false);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        whatsapp: '',
        address: '',
        city: '',
        state: '',
        country: 'India',
        category: 'REGULAR',
        notes: '',
      });
      qc.invalidateQueries({ queryKey: ['admin', 'customers'] });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create customer', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Customer Directory</h1>
          <p className="text-xs text-slate-500">
            Centralized deduplicated traveller accounts with lifetime spending, booking history, and KYC documents.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
        >
          <Plus className="h-3.5 w-3.5" /> Add Customer
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3.5 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, CUS-code, email, phone, or city…"
            className="w-full rounded-md border border-slate-200 py-1.5 pl-8 pr-3 text-xs focus:border-forest focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="ALL">All Customer Segments</option>
          <option value="VIP">VIP</option>
          <option value="FAMILY">Family</option>
          <option value="HONEYMOON">Honeymoon</option>
          <option value="CORPORATE">Corporate</option>
          <option value="REGULAR">Regular</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Bookings</th>
                  <th className="px-4 py-3">Total Spending</th>
                  <th className="px-4 py-3">Upcoming / Last Trip</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c: any) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/customers/${c.id}`}
                        className="font-semibold text-slate-900 hover:text-forest"
                      >
                        {c.fullName}
                      </Link>
                      <div className="text-[11px] text-slate-500">
                        {c.customerCode} · {c.email}
                      </div>
                      <div className="text-[11px] text-slate-400">{c.phone}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {[c.city, c.state, c.country].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={c.category} />
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-slate-800">
                      {c.totalBookings}
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-slate-900">
                      {formatINR(c.totalSpendingINR)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {c.upcomingTrip ? (
                        <div>
                          <span className="font-medium text-emerald-700">
                            Upcoming: {c.upcomingTrip.destinationName}
                          </span>
                          <div className="text-[11px] text-slate-400">
                            {formatDateIN(c.upcomingTrip.departureDate)}
                          </div>
                        </div>
                      ) : c.lastBooking ? (
                        <div>
                          <span className="text-slate-700">{c.lastBooking.bookingCode}</span>
                          <div className="text-[11px] text-slate-400">
                            {formatDateIN(c.lastBooking.departureDate)}
                          </div>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={c.status} />
                    </td>
                  </tr>
                ))}
                {!customers.length && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add New Customer"
        subtitle="Automatically checks for duplicate email or phone records."
      >
        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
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
            <label className="block text-xs font-medium text-slate-700">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Phone *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Segment Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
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
            <label className="block text-xs font-medium text-slate-700">City</label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">State &amp; Country</label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <input
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="State"
                className="rounded border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="Country"
                className="rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Guest Preferences &amp; Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
              Create Customer
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default CustomersPage;
