import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Globe, LayoutDashboard, Menu, Phone } from 'lucide-react';
import { useSiteConfig } from '../../hooks/useQueries';
import { usePreferences } from '../../context/PreferencesContext';
import { CURRENCIES } from '../../utils/currency';
import { CurrencyCode, LanguageCode } from '../../types/travel';
import { BrandMark } from '../common/BrandMark';
import { MobileMenu } from './MobileMenu';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [destMenuOpen, setDestMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { data: siteConfig } = useSiteConfig();
  const { currency, setCurrency, language, setLanguage, t } = usePreferences();

  const brandName = siteConfig?.brandName || 'MusafirWay';
  const brandTagline = siteConfig?.brandTagline || 'Every Journey Has a Story.';
  const contactPhone = siteConfig?.contactPhone || '+91 98765 43210';

  useEffect(() => {
    setDestMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDestMenuOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDestMenuOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  const isDestinationsActive = location.pathname.startsWith('/destinations');

  return (
    <header className="sticky top-0 z-40 border-b border-ivory-border bg-ivory-paper/95 backdrop-blur-md">
      {/* Subtle Top Utility Strip */}
      <div className="hidden border-b border-ivory-border/70 bg-forest text-ivory/85 lg:block">
        <div className="container-editorial flex h-9 items-center justify-between text-[11px] tracking-wide">
          <div className="flex items-center gap-5">
            <span>{brandTagline}</span>
            <span className="text-ivory/35">|</span>
            <a
              href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-ivory"
            >
              <Phone className="h-3 w-3 text-clay" />
              {contactPhone}
            </a>
          </div>

          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-ivory/65">Currency:</span>
              <select
                aria-label="Select Reference Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="cursor-pointer bg-transparent font-semibold text-ivory focus:outline-none"
              >
                {Object.keys(CURRENCIES).map((code) => (
                  <option key={code} value={code} className="bg-forest text-ivory">
                    {code} ({CURRENCIES[code as CurrencyCode].symbol})
                  </option>
                ))}
              </select>
            </label>

            <span className="text-ivory/35">|</span>

            <label className="inline-flex items-center gap-1.5">
              <Globe className="h-3 w-3 text-ivory-sand" />
              <select
                aria-label="Select Interface Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="cursor-pointer bg-transparent font-semibold uppercase text-ivory focus:outline-none"
              >
                <option value="en" className="bg-forest text-ivory">
                  EN
                </option>
                <option value="fr" className="bg-forest text-ivory">
                  FR
                </option>
                <option value="es" className="bg-forest text-ivory">
                  ES
                </option>
                <option value="de" className="bg-forest text-ivory">
                  DE
                </option>
              </select>
            </label>

            <span className="text-ivory/35">|</span>

            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-sm bg-ivory/10 px-2.5 py-0.5 font-medium text-ivory transition-colors hover:bg-ivory/20"
            >
              <LayoutDashboard className="h-3 w-3 text-ivory-sand" />
              {t.nav.admin}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Primary Navigation */}
      <div className="container-editorial flex h-20 items-center justify-between gap-4">
        <Link to="/" className="group flex shrink-0 items-center gap-3">
          <BrandMark className="h-10 w-10 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]" />
          <div>
            <span className="block font-serif text-2xl font-semibold leading-none tracking-tight text-forest">
              {brandName}
            </span>
            <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal-subtle">
              {brandTagline}
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-6 xl:gap-7 lg:flex">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `text-sm font-medium tracking-wide transition-colors ${
                isActive
                  ? 'text-forest underline decoration-clay decoration-2 underline-offset-8'
                  : 'text-charcoal-muted hover:text-forest'
              }`
            }
          >
            Home
          </NavLink>

          {/* Destinations Dropdown */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setDestMenuOpen(true)}
            onMouseLeave={() => setDestMenuOpen(false)}
          >
            <button
              type="button"
              aria-expanded={destMenuOpen}
              aria-haspopup="true"
              onClick={() => setDestMenuOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 py-2 text-sm font-medium tracking-wide transition-colors ${
                isDestinationsActive
                  ? 'text-forest underline decoration-clay decoration-2 underline-offset-8'
                  : 'text-charcoal-muted hover:text-forest'
              }`}
            >
              <span>{t.nav.destinations}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  destMenuOpen ? 'rotate-180 text-clay' : ''
                }`}
              />
            </button>

            {destMenuOpen && (
              <div className="absolute left-1/2 top-full z-50 w-[640px] -translate-x-1/2 pt-2">
                <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-elevated">
                  <div className="flex items-center justify-between border-b border-ivory-border pb-3.5">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-clay">
                        Destination Atlas
                      </span>
                      <p className="text-xs text-charcoal-muted">
                        48 Indian destinations across 4 zones &amp; 23 international countries
                      </p>
                    </div>
                    <Link
                      to="/destinations"
                      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:text-clay"
                    >
                      Explore All Destinations
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-6">
                    {/* Within India */}
                    <div>
                      <Link
                        to="/destinations?scope=domestic"
                        className="inline-flex items-center gap-1.5 font-serif text-xl font-semibold text-forest hover:text-clay"
                      >
                        India (Domestic Tours)
                        <ArrowUpRight className="h-4 w-4 text-clay" />
                      </Link>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-charcoal-muted">
                        <li>
                          <Link
                            to="/destinations?scope=domestic&indiaRegion=North+India"
                            className="font-medium text-forest hover:text-clay"
                          >
                            North India →
                          </Link>{' '}
                          <span className="text-charcoal-subtle">
                            Kashmir, Ladakh, Himachal, Rajasthan, Varanasi
                          </span>
                        </li>
                        <li>
                          <Link
                            to="/destinations?scope=domestic&indiaRegion=South+India"
                            className="font-medium text-forest hover:text-clay"
                          >
                            South India →
                          </Link>{' '}
                          <span className="text-charcoal-subtle">
                            Kerala, Munnar, Coorg, Ooty, Hampi, Goa
                          </span>
                        </li>
                        <li>
                          <Link
                            to="/destinations?scope=domestic&indiaRegion=East+%26+Northeast+India"
                            className="font-medium text-forest hover:text-clay"
                          >
                            East &amp; Northeast →
                          </Link>{' '}
                          <span className="text-charcoal-subtle">
                            Darjeeling, Sikkim, Meghalaya, Tawang, Andaman
                          </span>
                        </li>
                        <li>
                          <Link
                            to="/destinations?scope=domestic&indiaRegion=West+%26+Central+India"
                            className="font-medium text-forest hover:text-clay"
                          >
                            West &amp; Central →
                          </Link>{' '}
                          <span className="text-charcoal-subtle">
                            Kutch, Gir, Lonavala, Khajuraho, Ujjain
                          </span>
                        </li>
                      </ul>
                    </div>

                    {/* International */}
                    <div className="border-l border-ivory-border pl-6">
                      <Link
                        to="/destinations?scope=international"
                        className="inline-flex items-center gap-1.5 font-serif text-xl font-semibold text-forest hover:text-clay"
                      >
                        International Tours
                        <ArrowUpRight className="h-4 w-4 text-clay" />
                      </Link>
                      <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-charcoal-muted">
                        <Link to="/destinations/dubai-uae" className="hover:text-forest">
                          Dubai &amp; UAE
                        </Link>
                        <Link to="/destinations/maldives" className="hover:text-forest">
                          Maldives
                        </Link>
                        <Link to="/destinations/thailand" className="hover:text-forest">
                          Thailand
                        </Link>
                        <Link to="/destinations/bali-highlands-indonesia" className="hover:text-forest">
                          Bali &amp; Indonesia
                        </Link>
                        <Link to="/destinations/singapore" className="hover:text-forest">
                          Singapore
                        </Link>
                        <Link to="/destinations/vietnam" className="hover:text-forest">
                          Vietnam
                        </Link>
                        <Link to="/destinations/sri-lanka" className="hover:text-forest">
                          Sri Lanka &amp; Bhutan
                        </Link>
                        <Link to="/destinations/kyoto-japan" className="hover:text-forest">
                          Japan &amp; South Korea
                        </Link>
                        <Link to="/destinations/switzerland" className="hover:text-forest">
                          Switzerland &amp; France
                        </Link>
                        <Link to="/destinations/amalfi-coast-italy" className="hover:text-forest">
                          Italy, UK &amp; Australia
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/tours"
            className={({ isActive }) =>
              `text-sm font-medium tracking-wide transition-colors ${
                isActive
                  ? 'text-forest underline decoration-clay decoration-2 underline-offset-8'
                  : 'text-charcoal-muted hover:text-forest'
              }`
            }
          >
            Tour Packages
          </NavLink>

          <NavLink
            to="/services"
            className={({ isActive }) =>
              `text-sm font-medium tracking-wide transition-colors ${
                isActive
                  ? 'text-forest underline decoration-clay decoration-2 underline-offset-8'
                  : 'text-charcoal-muted hover:text-forest'
              }`
            }
          >
            {t.nav.services}
          </NavLink>

          <NavLink
            to="/about"
            className={({ isActive }) =>
              `text-sm font-medium tracking-wide transition-colors ${
                isActive
                  ? 'text-forest underline decoration-clay decoration-2 underline-offset-8'
                  : 'text-charcoal-muted hover:text-forest'
              }`
            }
          >
            About Us
          </NavLink>

          <NavLink
            to="/journal"
            className={({ isActive }) =>
              `text-sm font-medium tracking-wide transition-colors ${
                isActive
                  ? 'text-forest underline decoration-clay decoration-2 underline-offset-8'
                  : 'text-charcoal-muted hover:text-forest'
              }`
            }
          >
            {t.nav.journal}
          </NavLink>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `text-sm font-medium tracking-wide transition-colors ${
                isActive
                  ? 'text-forest underline decoration-clay decoration-2 underline-offset-8'
                  : 'text-charcoal-muted hover:text-forest'
              }`
            }
          >
            Contact Us
          </NavLink>
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Link to="/trip-planner" className="btn-primary py-2.5 text-xs uppercase tracking-[0.14em]">
            {t.nav.planTrip}
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <select
            aria-label="Mobile Currency Selector"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="rounded-sm border border-ivory-border bg-ivory px-2 py-1.5 text-xs font-semibold text-forest"
          >
            {Object.keys(CURRENCIES).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex items-center justify-center rounded-sm border border-ivory-border p-2.5 text-forest hover:bg-ivory-stone"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        brandName={brandName}
        contactPhone={contactPhone}
      />
    </header>
  );
};
