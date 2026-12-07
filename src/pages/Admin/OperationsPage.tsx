import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckSquare, Plus, Square, Users } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import {
  AdminModal,
  formatDateIN,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

export const OperationsPage: React.FC = () => {
  const qc = useQueryClient();
  const { notify } = useAdminToast();
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState<any>({
    id: '',
    title: '',
    tourPackageId: '',
    startDate: new Date(Date.now() + 20 * 86400 * 1000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 26 * 86400 * 1000).toISOString().slice(0, 10),
    capacity: 14,
    status: 'OPEN',
    hotelDetails: '',
    transportDetails: '',
    pickupDropDetails: '',
    roomAllocationNotes: '',
    tourGuideName: '',
    tourGuidePhone: '',
    emergencyContact: '',
    operationalNotes: '',
  });

  const { data: departures = [], isLoading } = useQuery({
    queryKey: ['admin', 'departures'],
    queryFn: () => adminApi.listDepartures(),
  });

  const { data: tours = [] } = useQuery({
    queryKey: ['admin', 'tours-select'],
    queryFn: () => adminApi.listTours(),
  });

  const toggleChecklistItem = async (dep: any, index: number) => {
    const list = Array.isArray(dep.documentChecklist) ? [...dep.documentChecklist] : [];
    list[index] = { ...list[index], completed: !list[index].completed };
    await adminApi.upsertDeparture({
      ...dep,
      documentChecklist: list,
    });
    qc.invalidateQueries({ queryKey: ['admin', 'departures'] });
  };

  const openEdit = (dep?: any) => {
    if (dep) {
      setForm({
        ...dep,
        startDate: new Date(dep.startDate).toISOString().slice(0, 10),
        endDate: new Date(dep.endDate).toISOString().slice(0, 10),
      });
    } else {
      setForm({
        id: '',
        title: '',
        tourPackageId: '',
        startDate: new Date(Date.now() + 20 * 86400 * 1000).toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 26 * 86400 * 1000).toISOString().slice(0, 10),
        capacity: 14,
        status: 'OPEN',
        hotelDetails: '',
        transportDetails: '',
        pickupDropDetails: '',
        roomAllocationNotes: '',
        tourGuideName: '',
        tourGuidePhone: '',
        emergencyContact: '',
        operationalNotes: '',
      });
    }
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Travel Operations &amp; Departure Scheduling
          </h1>
          <p className="text-xs text-slate-500">
            Coordinate group &amp; private departures, hotel/transport logistics, tour guides, rooming lists, and document checklists.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEdit()}
          className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
        >
          <Plus className="h-3.5 w-3.5" /> Schedule Departure
        </button>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="space-y-5">
          {departures.map((dep: any) => {
            const checklist = Array.isArray(dep.documentChecklist) ? dep.documentChecklist : [];
            return (
              <div
                key={dep.id}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-clay">{dep.departureCode}</span>
                      <StatusBadge value={dep.status} />
                      <span className="text-xs text-slate-500">
                        {formatDateIN(dep.startDate)} → {formatDateIN(dep.endDate)}
                      </span>
                    </div>
                    <h2 className="mt-1 text-base font-semibold text-slate-900">{dep.title}</h2>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right text-xs">
                      <div className="font-semibold text-slate-900">
                        <Users className="mr-1 inline h-3.5 w-3.5 text-forest" />
                        {dep.bookedSeats} / {dep.capacity} Travellers Confirmed
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEdit(dep)}
                      className="rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Edit Logistics
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-5 lg:grid-cols-3">
                  {/* Logistics */}
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-700">Hotels &amp; Rooming:</span>
                      <p className="text-slate-600">{dep.hotelDetails || '—'}</p>
                      {dep.roomAllocationNotes && (
                        <p className="text-[11px] text-slate-500">Rooms: {dep.roomAllocationNotes}</p>
                      )}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Transport &amp; Pickup:</span>
                      <p className="text-slate-600">{dep.transportDetails || '—'}</p>
                      <p className="text-[11px] text-slate-500">{dep.pickupDropDetails || ''}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Tour Guide &amp; Emergency:</span>
                      <p className="text-slate-600">
                        {dep.tourGuideName || 'Unassigned'} {dep.tourGuidePhone ? `(${dep.tourGuidePhone})` : ''}
                      </p>
                      <p className="text-[11px] text-rose-700">{dep.emergencyContact || ''}</p>
                    </div>
                  </div>

                  {/* Document Checklist */}
                  <div className="rounded-md bg-slate-50 p-3.5 text-xs">
                    <div className="mb-2 font-semibold text-slate-800">
                      Pre-Departure Document Checklist
                    </div>
                    <div className="space-y-1.5">
                      {checklist.map((item: any, idx: number) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleChecklistItem(dep, idx)}
                          className="flex w-full items-center gap-2 text-left hover:text-forest"
                        >
                          {item.completed ? (
                            <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <Square className="h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <span className={item.completed ? 'line-through text-slate-400' : 'text-slate-700'}>
                            {item.item}
                          </span>
                        </button>
                      ))}
                      {!checklist.length && (
                        <p className="text-slate-400">No checklist items added.</p>
                      )}
                    </div>
                  </div>

                  {/* Connected Bookings & Travellers */}
                  <div className="rounded-md border border-slate-100 p-3.5 text-xs">
                    <div className="mb-2 font-semibold text-slate-800">
                      Assigned Bookings &amp; Manifest
                    </div>
                    <div className="space-y-2">
                      {(dep.bookings || []).map((b: any) => (
                        <div key={b.id} className="rounded bg-slate-50 p-2">
                          <div className="flex justify-between">
                            <Link
                              to={`/admin/bookings/${b.id}`}
                              className="font-semibold text-forest hover:underline"
                            >
                              {b.bookingCode} — {b.customer.fullName}
                            </Link>
                            <span>{b.totalTravellers} Pax</span>
                          </div>
                          {b.specialRequirements && (
                            <div className="mt-0.5 text-[11px] text-amber-800">
                              Note: {b.specialRequirements}
                            </div>
                          )}
                        </div>
                      ))}
                      {!(dep.bookings || []).length && (
                        <p className="text-slate-400">No bookings linked to this departure yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Departure Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Departure Logistics' : 'Schedule New Departure'}
        maxWidthClass="max-w-2xl"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminApi.upsertDeparture({
              ...form,
              documentChecklist: form.documentChecklist || [
                { item: 'Guest Photo IDs / Passports Verified', completed: false },
                { item: 'Hotel & Transport Vouchers Issued', completed: false },
              ],
            });
            notify('Departure saved');
            setModalOpen(false);
            qc.invalidateQueries({ queryKey: ['admin', 'departures'] });
          }}
          className="grid gap-3.5 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Departure Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Tour Package</label>
            <select
              value={form.tourPackageId || ''}
              onChange={(e) => setForm({ ...form, tourPackageId: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="">Custom Group Departure</option>
              {tours.map((t: any) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Capacity &amp; Status</label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                className="rounded border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="rounded border border-slate-300 px-2 py-2 text-xs"
              >
                <option value="SCHEDULED">Scheduled</option>
                <option value="OPEN">Open</option>
                <option value="FULL">Full</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Start Date *</label>
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">End Date *</label>
            <input
              type="date"
              required
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Tour Guide Name</label>
            <input
              value={form.tourGuideName || ''}
              onChange={(e) => setForm({ ...form, tourGuideName: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Tour Guide Phone</label>
            <input
              value={form.tourGuidePhone || ''}
              onChange={(e) => setForm({ ...form, tourGuidePhone: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Hotel &amp; Rooming Details</label>
            <input
              value={form.hotelDetails || ''}
              onChange={(e) => setForm({ ...form, hotelDetails: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">
              Transport &amp; Pickup/Drop-off Details
            </label>
            <input
              value={form.transportDetails || ''}
              onChange={(e) => setForm({ ...form, transportDetails: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Emergency Contact</label>
            <input
              value={form.emergencyContact || ''}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Save Departure
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default OperationsPage;
