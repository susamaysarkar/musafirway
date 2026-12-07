import { CustomerReview } from '../types/travel';

/**
 * Transparency note:
 * Seed entries below are explicitly flagged `isSampleSeed: true` to demonstrate
 * the Verified Booking & Moderation architecture without claiming fabricated live testimonials.
 * Site administrators can toggle `showSampleSeedReviews` off in `/admin` once connected
 * to a production booking database.
 */
export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-demo-1',
    reviewerName: 'Sample Guest — H. & M. Lindqvist',
    reviewerLocation: 'Stockholm, Sweden',
    tourSlug: 'temples-tea-masters-art-islands-japan',
    tourTitle: 'Temples, Tea Masters & Art Islands of Japan',
    destinationName: 'Kyoto & Seto Inland Sea',
    travelMonth: 'November 2026 (Demo Seed)',
    rating: 5,
    title: 'Unhurried pacing and remarkable private studio introductions',
    comment:
      'Having luggage forwarded seamlessly between Kyoto, Kanazawa, and Naoshima let us enjoy train journeys with just a daypack. Entering Daitoku-ji at dawn before crowds arrived was unforgettable.',
    bookingReferenceMasked: 'MW-DEMO-01',
    verifiedBooking: true,
    moderationStatus: 'approved',
    isSampleSeed: true,
    createdAt: '2026-11-18',
  },
  {
    id: 'rev-demo-2',
    reviewerName: 'Sample Guest — R. Deshmukh Family',
    reviewerLocation: 'Mumbai, India',
    tourSlug: 'alta-via-alpine-sanctuaries-dolomites',
    tourTitle: 'Alta Via & Alpine Sanctuaries of the Dolomites',
    destinationName: 'Dolomites & South Tyrol',
    travelMonth: 'September 2026 (Demo Seed)',
    rating: 5,
    title: 'Flexible alpine guiding tailored to two generations',
    comment:
      'Our mountain guide adjusted trail elevation each morning so both my parents and us could enjoy the Seceda ridgelines and meet at the same sunlit rifugio for lunch.',
    bookingReferenceMasked: 'MW-DEMO-02',
    verifiedBooking: true,
    moderationStatus: 'approved',
    isSampleSeed: true,
    createdAt: '2026-10-02',
  },
  {
    id: 'rev-demo-3',
    reviewerName: 'Sample Guest — A. & C. Vance',
    reviewerLocation: 'Boston, USA',
    tourSlug: 'tyrrhenian-shores-amalfi-cilento',
    tourTitle: 'Tyrrhenian Shores: Amalfi, Capri & Unspoiled Cilento',
    destinationName: 'Amalfi & Cilento Coast',
    travelMonth: 'October 2026 (Demo Seed)',
    rating: 5,
    title: 'Pairing Ravello with quiet Cilento made all the difference',
    comment:
      'October water was still warm enough for swimming off Capri from our wooden boat charter, and ending along the quiet Cilento coast near Paestum felt restorative.',
    bookingReferenceMasked: 'MW-DEMO-03',
    verifiedBooking: true,
    moderationStatus: 'approved',
    isSampleSeed: true,
    createdAt: '2026-10-27',
  },
  {
    id: 'rev-demo-pending',
    reviewerName: 'Sample Pending Submission — E. Laurent',
    reviewerLocation: 'Lyon, France',
    tourSlug: 'kasbahs-artisans-high-atlas-morocco',
    tourTitle: 'Kasbahs, Artisans & High Atlas Trails',
    destinationName: 'Marrakech & High Atlas',
    travelMonth: 'November 2026 (Awaiting Moderation)',
    rating: 5,
    title: 'Zero commercial pressure in the medina & serene Atlas walks',
    comment:
      'Every artisan studio visit felt genuine and educational. Staying in the Ouirgane Valley before Agafay broke up the journey beautifully.',
    bookingReferenceMasked: 'MW-2048',
    verifiedBooking: true,
    moderationStatus: 'pending',
    isSampleSeed: true,
    createdAt: '2026-11-29',
  },
];
