import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Search } from 'lucide-react';
import { useBlogs } from '../../hooks/useQueries';
import { BlogPost } from '../../types/travel';
import { JournalCard } from '../../components/cards/JournalCard';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { SEOHead } from '../../components/common/SEOHead';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { EmptyState } from '../../components/common/EmptyState';

const CATEGORIES: ('All' | BlogPost['category'])[] = [
  'All',
  'Destination Guides',
  'Travel Tips',
  'Travel Experiences',
  'Luxury Stays',
];

export const BlogListPage: React.FC = () => {
  const { data: blogs = [] } = useBlogs();
  const [category, setCategory] = useState<'All' | BlogPost['category']>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return blogs.filter((post) => {
      if (category !== 'All' && post.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${post.title} ${post.excerpt} ${post.author.name} ${post.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [blogs, category, search]);

  const featuredLead = category === 'All' && !search.trim() ? filtered[0] : null;
  const remainingPosts = featuredLead ? filtered.slice(1) : filtered;

  return (
    <>
      <SEOHead
        title="The Travel Journal — Destination Guides, Seasonal Tips & Essays"
        description="Read thoughtful travel essays, packing field guides, and seasonal planning advice written by MusafirWay regional specialists."
        canonicalPath="/journal"
        jsonLd={buildBreadcrumbJsonLd([{ label: 'Travel Journal', href: '/journal' }])}
      />

      <section className="border-b border-ivory-border bg-ivory-paper py-16 sm:py-20">
        <div className="container-editorial">
          <Breadcrumbs items={[{ label: 'Travel Journal' }]} />
          <span className="eyebrow">Editorial Fieldbook</span>
          <h1 className="mt-2 max-w-3xl font-serif text-4xl font-semibold text-forest sm:text-5xl lg:text-6xl">
            Essays on Seasonality, Craft &amp; Slow Discovery
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-charcoal-muted">
            Practical regional dispatches written from first-hand scouting—designed to help you
            choose when to go and how to pace your days.
          </p>

          {/* Category Tabs & Search */}
          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-ivory-border pt-6 lg:flex-row lg:items-center">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    category === cat
                      ? 'bg-forest text-ivory'
                      : 'border border-ivory-border bg-ivory text-charcoal hover:border-forest/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-subtle" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search essays or tags..."
                aria-label="Search travel journal articles"
                className="input-editorial pl-10"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-editorial space-y-12">
          {/* Lead Editorial Feature */}
          {featuredLead && (
            <article className="group grid overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper shadow-editorial lg:grid-cols-12">
              <Link
                to={`/journal/${featuredLead.slug}`}
                className="overflow-hidden bg-ivory-stone lg:col-span-7"
              >
                <ResponsiveImage
                  imageKey={featuredLead.coverImage.key}
                  alt={featuredLead.coverImage.alt}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  priority
                  className="aspect-[16/10] h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
                <div>
                  <span className="eyebrow">Featured Dispatch · {featuredLead.category}</span>
                  <h2 className="mt-2 font-serif text-3xl font-semibold leading-snug text-forest group-hover:text-clay sm:text-4xl">
                    <Link to={`/journal/${featuredLead.slug}`}>{featuredLead.title}</Link>
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal-muted">
                    {featuredLead.excerpt}
                  </p>
                </div>

                <div className="mt-8 border-t border-ivory-border pt-4 text-xs">
                  <div className="flex items-center justify-between text-charcoal-subtle">
                    <span>
                      By <strong className="text-forest">{featuredLead.author.name}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-clay" />
                      {featuredLead.readingTimeMinutes} min read
                    </span>
                  </div>
                  <Link
                    to={`/journal/${featuredLead.slug}`}
                    className="mt-3 inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-forest group-hover:text-clay"
                  >
                    Read Full Essay
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          )}

          {filtered.length === 0 ? (
            <EmptyState
              title="No journal articles match your search"
              description="Try another topic or reset category filters to browse all field notes."
              actionLabel="Show All Essays"
              onAction={() => {
                setCategory('All');
                setSearch('');
              }}
            />
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {remainingPosts.map((post) => (
                <JournalCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default BlogListPage;
