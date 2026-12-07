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

const ALL_COLLECTIONS = [
  'Domestic Tour Packages',
  'International Tour Packages',
  'Family Packages',
  'Honeymoon Packages',
  'Adventure Packages',
  'Weekend Getaways',
  'Group Tours',
  'Customized Packages',
];

export const AdminPackagesPage: React.FC = () => {
  const qc = useQueryClient();
  const { notify } = useAdminToast();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

  const [form, setForm] = useState<any>({
    id: '',
    title: '',
    subtitle: '',
    destinationSlug: 'kashmir',
    destinationName: 'Kashmir',
    country: 'India',
    scope: 'domestic',
    category: 'Family & Honeymoon',
    packageCategories: ['Domestic Tour Packages', 'Customized Packages'],
    durationDays: 6,
    durationLabel: '6 Days / 5 Nights',
    startingPriceUSD: 680,
    basePriceINR: 57460,
    discountPercent: 0,
    heroImageKey: 'kashmir-dal',
    highlightsText: '',
    includedText: '',
    excludedText: '',
    transportSummary: 'Private AC SUV & airport transfers',
    featured: true,
    isPublished: true,
    itinerary: [
      {
        day: 1,
        title: 'Arrival & Welcome',
        location: 'Srinagar',
        summary: 'Private airport meet & assist followed by sunset shikara ride.',
        accommodation: 'Heritage Houseboat',
        meals: 'Dinner',
      },
    ],
  });

  const { data: tours = [], isLoading } = useQuery({
    queryKey: ['admin', 'tours'],
    queryFn: () => adminApi.listTours(),
  });

  const { data: destinations = [] } = useQuery({
    queryKey: ['admin', 'destinations'],
    queryFn: () => adminApi.listDestinations(),
  });

  const filtered = tours.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.destinationName.toLowerCase().includes(q) ||
      t.country.toLowerCase().includes(q)
    );
  });

  const openEditor = (pkg?: any) => {
    if (pkg) {
      setForm({
        ...pkg,
        heroImageKey: pkg.heroImage?.key || 'kashmir-dal',
        highlightsText: (pkg.highlights || []).join('\n'),
        includedText: (pkg.included || []).join('\n'),
        excludedText: (pkg.excluded || []).join('\n'),
        itinerary: (pkg.itinerary || []).map((d: any) => ({
          day: d.day,
          title: d.title,
          location: d.location,
          summary: d.summary,
          accommodation: d.accommodation,
          meals: d.meals,
        })),
      });
    } else {
      setForm({
        id: '',
        title: '',
        subtitle: '',
        destinationSlug: 'kashmir',
        destinationName: 'Kashmir',
        country: 'India',
        scope: 'domestic',
        category: 'Family & Honeymoon',
        packageCategories: ['Domestic Tour Packages', 'Customized Packages'],
        durationDays: 6,
        durationLabel: '6 Days / 5 Nights',
        startingPriceUSD: 680,
        basePriceINR: 57460,
        discountPercent: 0,
        heroImageKey: 'kashmir-dal',
        highlightsText: 'Private guided sightseeing\nHandpicked boutique stays',
        includedText: 'Accommodation with daily breakfast\nPrivate chauffeured transfers',
        excludedText: 'Airfare & personal expenses',
        transportSummary: 'Private AC vehicle & airport transfers',
        featured: false,
        isPublished: true,
        itinerary: [
          {
            day: 1,
            title: 'Arrival & Leisure Check-In',
            location: 'Kashmir',
            summary: 'Private transfer to boutique property and evening walk.',
            accommodation: 'Boutique Heritage Stay',
            meals: 'Breakfast & Dinner',
          },
        ],
      });
    }
    setModalOpen(true);
  };

  const toggleCollection = (col: string) => {
    const curr: string[] = form.packageCategories || [];
    setForm({
      ...form,
      packageCategories: curr.includes(col)
        ? curr.filter((c) => c !== col)
        : [...curr, col],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.upsertTour({
        ...form,
        durationDays: Number(form.durationDays),
        durationLabel: `${form.durationDays} Days / ${Math.max(1, Number(form.durationDays) - 1)} Nights`,
        startingPriceUSD: Number(form.startingPriceUSD),
        basePriceINR: Number(form.basePriceINR),
        discountPercent: Number(form.discountPercent || 0),
        heroImage: { key: form.heroImageKey, alt: form.title },
        highlights: String(form.highlightsText || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        included: String(form.includedText || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        excluded: String(form.excludedText || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        itinerary: (form.itinerary || []).map((d: any, idx: number) => ({
          day: idx + 1,
          title: d.title,
          location: d.location,
          summary: d.summary,
          activities: [d.summary],
          accommodation: d.accommodation,
          accommodationTier: 'Boutique 4-Star / Heritage',
          transport: form.transportSummary,
          meals: d.meals || 'Breakfast',
        })),
      });
      notify('Tour package & itinerary saved and synced with public website');
      setModalOpen(false);
      qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.tours });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save package', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Tour Package &amp; Itinerary Manager ({tours.length})
          </h1>
          <p className="text-xs text-slate-500">
            Manage domestic &amp; international packages, 8 collection tags, INR/USD pricing, and day-by-day itineraries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-light"
        >
          <Plus className="h-3.5 w-3.5" /> Create Package
        </button>
      </div>

      {/* Search */}
      <div className="rounded-lg border border-slate-200 bg-white p-3.5">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages by title, destination, or country…"
            className="w-full rounded-md border border-slate-200 py-1.5 pl-8 pr-3 text-xs"
          />
        </div>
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
                  <th className="px-4 py-3">Tour Package</th>
                  <th className="px-4 py-3">Destination &amp; Scope</th>
                  <th className="px-4 py-3">Duration &amp; Days</th>
                  <th className="px-4 py-3">Base Price</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                        <span>{t.title}</span>
                        {t.featured && (
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {(t.packageCategories || []).slice(0, 2).join(' · ')}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{t.destinationName}</div>
                      <StatusBadge value={t.scope || 'domestic'} className="mt-0.5" />
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{t.durationLabel}</div>
                      <div className="text-[11px] text-slate-400">
                        {t.itinerary?.length || 0} itinerary days
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <div className="font-semibold text-slate-900">
                        {formatINR(t.basePriceINR || t.startingPriceUSD * 84.5)}
                      </div>
                      <div className="text-[11px] text-slate-400">${t.startingPriceUSD} USD</div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApi.upsertTour({ ...t, isPublished: !t.isPublished });
                          notify(t.isPublished ? 'Package unpublished' : 'Package published');
                          qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
                          qc.invalidateQueries({ queryKey: QUERY_KEYS.tours });
                        }}
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium ${
                          t.isPublished
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {t.isPublished ? (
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
                          onClick={() => openEditor(t)}
                          className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          className="rounded border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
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

      {/* Package & Itinerary Editor Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit Package: ${form.title}` : 'Create New Tour Package'}
        maxWidthClass="max-w-4xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Package Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Primary Destination *</label>
              <select
                value={form.destinationSlug}
                onChange={(e) => {
                  const d = destinations.find((x) => x.slug === e.target.value);
                  if (d) {
                    setForm({
                      ...form,
                      destinationSlug: d.slug,
                      destinationName: d.name,
                      country: d.country,
                      scope: d.scope || 'domestic',
                    });
                  }
                }}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.slug}>
                    {d.name} ({d.country})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">Subtitle *</label>
              <input
                required
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Duration (Days)</label>
              <input
                type="number"
                min={2}
                max={30}
                value={form.durationDays}
                onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Price (USD / INR / Discount %)
              </label>
              <div className="mt-1 grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={form.startingPriceUSD}
                  onChange={(e) => {
                    const usd = Number(e.target.value);
                    setForm({
                      ...form,
                      startingPriceUSD: usd,
                      basePriceINR: Math.round(usd * 84.5),
                    });
                  }}
                  placeholder="USD"
                  className="rounded border border-slate-300 px-2.5 py-2 text-xs"
                />
                <input
                  type="number"
                  value={form.basePriceINR}
                  onChange={(e) => setForm({ ...form, basePriceINR: Number(e.target.value) })}
                  placeholder="INR"
                  className="rounded border border-slate-300 px-2.5 py-2 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={form.discountPercent || 0}
                  onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
                  placeholder="Disc %"
                  className="rounded border border-slate-300 px-2.5 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Collection Pills */}
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Package Collection Categories
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {ALL_COLLECTIONS.map((col) => {
                const active = (form.packageCategories || []).includes(col);
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => toggleCollection(col)}
                    className={`rounded border px-2.5 py-1 text-[11px] font-medium ${
                      active
                        ? 'border-forest bg-forest text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {col}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Image Upload / Key */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-medium text-slate-700">Hero Image Key / Upload:</label>
            <input
              value={form.heroImageKey}
              onChange={(e) => setForm({ ...form, heroImageKey: e.target.value })}
              className="rounded border border-slate-300 px-3 py-1.5 text-xs"
            />
            <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" /> Upload Photo
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const fd = new FormData();
                  fd.append('file', f);
                  const res = await adminApi.uploadFile(fd);
                  setForm((p: any) => ({ ...p, heroImageKey: res.asset.fileUrl }));
                  notify('Uploaded package image');
                }}
              />
            </label>
          </div>

          {/* Highlights, Included, Excluded */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Highlights (1 per line)
              </label>
              <textarea
                rows={3}
                value={form.highlightsText}
                onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Inclusions (1 per line)
              </label>
              <textarea
                rows={3}
                value={form.includedText}
                onChange={(e) => setForm({ ...form, includedText: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Exclusions (1 per line)
              </label>
              <textarea
                rows={3}
                value={form.excludedText}
                onChange={(e) => setForm({ ...form, excludedText: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-xs"
              />
            </div>
          </div>

          {/* Day-by-Day Itinerary Builder */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Day-by-Day Itinerary ({form.itinerary?.length || 0} Days)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    itinerary: [
                      ...(form.itinerary || []),
                      {
                        day: (form.itinerary?.length || 0) + 1,
                        title: `Day ${(form.itinerary?.length || 0) + 1} Exploration`,
                        location: form.destinationName,
                        summary: '',
                        accommodation: 'Boutique Stay',
                        meals: 'Breakfast',
                      },
                    ],
                  })
                }
                className="rounded bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                + Add Day
              </button>
            </div>

            <div className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {(form.itinerary || []).map((day: any, idx: number) => (
                <div key={idx} className="rounded border border-slate-200 bg-white p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-forest">Day {idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          itinerary: form.itinerary.filter((_: any, i: number) => i !== idx),
                        })
                      }
                      className="text-[11px] text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    <input
                      placeholder="Day Title"
                      value={day.title}
                      onChange={(e) => {
                        const copy = [...form.itinerary];
                        copy[idx] = { ...copy[idx], title: e.target.value };
                        setForm({ ...form, itinerary: copy });
                      }}
                      className="rounded border border-slate-300 px-2.5 py-1.5"
                    />
                    <input
                      placeholder="Location"
                      value={day.location}
                      onChange={(e) => {
                        const copy = [...form.itinerary];
                        copy[idx] = { ...copy[idx], location: e.target.value };
                        setForm({ ...form, itinerary: copy });
                      }}
                      className="rounded border border-slate-300 px-2.5 py-1.5"
                    />
                    <input
                      placeholder="Accommodation"
                      value={day.accommodation}
                      onChange={(e) => {
                        const copy = [...form.itinerary];
                        copy[idx] = { ...copy[idx], accommodation: e.target.value };
                        setForm({ ...form, itinerary: copy });
                      }}
                      className="rounded border border-slate-300 px-2.5 py-1.5"
                    />
                  </div>
                  <input
                    placeholder="Day summary & key experiences"
                    value={day.summary}
                    onChange={(e) => {
                      const copy = [...form.itinerary];
                      copy[idx] = { ...copy[idx], summary: e.target.value };
                      setForm({ ...form, itinerary: copy });
                    }}
                    className="mt-2 w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-5">
              <label className="inline-flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(form.featured)}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured Package
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(form.isPublished)}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                Published
              </label>
            </div>

            <div className="flex gap-2">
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
                Save Tour Package
              </button>
            </div>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Tour Package"
        description={`Remove "${deleteTarget?.title}" from the catalog?`}
        confirmLabel="Delete Package"
        destructive
        onConfirm={async () => {
          await adminApi.deleteTour(deleteTarget.id);
          notify('Tour package removed');
          setDeleteTarget(null);
          qc.invalidateQueries({ queryKey: ['admin', 'tours'] });
          qc.invalidateQueries({ queryKey: QUERY_KEYS.tours });
        }}
      />
    </div>
  );
};

export default AdminPackagesPage;
