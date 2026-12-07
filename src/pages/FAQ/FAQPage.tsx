import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, Search } from 'lucide-react';
import { useFaqs } from '../../hooks/useQueries';
import { FAQCategory } from '../../types/travel';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { SEOHead } from '../../components/common/SEOHead';
import { EmptyState } from '../../components/common/EmptyState';

const FAQ_CATEGORIES: ('All' | FAQCategory)[] = [
  'All',
  'Booking',
  'Payments',
  'Cancellations',
  'Destinations',
  'Accommodation',
  'Transportation',
  'Travel Documents',
  'Customized Tours',
];

export const FAQPage: React.FC = () => {
  const { data: faqs = [] } = useFaqs();
  const [selectedCategory, setSelectedCategory] = useState<'All' | FAQCategory>('All');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>('faq-booking-1');

  const filteredFaqs = useMemo(() => {
    return faqs.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !item.question.toLowerCase().includes(q) &&
          !item.answer.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [faqs, selectedCategory, search]);

  const jsonLd = [
    buildBreadcrumbJsonLd([{ label: 'FAQ', href: '/faq' }]),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    },
  ];

  return (
    <>
      <SEOHead
        title="Frequently Asked Questions — Booking, Payments, Cancellations & Custom Travel"
        description="Clear answers covering booking timelines, payment schedules, cancellation terms, accommodations, visas, and bespoke tour customization."
        canonicalPath="/faq"
        jsonLd={jsonLd}
      />

      <section className="border-b border-ivory-border bg-ivory-paper py-16 sm:py-20">
        <div className="container-editorial">
          <Breadcrumbs items={[{ label: 'Frequently Asked Questions' }]} />
          <span className="eyebrow">Planning Clarity</span>
          <h1 className="mt-2 max-w-3xl font-serif text-4xl font-semibold text-forest sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-charcoal-muted">
            Browse answers across all eight planning pillars—from initial inquiry and bespoke route
            design to accommodations, travel documents, and cancellation terms.
          </p>

          <div className="relative mt-7 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-subtle" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search booking, visa, dietary, deposits..."
              aria-label="Search frequently asked questions"
              className="input-editorial pl-10"
            />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-editorial grid gap-10 lg:grid-cols-12">
          {/* Category Sidebar */}
          <aside className="lg:col-span-3">
            <div className="sticky top-28 space-y-1.5 rounded-sm border border-ivory-border bg-ivory-paper p-4">
              <span className="mb-2 block px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">
                Categories
              </span>
              {FAQ_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'bg-forest text-ivory'
                        : 'text-charcoal hover:bg-ivory-stone hover:text-forest'
                    }`}
                  >
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Accordion List */}
          <div className="space-y-4 lg:col-span-9">
            {filteredFaqs.length === 0 ? (
              <EmptyState
                title="No matching questions found"
                description="Try clearing your search or selecting 'All' categories."
                actionLabel="Reset FAQ Search"
                onAction={() => {
                  setSelectedCategory('All');
                  setSearch('');
                }}
              />
            ) : (
              filteredFaqs.map((faq) => {
                const open = openId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-sm border border-ivory-border bg-ivory-paper"
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenId(open ? null : faq.id)}
                      className="flex w-full items-start justify-between gap-4 px-6 py-5 text-left"
                    >
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-clay">
                          {faq.category}
                        </span>
                        <h2 className="mt-1 font-serif text-2xl font-semibold text-forest">
                          {faq.question}
                        </h2>
                      </div>
                      <ChevronDown
                        className={`mt-2 h-4 w-4 shrink-0 text-clay transition-transform ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {open && (
                      <div className="border-t border-ivory-border px-6 pb-6 pt-4 text-sm leading-relaxed text-charcoal-muted">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-sm border border-ivory-border bg-ivory-stone/50 p-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-clay" />
                <div>
                  <h3 className="font-serif text-xl font-semibold text-forest">
                    Have a question specific to your nationality or dates?
                  </h3>
                  <p className="text-xs text-charcoal-muted">
                    Our concierge desk is happy to clarify permits, mobility, or custom routing.
                  </p>
                </div>
              </div>
              <Link to="/contact" className="btn-primary text-xs uppercase tracking-[0.14em]">
                Ask a Specialist
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default FAQPage;
