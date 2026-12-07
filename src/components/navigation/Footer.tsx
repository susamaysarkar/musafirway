import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, LayoutDashboard, Mail, MapPin, Phone } from 'lucide-react';
import { useSiteConfig } from '../../hooks/useQueries';
import { BrandMark } from '../common/BrandMark';
import { NewsletterForm } from '../forms/NewsletterForm';

export const Footer: React.FC = () => {
  const { data: siteConfig } = useSiteConfig();
  const brandName = siteConfig?.brandName || 'MusafirWay';
  const brandTagline = siteConfig?.brandTagline || 'Every Journey Has a Story.';

  return (
    <footer className="border-t border-forest/20 bg-forest-deep text-ivory">
      {/* Upper Newsletter & Dispatch */}
      <div className="border-b border-ivory/10">
        <div className="container-editorial grid gap-8 py-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory-sand">
              The Seasonal Dispatch
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ivory sm:text-4xl">
              Indian harvest festivals, shoulder-season windows, and new global journeys.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-ivory/70">
              Sent thoughtfully once a month. Zero spam, never shared.
            </p>
          </div>
          <div className="lg:col-span-6">
            <NewsletterForm />
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="container-editorial grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-12">
        {/* Brand & Editable Contact */}
        <div className="lg:col-span-4">
          <Link to="/" className="inline-flex items-center gap-3">
            <BrandMark className="h-10 w-10 shrink-0" variant="clay" />
            <div>
              <span className="block font-serif text-3xl font-semibold leading-none text-ivory">
                {brandName}
              </span>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.2em] text-ivory-sand">
                {brandTagline}
              </span>
            </div>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/70">
            Curated domestic tours across every region of India and seamless international
            holidays—crafted around vetted stays, clear pricing, and attentive personal care.
          </p>

          <ul className="mt-6 space-y-2.5 text-xs text-ivory/80">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
              <a
                href={`tel:${(siteConfig?.contactPhone || '').replace(/[^\d+]/g, '')}`}
                className="hover:text-ivory"
              >
                {siteConfig?.contactPhone || '+91 98765 43210 (Editable Placeholder)'}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
              <a href={`mailto:${siteConfig?.contactEmail}`} className="hover:text-ivory">
                {siteConfig?.contactEmail || 'hello@yourtravelcompany.example.com'}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
              <span>{siteConfig?.officeAddressPlaceholder}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
              <span>{siteConfig?.businessHours}</span>
            </li>
          </ul>

          {/* Editable Social Links */}
          <div className="mt-5 flex flex-wrap gap-3 text-xs text-ivory/65">
            <a
              href={siteConfig?.socialLinks.instagram || 'https://instagram.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ivory"
            >
              Instagram
            </a>
            <span>·</span>
            <a
              href={siteConfig?.socialLinks.youtube || 'https://youtube.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ivory"
            >
              YouTube
            </a>
            <span>·</span>
            <a
              href={siteConfig?.socialLinks.linkedin || 'https://linkedin.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ivory"
            >
              LinkedIn
            </a>
            <span>·</span>
            <a
              href={siteConfig?.socialLinks.pinterest || 'https://pinterest.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ivory"
            >
              Pinterest
            </a>
          </div>
        </div>

        {/* Column 1: Quick Links */}
        <div className="lg:col-span-2">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ivory-sand">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li>
              <Link to="/" className="hover:text-ivory">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-ivory">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-ivory">
                Services
              </Link>
            </li>
            <li>
              <Link to="/destinations" className="hover:text-ivory">
                Destinations
              </Link>
            </li>
            <li>
              <Link to="/tours" className="hover:text-ivory">
                Tour Packages
              </Link>
            </li>
            <li>
              <Link to="/journal" className="hover:text-ivory">
                Travel Journal
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-ivory">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 2: Explore Destinations */}
        <div className="lg:col-span-2">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ivory-sand">
            Explore Destinations
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li>
              <Link to="/destinations?scope=domestic" className="font-medium text-ivory hover:text-clay">
                India (Domestic)
              </Link>
            </li>
            <li>
              <Link to="/destinations?scope=international" className="font-medium text-ivory hover:text-clay">
                International
              </Link>
            </li>
            <li>
              <Link to="/destinations/kashmir" className="hover:text-ivory">
                Kashmir &amp; Ladakh
              </Link>
            </li>
            <li>
              <Link to="/destinations/kerala" className="hover:text-ivory">
                Kerala &amp; South India
              </Link>
            </li>
            <li>
              <Link to="/destinations/udaipur" className="hover:text-ivory">
                Rajasthan &amp; Agra
              </Link>
            </li>
            <li>
              <Link to="/destinations/dubai-uae" className="hover:text-ivory">
                Dubai, Maldives &amp; Bali
              </Link>
            </li>
            <li>
              <Link to="/destinations/switzerland" className="hover:text-ivory">
                Switzerland, Japan &amp; Europe
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Travel Services */}
        <div className="lg:col-span-2">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ivory-sand">
            Travel Services
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li>
              <Link to="/services/customized-holiday-packages" className="hover:text-ivory">
                Customized Tours
              </Link>
            </li>
            <li>
              <Link to="/services/family-tours" className="hover:text-ivory">
                Family Tours
              </Link>
            </li>
            <li>
              <Link to="/services/honeymoon-packages" className="hover:text-ivory">
                Honeymoon Tours
              </Link>
            </li>
            <li>
              <Link to="/services/adventure-tours" className="hover:text-ivory">
                Adventure Tours
              </Link>
            </li>
            <li>
              <Link to="/services/group-tours" className="hover:text-ivory">
                Group Tours
              </Link>
            </li>
            <li>
              <Link to="/services/weekend-getaways" className="hover:text-ivory">
                Weekend Getaways
              </Link>
            </li>
            <li>
              <Link to="/services/pilgrimage-spiritual-tours" className="hover:text-ivory">
                Pilgrimage &amp; Spiritual
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Other Links */}
        <div className="lg:col-span-2">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ivory-sand">
            Other Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li>
              <Link to="/legal/privacy-policy" className="hover:text-ivory">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/legal/terms-and-conditions" className="hover:text-ivory">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link to="/legal/cancellation-policy" className="hover:text-ivory">
                Cancellation Policy
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-ivory">
                FAQ
              </Link>
            </li>
            <li>
              <Link to="/trip-planner" className="hover:text-ivory">
                Plan Your Trip
              </Link>
            </li>
            <li>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-ivory-sand hover:text-ivory"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Studio Admin CMS
              </Link>
            </li>
            <li>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ivory"
              >
                XML Sitemap
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-ivory/10 py-6 text-xs text-ivory/55">
        <div className="container-editorial flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {brandName} — {brandTagline} All rights reserved.
          </p>
          <p>Indian &amp; International Travel · Accessible · Transparent Indicative Pricing</p>
        </div>
      </div>
    </footer>
  );
};
