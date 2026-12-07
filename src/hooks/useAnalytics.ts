export interface AnalyticsEventItem {
  id: string;
  event: string;
  meta?: Record<string, string | number | boolean>;
  timestamp: string;
}

const sessionAnalyticsFeed: AnalyticsEventItem[] = [];

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    plausible?: (event: string, options?: { props?: Record<string, unknown> }) => void;
  }
}

export function trackEvent(
  event: string,
  meta?: Record<string, string | number | boolean>
): void {
  const entry: AnalyticsEventItem = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    event,
    meta,
    timestamp: new Date().toISOString(),
  };
  sessionAnalyticsFeed.unshift(entry);
  if (sessionAnalyticsFeed.length > 50) {
    sessionAnalyticsFeed.pop();
  }

  if (typeof window !== 'undefined') {
    if (typeof window.gtag === 'function') {
      window.gtag('event', event, meta);
    }
    if (typeof window.plausible === 'function') {
      window.plausible(event, { props: meta });
    }
  }
}

export function getAnalyticsFeed(): AnalyticsEventItem[] {
  return [...sessionAnalyticsFeed];
}
