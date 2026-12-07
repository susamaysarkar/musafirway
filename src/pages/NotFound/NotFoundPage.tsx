import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { SEOHead } from '../../components/common/SEOHead';

export const NotFoundPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Page Not Found — MusafirWay"
        description="The MusafirWay page you requested could not be found."
        noIndex
      />
      <section className="py-28 text-center">
        <div className="container-editorial max-w-lg">
          <Compass className="mx-auto h-10 w-10 text-clay" />
          <span className="mt-4 block text-xs font-semibold uppercase tracking-[0.2em] text-clay">
            MusafirWay · 404 Off the Mapped Route
          </span>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-forest sm:text-5xl">
            This Page Could Not Be Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
            The link may have changed, or the destination dossier has moved. Explore our scouted
            regions and signature journeys below.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary text-xs uppercase tracking-[0.14em]">
              Return Home
            </Link>
            <Link to="/destinations" className="btn-secondary text-xs uppercase tracking-[0.14em]">
              Explore Destinations
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default NotFoundPage;
