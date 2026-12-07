import { PackageCollectionCategory, TourPackage } from '../types/travel';
import { LEGACY_TOURS } from './legacyTours';
import { EXPANDED_TOURS } from './expandedTours';

const INDICATIVE_NOTE =
  'Indicative sample starting tariff per person (twin-sharing) — editable in CMS and subject to travel dates, hotel tier, and group size.';

const LEGACY_CATEGORY_MAP: Record<string, PackageCollectionCategory[]> = {
  'tour-japan-craft': ['International Tour Packages', 'Customized Packages', 'Honeymoon Packages'],
  'tour-amalfi-cilento': ['International Tour Packages', 'Honeymoon Packages', 'Customized Packages'],
  'tour-dolomites-sanctuaries': ['International Tour Packages', 'Adventure Packages', 'Honeymoon Packages'],
  'tour-morocco-atlas': ['International Tour Packages', 'Customized Packages', 'Family Packages'],
  'tour-patagonia-wilderness': ['International Tour Packages', 'Adventure Packages', 'Customized Packages'],
  'tour-indonesia-valleys': ['International Tour Packages', 'Honeymoon Packages', 'Family Packages'],
  'tour-lofoten-arctic': ['International Tour Packages', 'Adventure Packages'],
  'tour-ladakh-monasteries': ['Domestic Tour Packages', 'Adventure Packages', 'Group Tours', 'Customized Packages'],
};

const ENRICHED_LEGACY_TOURS: TourPackage[] = LEGACY_TOURS.map((tour) => {
  const isDomestic = tour.country === 'India';
  return {
    ...tour,
    scope: isDomestic ? 'domestic' : 'international',
    indiaRegion: isDomestic ? 'North India' : undefined,
    packageCategories: LEGACY_CATEGORY_MAP[tour.id] ?? [
      isDomestic ? 'Domestic Tour Packages' : 'International Tour Packages',
      'Customized Packages',
    ],
    pricingNote: INDICATIVE_NOTE,
  };
});

export const INITIAL_TOURS: TourPackage[] = [
  ...EXPANDED_TOURS,
  ...ENRICHED_LEGACY_TOURS,
];
