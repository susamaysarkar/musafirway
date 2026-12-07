import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Eye, EyeOff, Plus, Search, Star, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { QUERY_KEYS } from '../../hooks/useQueries';
import {
  AdminModal,
  ConfirmDialog,
  formatINR,
  StatusBadge,
  TableSkeleton,
  useAdminToast,
} from '../../components/admin/AdminUI';

const IMAGE_PRESETS = [
  'kashmir-dal',
  'kashmir-peaks',
  'rajasthan-palace',
  'varanasi-ghats',
  'kerala-backwaters',
  'darjeeling-tea',
  'andaman-cove',
  'andaman-goa',
  'hampi-boulders',
  'india-safari',
  'ladakh',
  'dubai-singapore',
  'maldives-asia',
  'dolomites',
  'kyoto',
  'amalfi',
  'bali',
  'lofoten',
  'patagonia',
  'marrakech',
];

export const AdminDestinationsPage: React.FC = () => {
  const qc = useQueryClient();
  const { notify } = useAdminToast();

  const [search, setSearch] = useState('');
  const [scopeFilter, setScopeFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

  const [form, setForm] = useState<any>({
    id: '',
    name: '',
    country: 'India',
    scope: 'domestic',
    indiaRegion: 'North India',
    region: 'Asia',
    tagline: '',
    shortDescription: '',
    bestTimeToVisit: 'October – March',
    suggestedDuration: '5 to 7 Days',
    startingPriceUSD: 620,
    startingPriceINR: 52390,
    heroImageKey: 'kashmir-dal',
    thingsToDoText: '',
    travelTipsText: '',
    seoTitle: '',
    seoDescription: '',
    featured: false,
    isPublished: true,
  });

  const { data: destinations = [], isLoading } = useQuery({
    queryKey: ['admin', 'destinations'],
    queryFn: () => adminApi.listDestinations(),
  });

  const filtered = destinations.filter((d) => {
    if (scopeFilter !== 'ALL' && d.scope !== scopeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        (d.indiaRegion || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openEditor = (dest?: any) => {
    if (dest) {
      setForm({
        ...dest,
        heroImageKey: dest.heroImage?.key || 'kashmir-dal',
        thingsToDoText: (dest.thingsToDo || []).join('\n'),
        travelTipsText: (dest.travelTips || []).join('\n'),
      });
    } else {
      setForm({
        id: '',
        name: '',
        country: 'India',
        scope: 'domestic',
        indiaRegion: 'North India',
        region: 'Asia',
        tagline: '',
        shortDescription: '',
        bestTimeToVisit: 'October – March',
        suggestedDuration: '5 to 7 Days',
        startingPriceUSD: 620,
        startingPriceINR: 52390,
        heroImageKey: 'kashmir-dal',
        thingsToDoText: 'Guided heritage walk\nLocal culinary tasting',
        travelTipsText: 'Carry comfortable walking footwear',
        seoTitle: '',
        seoDescription: '',
        featured: false,
        isPublished: true,
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.upsertDestination({
        ...form,
        startingPriceUSD: Number(form.startingPriceUSD),
        startingPriceINR: Number(form.startingPriceINR),
        heroImage: { key: form.heroImageKey, alt: `${form.name}, ${form.country}` },
        thingsToDo: String(form.thingsToDoText || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        travelTips: String(form.travelTipsText || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      notify('Destination saved & synchronized with public website');
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ['admin', 'destinations'] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.destinations });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleImageUpload = async (file?: File) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await adminApi.uploadFile(fd);
    setForm((prev: any) => ({ ...prev, heroImageKey: res.asset.fileUrl }));
    notify('Custom destination image uploaded');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Destination Catalog ({destinations.length})
          </h1>
          <p className="text-xs text-slate-500">
            Create, edit, feature, publish, or unpublish Indian &amp; International destinations. Published records sync live with /destinations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
        >
          <Plus className="h-3.5 w-3.5" /> Add Destination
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
            placeholder="Search destination, state/region, or country…"
            className="w-full rounded-md border border-slate-200 py-1.5 pl-8 pr-3 text-xs"
          />
        </div>
        <select
          value={scopeFilter}
          onChange={(e) => setScopeFilter(e.target.value)}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-xs"
        >
          <option value="ALL">All Scopes ({destinations.length})</option>
          <option value="domestic">India · Domestic</option>
          <option value="international">International</option>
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
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Scope / Zone</th>
                  <th className="px-4 py-3">Best Season &amp; Duration</th>
                  <th className="px-4 py-3">Starting Tariff</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 font-semibold text-slate-900">
                        <span>{d.name}</span>
                        {d.featured && (
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">/{d.slug}</div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={d.scope || 'domestic'} />
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {d.indiaRegion || `${d.country} · ${d.region}`}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{d.bestTimeToVisit}</div>
                      <div className="text-[11px] text-slate-400">{d.suggestedDuration}</div>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <div className="font-semibold text-slate-900">
                        {formatINR(d.startingPriceINR || d.startingPriceUSD * 84.5)}
                      </div>
                      <div className="text-[11px] text-slate-400">${d.startingPriceUSD} USD</div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApi.upsertDestination({
                            ...d,
                            isPublished: !d.isPublished,
                          });
                          notify(d.isPublished ? 'Unpublished destination' : 'Published destination');
                          qc.invalidateQueries({ queryKey: ['admin', 'destinations'] });
                          qc.invalidateQueries({ queryKey: QUERY_KEYS.destinations });
                        }}
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium ${
                          d.isPublished
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {d.isPublished ? (
                          <>
                            <Eye className="h-3 w-3" /> Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Draft
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditor(d)}
                          className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Edit destination"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(d)}
                          className="rounded border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete destination"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit Destination: ${form.name}` : 'Create New Destination'}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Destination Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Scope &amp; Country *</label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <select
                value={form.scope}
                onChange={(e) =>
                  setForm({
                    ...form,
                    scope: e.target.value,
                    country: e.target.value === 'domestic' ? 'India' : form.country,
                  })
                }
                className="rounded border border-slate-300 px-2.5 py-2 text-xs"
              >
                <option value="domestic">Domestic (India)</option>
                <option value="international">International</option>
              </select>
              <input
                required
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {form.scope === 'domestic' ? (
            <div>
              <label className="block text-xs font-medium text-slate-700">Indian Sub-Region</label>
              <select
                value={form.indiaRegion || 'North India'}
                onChange={(e) => setForm({ ...form, indiaRegion: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="North India">North India</option>
                <option value="South India">South India</option>
                <option value="East & Northeast India">East &amp; Northeast India</option>
                <option value="West & Central India">West &amp; Central India</option>
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-700">World Region</label>
              <select
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="Asia">Asia</option>
                <option value="Middle East">Middle East</option>
                <option value="Europe">Europe</option>
                <option value="Africa">Africa</option>
                <option value="Americas">Americas</option>
                <option value="Oceania">Oceania</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Starting Price (USD / INR)
            </label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <input
                type="number"
                value={form.startingPriceUSD}
                onChange={(e) => {
                  const usd = Number(e.target.value);
                  setForm({
                    ...form,
                    startingPriceUSD: usd,
                    startingPriceINR: Math.round(usd * 84.5),
                  });
                }}
                placeholder="USD"
                className="rounded border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={form.startingPriceINR}
                onChange={(e) => setForm({ ...form, startingPriceINR: Number(e.target.value) })}
                placeholder="INR"
                className="rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Best Time to Visit</label>
            <input
              value={form.bestTimeToVisit}
              onChange={(e) => setForm({ ...form, bestTimeToVisit: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Suggested Duration</label>
            <input
              value={form.suggestedDuration}
              onChange={(e) => setForm({ ...form, suggestedDuration: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">
              Hero Image Preset or Upload Custom Photo
            </label>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <select
                value={IMAGE_PRESETS.includes(form.heroImageKey) ? form.heroImageKey : 'kashmir-dal'}
                onChange={(e) => setForm({ ...form, heroImageKey: e.target.value })}
                className="rounded border border-slate-300 px-3 py-2 text-xs"
              >
                {IMAGE_PRESETS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
                <Upload className="h-3.5 w-3.5" /> Upload Image
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0])}
                />
              </label>
              <span className="truncate text-[11px] text-slate-500">Active: {form.heroImageKey}</span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Short Description *</label>
            <textarea
              rows={2}
              required
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Activities / Things To Do (One per line)
            </label>
            <textarea
              rows={3}
              value={form.thingsToDoText}
              onChange={(e) => setForm({ ...form, thingsToDoText: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Travel Tips (One per line)
            </label>
            <textarea
              rows={3}
              value={form.travelTipsText}
              onChange={(e) => setForm({ ...form, travelTipsText: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">SEO Title</label>
            <input
              value={form.seoTitle || ''}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">SEO Description</label>
            <input
              value={form.seoDescription || ''}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex items-center gap-6 sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.featured)}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Mark as Featured Destination
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.isPublished)}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published on Public Website
            </label>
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
              Save Destination
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Destination"
        description={`Remove "${deleteTarget?.name}" from the active destination catalog?`}
        confirmLabel="Delete Destination"
        destructive
        onConfirm={async () => {
          await adminApi.deleteDestination(deleteTarget.id);
          notify('Destination removed');
          setDeleteTarget(null);
          qc.invalidateQueries({ queryKey: ['admin', 'destinations'] });
          qc.invalidateQueries({ queryKey: QUERY_KEYS.destinations });
        }}
      />
    </div>
  );
};

export default AdminDestinationsPage;
