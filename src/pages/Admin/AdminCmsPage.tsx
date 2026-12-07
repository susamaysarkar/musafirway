import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { QUERY_KEYS, useSiteConfig } from '../../hooks/useQueries';
import {
  AdminModal,
  formatDateIN,
  StatusBadge,
  useAdminToast,
} from '../../components/admin/AdminUI';

type CmsTab =
  | 'services'
  | 'blogs'
  | 'reviews'
  | 'faqs'
  | 'homepage'
  | 'contact'
  | 'legal-seo'
  | 'subscribers';

export const AdminCmsPage: React.FC = () => {
  const qc = useQueryClient();
  const { notify } = useAdminToast();
  const [tab, setTab] = useState<CmsTab>('services');

  const { data: siteConfig } = useSiteConfig();
  const [cfgDraft, setCfgDraft] = useState<any>({});

  useEffect(() => {
    if (siteConfig) {
      setCfgDraft({
        ...siteConfig,
        instagram: siteConfig.socialLinks?.instagram || '',
        linkedin: siteConfig.socialLinks?.linkedin || '',
        pinterest: siteConfig.socialLinks?.pinterest || '',
        youtube: siteConfig.socialLinks?.youtube || '',
        seoTitle: siteConfig.seoDefaults?.defaultTitle || '',
        seoDesc: siteConfig.seoDefaults?.defaultDescription || '',
      });
    }
  }, [siteConfig]);

  const { data: services = [] } = useQuery({
    queryKey: ['admin', 'services'],
    queryFn: () => adminApi.listServices(),
  });
  const { data: blogs = [] } = useQuery({
    queryKey: ['admin', 'blogs'],
    queryFn: () => adminApi.listBlogs(),
  });
  const { data: reviews = [] } = useQuery({
    queryKey: ['admin', 'reviews'],
    queryFn: () => adminApi.listReviews(),
  });
  const { data: faqs = [] } = useQuery({
    queryKey: ['admin', 'faqs'],
    queryFn: () => adminApi.listFaqs(),
  });
  const { data: subscribers = [] } = useQuery({
    queryKey: ['admin', 'subscribers'],
    queryFn: () => adminApi.listSubscribers(),
  });

  // Modals for Blog & FAQ creation
  const [blogModal, setBlogModal] = useState(false);
  const [blogForm, setBlogForm] = useState({
    title: '',
    excerpt: '',
    category: 'Destination Guides',
    authorName: 'MusafirWay Editorial',
    coverKey: 'kashmir-dal',
    bodyParagraph: '',
  });

  const [faqModal, setFaqModal] = useState(false);
  const [faqForm, setFaqForm] = useState({
    category: 'Booking',
    question: '',
    answer: '',
    featuredOnHome: true,
  });

  const saveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminApi.updateSiteConfig({
      brandName: cfgDraft.brandName,
      brandTagline: cfgDraft.brandTagline,
      heroHeadline: cfgDraft.heroHeadline,
      heroSubheadline: cfgDraft.heroSubheadline,
      contactEmail: cfgDraft.contactEmail,
      contactPhone: cfgDraft.contactPhone,
      whatsappNumber: cfgDraft.whatsappNumber,
      officeAddressPlaceholder: cfgDraft.officeAddressPlaceholder,
      businessHours: cfgDraft.businessHours,
      googleMapsEmbedUrl: cfgDraft.googleMapsEmbedUrl,
      legalEntityPlaceholder: cfgDraft.legalEntityPlaceholder,
      jurisdictionPlaceholder: cfgDraft.jurisdictionPlaceholder,
      showSampleSeedReviews: cfgDraft.showSampleSeedReviews,
      socialLinks: {
        instagram: cfgDraft.instagram,
        linkedin: cfgDraft.linkedin,
        pinterest: cfgDraft.pinterest,
        youtube: cfgDraft.youtube,
      },
      seoDefaults: {
        defaultTitle: cfgDraft.seoTitle,
        defaultDescription: cfgDraft.seoDesc,
      },
      legalPrivacyContent: cfgDraft.legalPrivacyContent,
      legalTermsContent: cfgDraft.legalTermsContent,
      legalCancellationContent: cfgDraft.legalCancellationContent,
    });
    notify('Website CMS settings saved to PostgreSQL');
    qc.invalidateQueries({ queryKey: QUERY_KEYS.siteConfig });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Website Content Management System</h1>
        <p className="text-xs text-slate-500">
          Manage Travel Services, Journal articles, Reviews moderation, FAQs, Homepage copy, Contact/Maps, Legal pages, SEO, and Newsletter subscribers.
        </p>
      </div>

      {/* CMS Module Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200 pb-2">
        {[
          { id: 'services', label: `Travel Services (${services.length})` },
          { id: 'blogs', label: `Journal / Blog (${blogs.length})` },
          { id: 'reviews', label: `Reviews (${reviews.length})` },
          { id: 'faqs', label: `FAQs (${faqs.length})` },
          { id: 'homepage', label: 'Homepage & Brand' },
          { id: 'contact', label: 'Contact, Socials & Map' },
          { id: 'legal-seo', label: 'Legal Pages & SEO' },
          { id: 'subscribers', label: `Newsletter (${subscribers.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as CmsTab)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${
              tab === t.id
                ? 'bg-forest text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. Travel Services */}
      {tab === 'services' && (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{svc.title}</span>
                  <StatusBadge value={svc.enabled ? 'ACTIVE' : 'INACTIVE'} />
                </div>
                <p className="mt-1 text-xs text-slate-600">{svc.shortDescription}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await adminApi.upsertService({ ...svc, enabled: !svc.enabled });
                  notify(`${svc.title} ${svc.enabled ? 'paused' : 'enabled'}`);
                  qc.invalidateQueries({ queryKey: ['admin', 'services'] });
                  qc.invalidateQueries({ queryKey: QUERY_KEYS.servicesPublic });
                }}
                className="shrink-0 rounded border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
              >
                {svc.enabled ? 'Pause' : 'Enable'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 2. Blogs / Journal */}
      {tab === 'blogs' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setBlogModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Publish Journal Article
            </button>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Published</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {blogs.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{b.title}</td>
                    <td className="px-4 py-3">{b.category}</td>
                    <td className="px-4 py-3">{b.author?.name}</td>
                    <td className="px-4 py-3">{b.publishedAt}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApi.deleteBlog(b.id);
                          notify('Article deleted');
                          qc.invalidateQueries({ queryKey: ['admin', 'blogs'] });
                          qc.invalidateQueries({ queryKey: QUERY_KEYS.blogs });
                        }}
                        className="rounded border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Reviews Moderation */}
      {tab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4 text-xs">
            <span>Display demo seed reviews alongside booking-verified guest submissions</span>
            <input
              type="checkbox"
              checked={Boolean(cfgDraft.showSampleSeedReviews)}
              onChange={async (e) => {
                const next = e.target.checked;
                setCfgDraft({ ...cfgDraft, showSampleSeedReviews: next });
                await adminApi.updateSiteConfig({ showSampleSeedReviews: next });
                qc.invalidateQueries({ queryKey: ['admin', 'reviews'] });
                qc.invalidateQueries({ queryKey: QUERY_KEYS.reviewsPublic });
                notify('Updated seed review visibility');
              }}
            />
          </div>

          <div className="space-y-3">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900">{r.reviewerName}</span>
                    <span className="text-slate-400">({r.bookingReferenceMasked})</span>
                    <StatusBadge value={r.moderationStatus} />
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-800">{r.title}</div>
                  <p className="mt-1 text-xs text-slate-600">{r.comment}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.moderateReview(r.id, 'approved');
                      notify('Review approved');
                      qc.invalidateQueries({ queryKey: ['admin', 'reviews'] });
                      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviewsPublic });
                    }}
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.moderateReview(r.id, 'rejected');
                      notify('Review rejected');
                      qc.invalidateQueries({ queryKey: ['admin', 'reviews'] });
                      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviewsPublic });
                    }}
                    className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. FAQs */}
      {tab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setFaqModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add FAQ
            </button>
          </div>
          <div className="space-y-2.5">
            {faqs.map((f) => (
              <div
                key={f.id}
                className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 text-xs"
              >
                <div>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold">
                    {f.category}
                  </span>
                  <div className="mt-1 font-semibold text-slate-900">{f.question}</div>
                  <p className="mt-1 text-slate-600">{f.answer}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await adminApi.deleteFaq(f.id);
                    notify('FAQ deleted');
                    qc.invalidateQueries({ queryKey: ['admin', 'faqs'] });
                    qc.invalidateQueries({ queryKey: QUERY_KEYS.faqs });
                  }}
                  className="rounded border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Homepage & Brand */}
      {tab === 'homepage' && (
        <form
          onSubmit={saveSiteSettings}
          className="max-w-3xl space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Brand Name</label>
              <input
                value={cfgDraft.brandName || ''}
                onChange={(e) => setCfgDraft({ ...cfgDraft, brandName: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Brand Tagline</label>
              <input
                value={cfgDraft.brandTagline || ''}
                onChange={(e) => setCfgDraft({ ...cfgDraft, brandTagline: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Homepage Hero Headline</label>
            <input
              value={cfgDraft.heroHeadline || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, heroHeadline: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Homepage Hero Subheadline
            </label>
            <textarea
              rows={3}
              value={cfgDraft.heroSubheadline || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, heroSubheadline: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
          >
            Save Homepage &amp; Brand Content
          </button>
        </form>
      )}

      {/* 6. Contact, Socials & Map */}
      {tab === 'contact' && (
        <form
          onSubmit={saveSiteSettings}
          className="grid max-w-3xl gap-4 rounded-lg border border-slate-200 bg-white p-6 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">Contact Email</label>
            <input
              value={cfgDraft.contactEmail || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, contactEmail: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Contact Phone</label>
            <input
              value={cfgDraft.contactPhone || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, contactPhone: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              WhatsApp Number (Digits with country code)
            </label>
            <input
              value={cfgDraft.whatsappNumber || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, whatsappNumber: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Business Hours</label>
            <input
              value={cfgDraft.businessHours || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, businessHours: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Office Address</label>
            <input
              value={cfgDraft.officeAddressPlaceholder || ''}
              onChange={(e) =>
                setCfgDraft({ ...cfgDraft, officeAddressPlaceholder: e.target.value })
              }
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">
              Google Maps Embed URL
            </label>
            <input
              value={cfgDraft.googleMapsEmbedUrl || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, googleMapsEmbedUrl: e.target.value })}
              placeholder="https://www.google.com/maps/embed?pb=..."
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Instagram URL</label>
            <input
              value={cfgDraft.instagram || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, instagram: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">YouTube URL</label>
            <input
              value={cfgDraft.youtube || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, youtube: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Save Contact &amp; Social Settings
            </button>
          </div>
        </form>
      )}

      {/* 7. Legal & SEO */}
      {tab === 'legal-seo' && (
        <form
          onSubmit={saveSiteSettings}
          className="max-w-3xl space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Legal Entity Name</label>
              <input
                value={cfgDraft.legalEntityPlaceholder || ''}
                onChange={(e) =>
                  setCfgDraft({ ...cfgDraft, legalEntityPlaceholder: e.target.value })
                }
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Jurisdiction</label>
              <input
                value={cfgDraft.jurisdictionPlaceholder || ''}
                onChange={(e) =>
                  setCfgDraft({ ...cfgDraft, jurisdictionPlaceholder: e.target.value })
                }
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Default SEO Title</label>
            <input
              value={cfgDraft.seoTitle || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, seoTitle: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Default SEO Meta Description
            </label>
            <textarea
              rows={2}
              value={cfgDraft.seoDesc || ''}
              onChange={(e) => setCfgDraft({ ...cfgDraft, seoDesc: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Privacy Policy Summary</label>
            <textarea
              rows={2}
              value={cfgDraft.legalPrivacyContent || ''}
              onChange={(e) =>
                setCfgDraft({ ...cfgDraft, legalPrivacyContent: e.target.value })
              }
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
          >
            Save Legal &amp; SEO Settings
          </button>
        </form>
      )}

      {/* 8. Newsletter Subscribers */}
      {tab === 'subscribers' && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Subscribed On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subscribers.map((s: any) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{s.email}</td>
                  <td className="px-4 py-3 text-slate-500">{s.source}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={s.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDateIN(s.subscribedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Publish Blog Modal */}
      <AdminModal
        open={blogModal}
        onClose={() => setBlogModal(false)}
        title="Publish Travel Journal Article"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminApi.upsertBlog({
              title: blogForm.title,
              excerpt: blogForm.excerpt,
              category: blogForm.category,
              author: { name: blogForm.authorName, role: 'Travel Specialist' },
              coverImage: { key: blogForm.coverKey, alt: blogForm.title },
              sections: [{ heading: 'Overview', paragraphs: [blogForm.bodyParagraph] }],
              isPublished: true,
              featured: false,
            });
            notify('Journal article published');
            setBlogModal(false);
            qc.invalidateQueries({ queryKey: ['admin', 'blogs'] });
            qc.invalidateQueries({ queryKey: QUERY_KEYS.blogs });
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">Article Title *</label>
            <input
              required
              value={blogForm.title}
              onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Excerpt *</label>
            <input
              required
              value={blogForm.excerpt}
              onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Body Content *</label>
            <textarea
              rows={4}
              required
              value={blogForm.bodyParagraph}
              onChange={(e) => setBlogForm({ ...blogForm, bodyParagraph: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBlogModal(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Publish
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Add FAQ Modal */}
      <AdminModal open={faqModal} onClose={() => setFaqModal(false)} title="Add FAQ Item">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminApi.upsertFaq(faqForm);
            notify('FAQ published');
            setFaqModal(false);
            setFaqForm({ category: 'Booking', question: '', answer: '', featuredOnHome: true });
            qc.invalidateQueries({ queryKey: ['admin', 'faqs'] });
            qc.invalidateQueries({ queryKey: QUERY_KEYS.faqs });
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">Category</label>
            <select
              value={faqForm.category}
              onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="Booking">Booking</option>
              <option value="Payments">Payments</option>
              <option value="Cancellations">Cancellations</option>
              <option value="Destinations">Destinations</option>
              <option value="Customized Tours">Customized Tours</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Question *</label>
            <input
              required
              value={faqForm.question}
              onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Answer *</label>
            <textarea
              rows={3}
              required
              value={faqForm.answer}
              onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFaqModal(false)}
              className="rounded border border-slate-300 px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest px-4 py-2 text-xs font-semibold text-white"
            >
              Save FAQ
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default AdminCmsPage;
