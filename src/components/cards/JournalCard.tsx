import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock } from 'lucide-react';
import { BlogPost } from '../../types/travel';
import { ResponsiveImage } from '../common/ResponsiveImage';

interface JournalCardProps {
  post: BlogPost;
}

export const JournalCard: React.FC<JournalCardProps> = ({ post }) => {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper transition-all duration-300 hover:border-forest/35 hover:shadow-editorial">
      <Link to={`/journal/${post.slug}`} className="relative block overflow-hidden bg-ivory-stone">
        <div className="aspect-[16/10]">
          <ResponsiveImage
            imageKey={post.coverImage.key}
            alt={post.coverImage.alt}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <span className="absolute left-3.5 top-3.5 rounded-sm bg-ivory-paper/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-forest">
          {post.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 text-xs text-charcoal-subtle">
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </time>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-clay" />
              {post.readingTimeMinutes} min read
            </span>
          </div>

          <h3 className="mt-2.5 font-serif text-2xl font-semibold leading-snug text-forest">
            <Link to={`/journal/${post.slug}`} className="transition-colors group-hover:text-clay">
              {post.title}
            </Link>
          </h3>

          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-charcoal-muted">
            {post.excerpt}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-ivory-border pt-4 text-xs">
          <span className="text-charcoal-muted">
            By <strong className="font-medium text-forest">{post.author.name}</strong>
          </span>
          <Link
            to={`/journal/${post.slug}`}
            className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.14em] text-forest group-hover:text-clay"
          >
            Read Essay
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
