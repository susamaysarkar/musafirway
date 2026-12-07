import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Globe, LayoutDashboard, Phone, X } from 'lucide-react';
import { CurrencyCode, LanguageCode } from '../../types/travel';
import { CURRENCIES } from '../../utils/currency';
import { usePreferences } from '../../context/PreferencesContext';
import { BrandMark } from '../common/BrandMark';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  brandName: string;
  contactPhone: string;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  open,
  onClose,
  brandName,
  contactPhone,
}) => {
  const { currency, setCurrency, language, setLanguage, t } = usePreferences();
  const [destExpanded, setDestExpanded] = useState(true);

  const primaryNavItems = [
    { to: '/tours', label: 'Tour Packages' },
    { to: '/services', label: t.nav.services },
    { to: '/about', label: 'About Us' },
    { to: '/journal', label: t.nav.journal },
    { to: '/faq', label: t.nav.faq },
    { to: '/contact', label: 'Contact Us' },
  ];

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-forest-deep/60 backdrop-blur-[2px] lg:hidden"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile Navigation"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col justify-between overflow-y-auto bg-ivory-paper p-6 shadow-elevated lg:hidden"
          >
            <div>
              <div className="flex items-center justify-between border-b border-ivory-border pb-4">
                <Link to="/" onClick={onClose} className="flex items-center gap-2.5">
                  <BrandMark className="h-8 w-8 shrink-0" />
                  <div>
                    <span className="block font-serif text-2xl font-semibold leading-none text-forest">
                      {brandName}
                    </span>
                    <span className="mt-0.5 block text-[10px] uppercase tracking-[0.14em] text-charcoal-subtle">
                      Every Journey Has a Story.
                    </span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close mobile menu"
                  className="rounded-sm p-2 text-charcoal hover:bg-ivory-stone"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-5 space-y-1">
                <NavLink
                  to="/"
                  end
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-sm px-3 py-2.5 font-serif text-2xl font-medium transition-colors ${
                      isActive
                        ? 'bg-ivory-stone text-forest'
                        : 'text-charcoal hover:bg-ivory hover:text-forest'
                    }`
                  }
                >
                  <span>Home</span>
                  <ArrowRight className="h-4 w-4 text-clay" />
                </NavLink>

                {/* Collapsible Destinations Section */}
                <div className="rounded-sm border border-ivory-border/70 bg-ivory/60">
                  <button
                    type="button"
                    onClick={() => setDestExpanded((v) => !v)}
                    className="flex w-full items-center justify-between px-3 py-2.5 font-serif text-2xl font-medium text-forest"
                  >
                    <span>{t.nav.destinations}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-clay transition-transform ${
                        destExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {destExpanded && (
                    <div className="space-y-1.5 border-t border-ivory-border/60 px-3 py-2.5 text-sm">
                      <Link
                        to="/destinations"
                        onClick={onClose}
                        className="block py-1 font-medium text-forest hover:text-clay"
                      >
                        Explore All Destinations (71)
                      </Link>
                      <Link
                        to="/destinations?scope=domestic"
                        onClick={onClose}
                        className="block py-1 font-medium text-forest hover:text-clay"
                      >
                        India — Domestic Tours (48)
                      </Link>
                      <div className="grid grid-cols-2 gap-1 pl-2 text-xs text-charcoal-muted">
                        <Link
                          to="/destinations?scope=domestic&indiaRegion=North+India"
                          onClick={onClose}
                          className="py-0.5 hover:text-forest"
                        >
                          · North India
                        </Link>
                        <Link
                          to="/destinations?scope=domestic&indiaRegion=South+India"
                          onClick={onClose}
                          className="py-0.5 hover:text-forest"
                        >
                          · South India
                        </Link>
                        <Link
                          to="/destinations?scope=domestic&indiaRegion=East+%26+Northeast+India"
                          onClick={onClose}
                          className="py-0.5 hover:text-forest"
                        >
                          · East &amp; Northeast
                        </Link>
                        <Link
                          to="/destinations?scope=domestic&indiaRegion=West+%26+Central+India"
                          onClick={onClose}
                          className="py-0.5 hover:text-forest"
                        >
                          · West &amp; Central
                        </Link>
                      </div>
                      <Link
                        to="/destinations?scope=international"
                        onClick={onClose}
                        className="block py-1 font-medium text-forest hover:text-clay"
                      >
                        International Tours (23)
                      </Link>
                    </div>
                  )}
                </div>

                {primaryNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-sm px-3 py-2.5 font-serif text-2xl font-medium transition-colors ${
                        isActive
                          ? 'bg-ivory-stone text-forest'
                          : 'text-charcoal hover:bg-ivory hover:text-forest'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 text-clay" />
                  </NavLink>
                ))}
              </nav>

              {/* Currency & Language Switchers */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-ivory-border pt-5">
                <div>
                  <label
                    htmlFor="mobile-currency"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-subtle"
                  >
                    Currency
                  </label>
                  <select
                    id="mobile-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="input-editorial py-2 text-xs"
                  >
                    {Object.keys(CURRENCIES).map((code) => (
                      <option key={code} value={code}>
                        {CURRENCIES[code as CurrencyCode].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="mobile-language"
                    className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-subtle"
                  >
                    <Globe className="h-3 w-3" />
                    Language
                  </label>
                  <select
                    id="mobile-language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                    className="input-editorial py-2 text-xs"
                  >
                    <option value="en">English (EN)</option>
                    <option value="fr">Français (FR)</option>
                    <option value="es">Español (ES)</option>
                    <option value="de">Deutsch (DE)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-3 border-t border-ivory-border pt-5">
              <Link
                to="/trip-planner"
                onClick={onClose}
                className="btn-primary w-full justify-center"
              >
                {t.nav.planTrip}
              </Link>
              <div className="flex items-center justify-between text-xs text-charcoal-muted">
                <a
                  href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-medium text-forest"
                >
                  <Phone className="h-3.5 w-3.5 text-clay" />
                  {contactPhone}
                </a>
                <Link
                  to="/admin"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 font-medium text-clay"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  {t.nav.admin}
                </Link>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};
