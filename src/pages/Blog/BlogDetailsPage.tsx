import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Compass } from 'lucide-react';
import { useBlog, useBlogs, useDestinations } from '../../hooks/useQueries';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { getSiteOrigin, SEOHead } from '../../components/common/SEOHead';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { JournalCard } from '../../components/cards/JournalCard';
import { EmptyState } from '../../components/common/EmptyState';

export const BlogDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading } = useBlog(slug);
  const { data: allBlogs = [] } = useBlogs();
  const { data: destinations = [] } = useDestinations();

  if (isLoading) {
    return (
      <div className="container-editorial py-24">
        <div className="mx-auto max-w-3xl h-96 animate-pulse rounded-sm bg-ivory-stone" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container-editorial py-24">
        <EmptyState
          title="Journal Essay Not Found"
          description="This article may have been moved or updated."
          actionLabel="Return to Travel Journal"
          onAction={() => window.location.assign('/journal')}
        />
      </div>
    );
  }

  const relatedDestination = destinations.find((d) => d.slug === post.relatedDestinationSlug);
  const relatedPosts = allBlogs.filter((b) => b.slug !== post.slug).slice(0, 3);

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { label: 'Journal', href: '/journal' },
      { label: post.title, href: `/journal/${post.slug}` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.publishedAt,
      author: {
        '@type': 'Person',
        name: post.author.name,
        jobTitle: post.author.role,
      },
      image: `${getSiteOrigin()}/images/${post.coverImage.key}-1400.webp`,
    },
  ];

  return (
    <>
      <SEOHead
        title={post.title}
        description={post.excerpt}
        canonicalPath={`/journal/${post.slug}`}
        ogType="article"
        ogImage={`/images/${post.coverImage.key}-1400.webp`}
        jsonLd={jsonLd}
      />

      <article className="py-12 sm:py-16">
        <div className="container-editorial max-w-4xl">
          <Breadcrumbs
            items={[
              { label: 'Travel Journal', href: '/journal' },
              { label: post.category, href: '/journal' },
              { label: post.title },
            ]}
          />

          <span className="eyebrow">{post.category}</span>
          <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-forest sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-charcoal-muted">{post.excerpt}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-ivory-border py-4 text-xs text-charcoal-muted">
            <span>
              Written by <strong className="text-forest">{post.author.name}</strong> ·{' '}
              {post.author.role}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-clay" />
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </time>
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-clay" />
              {post.readingTimeMinutes} min read
            </span>
          </div>

          <figure className="mt-8 overflow-hidden rounded-sm border border-ivory-border bg-ivory-stone">
            <ResponsiveImage
              imageKey={post.coverImage.key}
              alt={post.coverImage.alt}
              sizes="(max-width: 1024px) 100vw, 896px"
              priority
              className="aspect-[16/9] w-full object-cover"
            />
            {post.coverImage.caption && (
              <figcaption className="bg-ivory-paper px-5 py-3 text-xs italic text-charcoal-subtle">
                {post.coverImage.caption}
              </figcaption>
            )}
          </figure>

          {/* Essay Body */}
          <div className="mt-10 space-y-10">
            {post.sections.map((sec) => (
              <section key={sec.heading} className="space-y-4">
                <h2 className="font-serif text-3xl font-semibold text-forest">{sec.heading}</h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-base leading-[1.85] text-charcoal">
                    {p}
                  </p>
                ))}
                {sec.pullQuote && (
                  <blockquote className="my-6 border-l-2 border-clay bg-ivory-paper p-6 font-serif text-2xl italic leading-snug text-forest">
                    “{sec.pullQuote}”
                  </blockquote>
                )}
              </section>
            ))}
          </div>

          {/* Tags */}
          <div className="mt-10 flex flex-wrap gap-2 border-t border-ivory-border pt-6">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-sm bg-ivory-stone px-3 py-1 text-xs font-medium text-forest"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Related Destination Callout */}
          {relatedDestination && (
            <div className="mt-12 flex flex-col justify-between gap-6 rounded-sm border border-forest/20 bg-forest p-7 text-ivory sm:flex-row sm:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory-sand">
                  <Compass className="h-3.5 w-3.5 text-clay" />
                  Explore This Region
                </span>
                <h3 className="mt-1 font-serif text-2xl font-semibold">
                  Inspired by {relatedDestination.name}?
                </h3>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-ivory/80">
                  Discover our seasonal guide, recommended duration, and privately guided journeys in{' '}
                  {relatedDestination.country}.
                </p>
              </div>
              <Link
                to={`/destinations/${relatedDestination.slug}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-sm bg-ivory px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:bg-ivory-stone"
              >
                View Destination Dossier
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </article>

      {/* Related Articles */}
      <section className="border-t border-ivory-border bg-ivory-stone/45 py-16">
        <div className="container-editorial">
          <span className="eyebrow">Further Reading</span>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-forest">
            Related Journal Dispatches
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {relatedPosts.map((rp) => (
              <JournalCard key={rp.id} post={rp} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default BlogDetailsPage;
