import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Feather,
  Globe2,
  HeartHandshake,
  Info,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useSiteConfig } from '../../hooks/useQueries';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { SEOHead } from '../../components/common/SEOHead';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';

export const AboutPage: React.FC = () => {
  const { data: siteConfig } = useSiteConfig();
  const brandName = siteConfig?.brandName || 'MusafirWay';

  return (
    <>
      <SEOHead
        title={`About Us — Indian & International Travel Story, Mission & Values | ${brandName}`}
        description={`Learn about ${brandName}'s story, mission, vision, values, travel philosophy, and commitment to transparent Indian and international travel planning.`}
        canonicalPath="/about"
        jsonLd={buildBreadcrumbJsonLd([{ label: 'About Us', href: '/about' }])}
      />

      {/* 1. About Our Travel Company (Editorial Hero) */}
      <section className="border-b border-ivory-border bg-ivory-paper py-16 sm:py-24">
        <div className="container-editorial grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <Breadcrumbs items={[{ label: 'About Us' }]} />
            <span className="eyebrow">About {brandName} · Every Journey Has a Story.</span>
            <h1 className="mt-2 font-serif text-4xl font-semibold leading-tight text-forest sm:text-5xl lg:text-6xl">
              Connecting Curious Travelers With the Best of India &amp; the World.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-charcoal-muted sm:text-lg">
              {brandName} is a dedicated tour and travel studio designing domestic journeys across
              North, South, East, Northeast, West, and Central India alongside seamless
              international holidays across Asia, the Middle East, Europe, and beyond.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
              Whether arranging a family holiday in Kashmir or Kerala, a honeymoon in the Maldives
              or Bali, a senior-friendly pilgrimage to Kashi, or an alpine rail tour across
              Switzerland, our focus remains constant: honest guidance, vetted comfort, and
              unhurried discovery.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-7 overflow-hidden rounded-sm border border-ivory-border bg-ivory-stone shadow-editorial">
                <ResponsiveImage
                  imageKey="kashmir-dal"
                  alt="Morning mist over Dal Lake in Kashmir, India"
                  sizes="(max-width: 1024px) 60vw, 30vw"
                  priority
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="col-span-5 flex flex-col gap-4">
                <div className="overflow-hidden rounded-sm border border-ivory-border bg-ivory-stone">
                  <ResponsiveImage
                    imageKey="kyoto"
                    alt="Kyoto wooden veranda overlooking autumn garden"
                    sizes="(max-width: 1024px) 40vw, 20vw"
                    className="aspect-square w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between rounded-sm border border-ivory-border bg-forest p-5 text-ivory">
                  <Globe2 className="h-5 w-5 text-clay" />
                  <p className="mt-3 font-serif text-lg leading-snug text-ivory">
                    Domestic depth across India paired with global reach.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Story & Journey + 3. Mission + 4. Vision */}
      <section className="section-padding bg-ivory">
        <div className="container-editorial grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="eyebrow">01 / Our Story &amp; Journey</span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              Built to Replace Rushed Checklists With Meaningful Travel
            </h2>
            <div className="mt-6 rounded-sm border border-clay/35 bg-ivory-paper p-5 text-xs leading-relaxed text-charcoal">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                <div>
                  <strong className="block font-semibold text-forest">
                    Editable Company Story &amp; Milestones Placeholder
                  </strong>
                  <p className="mt-1 text-charcoal-muted">
                    [Insert your verified founding story, founder background, origin city, and
                    authentic company milestones here or via{' '}
                    <Link to="/admin" className="font-semibold text-forest underline">
                      Studio CMS (/admin)
                    </Link>
                    . We strictly avoid fabricating years in business, unverified certifications, or
                    invented awards.]
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-charcoal-subtle">
                    Entity: {siteConfig?.legalEntityPlaceholder}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5 text-base leading-relaxed text-charcoal-muted lg:col-span-7">
            <p>
              Travelers planning holidays within India or overseas often face a frustrating choice:
              spend weeks piecing together unverified stays and transfers across dozens of browser
              tabs, or settle for rigid mass-market packages built around rushed sightseeing buses
              and commission stops.
            </p>
            <p>
              Our journey began with the belief that every trip—from a three-night family weekend in
              Coorg or Rishikesh to a ten-day celebration across Japan or Europe—deserves thoughtful
              route architecture, realistic road timings, and stays chosen for warmth and location.
            </p>

            {/* 3. Mission & 4. Vision */}
            <div className="grid gap-6 pt-4 sm:grid-cols-2">
              <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-editorial">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">
                  02 / Our Mission
                </span>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-forest">
                  Clarity, Comfort &amp; Care
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                  To craft well-paced, transparently priced domestic and international journeys that
                  respect each traveler’s time, budget, and curiosity—while supporting local hosts
                  and heritage communities responsibly.
                </p>
              </div>

              <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-editorial">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">
                  03 / Our Vision
                </span>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-forest">
                  Trusted Companion Across Borders
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                  To be the travel partner families, couples, and explorers return to year after
                  year—equally trusted for discovering hidden corners of India and navigating
                  international horizons with ease.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Our Values */}
      <section className="section-padding border-t border-ivory-border bg-ivory-paper">
        <div className="container-editorial">
          <div className="max-w-2xl">
            <span className="eyebrow">04 / Our Core Values</span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              The Standards That Guide Every Proposal
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Complete Transparency',
                detail:
                  'Inclusions, exclusions, room categories, and indicative vs. seasonal pricing are written plainly before you commit.',
              },
              {
                title: 'Respect for Local Culture',
                detail:
                  'We champion authentic regional craftspeople, ethical wildlife sanctuaries, and respectful conduct at sacred sites.',
              },
              {
                title: 'Thoughtful Empathy',
                detail:
                  'We plan differently when you travel with toddlers, senior parents, newlyweds, or solo explorers—because comfort looks different for each.',
              },
              {
                title: 'Accountability',
                detail:
                  'We never over-promise weather, wildlife sightings, or instant availability, and we stay reachable when flight or road plans shift.',
              },
            ].map((val) => (
              <div
                key={val.title}
                className="rounded-sm border border-ivory-border bg-ivory p-6"
              >
                <h3 className="font-serif text-2xl font-semibold text-forest">{val.title}</h3>
                <p className="mt-2.5 text-xs leading-relaxed text-charcoal-muted">{val.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Our Travel Philosophy */}
      <section className="border-y border-ivory-border bg-forest py-20 text-ivory">
        <div className="container-editorial">
          <span className="eyebrow text-ivory-sand">05 / Our Travel Philosophy</span>
          <h2 className="mt-2 max-w-2xl font-serif text-3xl font-semibold sm:text-4xl">
            Four Principles Behind Every Route We Draw
          </h2>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border-t border-ivory/20 pt-5">
              <Compass className="h-6 w-6 text-clay" />
              <h3 className="mt-4 font-serif text-2xl font-semibold">Seasonal Honesty</h3>
              <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                If monsoon rains, extreme heat, or mountain pass closures affect a destination on
                your dates, we tell you candidly and recommend better-suited regions.
              </p>
            </div>

            <div className="border-t border-ivory/20 pt-5">
              <Feather className="h-6 w-6 text-clay" />
              <h3 className="mt-4 font-serif text-2xl font-semibold">Unhurried Pacing</h3>
              <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                Sensible road distances and multi-night stays let you wake up to mountain or coastal
                views without repacking every single morning.
              </p>
            </div>

            <div className="border-t border-ivory/20 pt-5">
              <ShieldCheck className="h-6 w-6 text-clay" />
              <h3 className="mt-4 font-serif text-2xl font-semibold">No Forced Shopping Stops</h3>
              <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                Artisan studio visits are arranged for genuine cultural appreciation—never tourist
                commission traps.
              </p>
            </div>

            <div className="border-t border-ivory/20 pt-5">
              <HeartHandshake className="h-6 w-6 text-clay" />
              <h3 className="mt-4 font-serif text-2xl font-semibold">Personal Coordination</h3>
              <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                Direct phone and WhatsApp coordination ensures ferry timings, permits, and drivers
                align smoothly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Why Choose Us? & 8. What Makes Our Services Different? */}
      <section className="section-padding bg-ivory">
        <div className="container-editorial grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="eyebrow">06 / Why Choose Us?</span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              Practical Reasons Travelers Plan With {brandName}
            </h2>
            <ul className="mt-6 space-y-4">
              {[
                'Balanced expertise across both Domestic Indian circuits (48+ destinations) and International holidays (23+ countries).',
                'Customized itineraries tailored to your dates, group size, and dietary preferences (including pure vegetarian and Jain options).',
                'Dedicated private vehicles in India and smart rail/open-jaw air routing abroad to prevent wasted transit days.',
                'Clear pre-departure checklists covering Inner Line Permits, e-Visas, arrival cards, and seasonal packing.',
                'Multi-currency indicative budgeting so NRI, international, and domestic Indian guests can compare comfortably.',
              ].map((reason) => (
                <li
                  key={reason}
                  className="flex items-start gap-3 rounded-sm border border-ivory-border bg-ivory-paper p-4 text-sm text-charcoal"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <span className="eyebrow">07 / What Makes Our Services Different?</span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              Consultative Design Over Cookie-Cutter Packages
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-muted">
              Many booking portals treat a honeymoon, a senior pilgrimage, and an adventure trek as
              identical hotel-plus-cab bundles. We design around the human nuances that actually
              define your trip:
            </p>

            <div className="mt-6 space-y-4">
              <div className="rounded-sm border border-ivory-border bg-ivory-paper p-5">
                <div className="flex items-center gap-2 text-forest">
                  <Sparkles className="h-4 w-4 text-clay" />
                  <h3 className="font-serif text-xl font-semibold">
                    Interactive Itinerary Co-Creation
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-charcoal-muted">
                  Explore day-by-day plans on every package page, toggle optional local experiences,
                  and share your exact preferences directly with our team.
                </p>
              </div>

              <div className="rounded-sm border border-ivory-border bg-ivory-paper p-5">
                <div className="flex items-center gap-2 text-forest">
                  <Users className="h-4 w-4 text-clay" />
                  <h3 className="font-serif text-xl font-semibold">
                    Right-Sized Stays &amp; Vehicles
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-charcoal-muted">
                  From cedarwood houseboats on Nigeen Lake and heritage havelis in Udaipur to
                  walkable Swiss rail hotels, we explain why a stay fits your itinerary—not just its
                  star rating.
                </p>
              </div>

              <div className="rounded-sm border border-ivory-border bg-ivory-paper p-5">
                <div className="flex items-center gap-2 text-forest">
                  <ShieldCheck className="h-4 w-4 text-clay" />
                  <h3 className="font-serif text-xl font-semibold">
                    Honest Pricing &amp; Policy Disclosure
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-charcoal-muted">
                  Sample tariffs are clearly marked as indicative; live hotel/ferry availability and
                  cancellation windows are confirmed in writing before any payment is requested.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Commitment to Customer Satisfaction */}
      <section className="border-t border-ivory-border bg-ivory-stone/50 py-16 sm:py-20">
        <div className="container-editorial grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="eyebrow">08 / Commitment to Customer Satisfaction</span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              Attentive Before Departure, Reachable On the Road, Accountable After Return
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-muted sm:text-base">
              True hospitality is measured when unexpected flight delays, weather shifts, or last-minute
              family needs arise. From your initial inquiry through your return flight home, our goal
              is calm, responsive communication—and verified post-trip feedback moderation so every
              guest note helps us refine future journeys.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <div className="overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper">
              <ResponsiveImage
                imageKey="kerala-backwaters"
                alt="Tranquil wooden houseboat on Kerala backwaters"
                sizes="260px"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper">
              <ResponsiveImage
                imageKey="rajasthan-palace"
                alt="Sunset over heritage sandstone palace in Udaipur"
                sizes="260px"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 10. Strong Call-To-Action */}
      <section className="border-t border-ivory-border bg-ivory-paper py-16 sm:py-20">
        <div className="container-editorial text-center">
          <span className="eyebrow">Begin Planning</span>
          <h2 className="mx-auto mt-2 max-w-2xl font-serif text-3xl font-semibold text-forest sm:text-4xl">
            Where Across India or the World Shall We Plan Next?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-charcoal-muted">
            Browse our destination guides, explore curated domestic and international packages, or
            speak directly with our travel desk.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to="/destinations" className="btn-primary text-xs uppercase tracking-[0.15em]">
              Explore Destinations
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/services" className="btn-secondary text-xs uppercase tracking-[0.15em]">
              View Our 12 Services
            </Link>
            <Link to="/contact" className="btn-secondary text-xs uppercase tracking-[0.15em]">
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutPage;
