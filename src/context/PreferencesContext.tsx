import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CurrencyCode, LanguageCode } from '../types/travel';
import { formatPrice as formatPriceUtil } from '../utils/currency';
import { TRANSLATIONS, TranslationDictionary } from '../data/translations';
import { trackEvent } from '../hooks/useAnalytics';

interface PreferencesContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  formatPrice: (amountUSD: number) => string;
  t: TranslationDictionary;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>('USD');
  const [language, setLanguageState] = useState<LanguageCode>('en');

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    trackEvent('change_currency', { currency: code });
  };

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    trackEvent('change_language', { language: lang });
  };

  const value = useMemo<PreferencesContextValue>(
    () => ({
      currency,
      setCurrency,
      language,
      setLanguage,
      formatPrice: (amountUSD: number) => formatPriceUtil(amountUSD, currency),
      t: TRANSLATIONS[language] || TRANSLATIONS.en,
    }),
    [currency, language]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
};

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
