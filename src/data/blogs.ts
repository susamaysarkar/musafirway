import { BlogPost } from '../types/travel';

export const INITIAL_BLOGS: BlogPost[] = [
  {
    id: 'blog-quiet-season',
    slug: 'quiet-season-mediterranean-shoulder-months',
    title: 'The Quiet Season: Why Shoulder Months Offer the Most Intimate Way to See Southern Europe',
    excerpt:
      'Trading late-July heat for late-May lemon blossoms or October harvest light transforms coastal Italy from a spectacle into a conversation.',
    category: 'Travel Tips',
    author: {
      name: 'Clara Conti',
      role: 'Mediterranean Regional Specialist',
    },
    publishedAt: '2026-10-18',
    readingTimeMinutes: 6,
    coverImage: {
      key: 'amalfi',
      alt: 'Warm October late-afternoon light across terraced cliffs on the Amalfi Coast',
      caption: 'October light along Campania’s limestone terraces.',
    },
    relatedDestinationSlug: 'amalfi-coast-italy',
    tags: ['Italy', 'Seasonal Planning', 'Coastal Travel', 'Slow Travel'],
    featured: true,
    sections: [
      {
        heading: 'When the Sea Retains Summer’s Warmth',
        paragraphs: [
          'A persistent myth keeps travelers tethered to July and August on the Mediterranean: the fear that autumn seas turn chilly. In reality, the Tyrrhenian Sea acts as a vast thermal reservoir. Throughout late September and well into mid-October, water temperatures off Ravello, Capri, and Cilento hover comfortably between 22°C and 24°C—often warmer than early June.',
          'What changes dramatically is the cadence ashore. Coastal stone footpaths like the Sentiero dei Limoni become fragrant morning walks rather than heat-endurance tests, and skippers can anchor wooden launches quietly off coves that buzzed with August tenders.',
        ],
        pullQuote:
          'Luxury in coastal Europe is rarely about marble lobbies; it is almost always a function of timing, light, and unhurried conversation.',
      },
      {
        heading: 'Harvest Tables Over Peak-Season Menus',
        paragraphs: [
          'Traveling in May or October also aligns your table with southern Italy’s finest agricultural transitions. Spring brings wild fennel, fava beans, and the first fragrant Sfusato lemon harvests; October coincides with the olive pressings in Cilento and white grape harvests clinging to Furore’s sea cliffs.',
          'Family-owned trattorias and vineyard owners—stretched thin during midsummer—have time to pull up a chair, open an older cellar bottle, and share the story behind a dish.',
        ],
      },
      {
        heading: 'Practical Timing Windows to Bookmark',
        paragraphs: [
          'For Campania and Sicily, aim for May 5 to June 15 or September 20 to October 25. If school holidays require July or August travel, pair two nights in a high-perched town like Ravello with five nights further south along the protected Cilento National Park coast, where clarity of water meets remarkable calm.',
        ],
      },
    ],
  },
  {
    id: 'blog-kyoto-craft',
    slug: 'kyoto-living-craft-visiting-studios-respectfully',
    title: 'Inside Kyoto’s Living Craft: Visiting Fifth-Generation Studios Respectfully',
    excerpt:
      'How thoughtful preparation, small scale, and specialist interpretation open the sliding cedar doors of Kyoto’s working ceramic, lacquer, and tea ateliers.',
    category: 'Destination Guides',
    author: {
      name: 'Kenji Takahashi',
      role: 'Japan Cultural Curator',
    },
    publishedAt: '2026-11-04',
    readingTimeMinutes: 7,
    coverImage: {
      key: 'tea-craft',
      alt: 'Handcrafted ceramic matcha bowl and bamboo whisk on aged cedar table in Kyoto',
      caption: 'Tools of daily tea practice in a Kyoto wooden studio.',
    },
    relatedDestinationSlug: 'kyoto-japan',
    tags: ['Japan', 'Kyoto', 'Craftsmanship', 'Cultural Etiquette'],
    featured: true,
    sections: [
      {
        heading: 'Workshops Are Living Studios, Not Showrooms',
        paragraphs: [
          'In Kyoto’s Nishijin textile quarter and Higashiyama kiln lanes, the wooden machiya facade often conceals both a multi-generational family home and an active workshop fulfilling seasonal commissions for temples and tea schools.',
          'Because masters work with moisture-sensitive urushi lacquer, delicate gold leaf, or hand-thrown clay, unannounced drop-ins or large groups disrupt concentration. Arranging private visits for two to four guests accompanied by a trusted cultural interpreter transforms the encounter for both host and visitor.',
        ],
        pullQuote:
          'When you ask how a glaze responds to autumn humidity rather than how fast a piece can ship, the entire studio opens up.',
      },
      {
        heading: 'Three Small Etiquette Details That Matter',
        paragraphs: [
          'First, wear clean, easily removable shoes and understated socks—you will step onto raised tatami platforms frequently. Second, avoid strong perfume or cologne, particularly before a chakai tea gathering or incense house visit where subtle cedar and aloeswood aromas are central to the experience.',
          'Finally, ask before photographing worktables: many studios create bespoke pieces for private patrons before public exhibition.',
        ],
      },
    ],
  },
  {
    id: 'blog-patagonia-packing',
    slug: 'packing-layering-field-guide-patagonia',
    title: 'Packing for Extreme Contrasts: A Field Guide to Layering for Patagonia',
    excerpt:
      'Four seasons before lunch is not a figure of speech at 51° South. Here is the exact lightweight layering system our naturalists carry every day.',
    category: 'Travel Tips',
    author: {
      name: 'Mateo Valdés',
      role: 'Andes & Patagonia Expedition Lead',
    },
    publishedAt: '2026-09-29',
    readingTimeMinutes: 5,
    coverImage: {
      key: 'patagonia',
      alt: 'Windswept golden grass and granite towers in Torres del Paine at dawn',
      caption: 'Sub-Antarctic dawn clouds clearing above Torres del Paine.',
    },
    relatedDestinationSlug: 'patagonia-chile',
    tags: ['Patagonia', 'Packing Guide', 'Hiking', 'Expedition'],
    featured: false,
    sections: [
      {
        heading: 'Why Windproof Shells Matter More Than Heavy Parkas',
        paragraphs: [
          'Travelers bound for Chilean Patagonia often overpack bulky winter coats suited to motionless Arctic nights. On active trail days around Lake Pehoé or French Valley, body heat rises quickly on climbs while katabatic gusts off the Southern Patagonian Ice Field cool you rapidly on exposed saddles.',
          'Three thin, modular layers outperform one heavy jacket every time: a 200-weight merino wool base layer, a breathable gridded fleece or lightweight synthetic mid-layer, and a true three-layer waterproof/windproof membrane shell with pit zips.',
        ],
      },
      {
        heading: 'Footwear & Evening Lodge Comfort',
        paragraphs: [
          'Broken-in mid-height waterproof hiking boots protect ankles on glacial moraine rock, paired with merino socks and a lightweight neck gaiter. Inside Patagonia’s timber wilderness lodges, dress codes are delightfully relaxed—warm cashmere or wool knitwear and comfortable slip-on shoes are ideal beside the hearth.',
        ],
      },
    ],
  },
  {
    id: 'blog-dolomites-rifugio',
    slug: 'rifugio-culture-south-tyrol-dolomites',
    title: 'Rifugio Culture in South Tyrol: Where High-Altitude Trails Meet Remarkable Mountain Dining',
    excerpt:
      'In the Ladin valleys of the Dolomites, walking from meadow to ridge culminates at sunlit timber huts pouring biodynamic Alto Adige whites.',
    category: 'Travel Experiences',
    author: {
      name: 'Elena Hofer',
      role: 'Alpine Journey Designer',
    },
    publishedAt: '2026-08-22',
    readingTimeMinutes: 6,
    coverImage: {
      key: 'dolomites',
      alt: 'Golden morning light across alpine meadows and limestone spires in the Dolomites',
      caption: 'High-meadow footpaths linking South Tyrol’s mountain huts.',
    },
    relatedDestinationSlug: 'dolomites-italy',
    tags: ['Dolomites', 'Culinary', 'Hiking', 'South Tyrol'],
    featured: false,
    sections: [
      {
        heading: 'Three Languages, One Extraordinary Table',
        paragraphs: [
          'Nowhere else in the Alps do culinary traditions intersect quite like South Tyrol (Alto Adige). Within a single afternoon hike across Alpe di Siusi or Alta Badia, menus weave together Austro-Tyrolean mountain comfort—speck knödel and warm apple strudel with vanilla cream—alongside handmade Italian pasta and indigenous Ladin barley soups.',
          'Many family-run huts remain in the third generation, pairing local mountain cheeses and cured meats with crisp Kerner, Sylvaner, and Lagrein wines grown on steep valley slopes just below.',
        ],
      },
      {
        heading: 'Pacing Your Day Around Mountain Weather',
        paragraphs: [
          'Summer convective clouds often build around granite and limestone towers by 3:00 p.m. Starting on the trail at 8:30 a.m. gives you crystal-clear morning panoramas and places you on a sunny wooden rifugio deck by 12:30 p.m., descending comfortably to your lodge spa mid-afternoon.',
        ],
      },
    ],
  },
  {
    id: 'blog-ladakh-acclimatization',
    slug: 'slow-acclimatization-ladakh-humane-itinerary',
    title: 'Slow Acclimatization in Ladakh: Designing a Humane, Unhurried Himalayan Itinerary',
    excerpt:
      'Why descending 400 meters into apricot-shaded lower valleys on arrival day transforms both physical comfort and cultural depth in Ladakh.',
    category: 'Destination Guides',
    author: {
      name: 'Tenzin Namgyal',
      role: 'Himalayan Regional Advisor',
    },
    publishedAt: '2026-07-14',
    readingTimeMinutes: 6,
    coverImage: {
      key: 'ladakh',
      alt: 'Ancient whitewashed monastery perched on a crag above the Indus Valley in Ladakh',
      caption: 'Morning light across Trans-Himalayan ridges in Ladakh.',
    },
    relatedDestinationSlug: 'ladakh-india',
    tags: ['Ladakh', 'India', 'High Altitude', 'Responsible Travel'],
    featured: false,
    sections: [
      {
        heading: 'Respecting 3,500 Meters From Hour One',
        paragraphs: [
          'Landing at Leh’s airport directly from sea-level Delhi places you immediately at 3,500 meters (11,500 feet). Rushed itineraries that schedule palace climbs on Day 1 or cross 5,000-meter passes on Day 2 invite unnecessary fatigue and headaches.',
          'By driving gently 45 minutes downstream to conserved heritage houses in Nimmu (~3,100 meters), surrounded by walnut and apricot orchards, your body adapts naturally while you enjoy garden lunches and flat walks near the 11th-century murals of Alchi.',
        ],
      },
      {
        heading: 'Dawn Over Midday at Living Monasteries',
        paragraphs: [
          'Once acclimatized, visiting monasteries such as Thiksey at 6:00 a.m. allows you to witness resident monks gathering for morning prayers and butter tea—experiencing gompas as living spiritual communities rather than daytime museums.',
        ],
      },
    ],
  },
  {
    id: 'blog-riad-vs-kasbah',
    slug: 'choosing-riad-vs-atlas-kasbah-morocco',
    title: 'Choosing a Courtyard Riad vs. an Atlas Kasbah: How Architecture Shapes Your Days in Morocco',
    excerpt:
      'Inward-looking medina sanctuaries and outward-gazing mountain citadels create a natural two-part rhythm for a Moroccan journey.',
    category: 'Luxury Stays',
    author: {
      name: 'Nadia Benali',
      role: 'North Africa Specialist',
    },
    publishedAt: '2026-11-21',
    readingTimeMinutes: 5,
    coverImage: {
      key: 'marrakech',
      alt: 'Tranquil courtyard riad in Marrakech with carved arches and emerald plunge pool',
      caption: 'Inward-facing courtyard calm in Marrakech’s historic medina.',
    },
    relatedDestinationSlug: 'atlas-marrakech-morocco',
    tags: ['Morocco', 'Architecture', 'Boutique Stays', 'Marrakech'],
    featured: false,
    sections: [
      {
        heading: 'The Inward Sanctuary of the Riad',
        paragraphs: [
          'Traditional Marrakech riads have almost no street-facing windows. Instead, life turns inward toward a planted central courtyard open to the sky—cooled by a marble fountain, citrus trees, and thick tadelakt lime-plaster walls. After hours exploring vibrant medina ateliers, stepping back inside feels restorative and deeply private.',
        ],
      },
      {
        heading: 'The Horizon Drama of the Mountain Kasbah',
        paragraphs: [
          'Ninety minutes south in the High Atlas, architecture reverses direction: rammed-earth kasbahs perch on hilltops with wide terraces framing terraced juniper valleys and snow-dusted 4,000-meter peaks. Pairing three nights in a medina riad with three nights in an Atlas kasbah gives a nine-day journey effortless spatial contrast.',
        ],
      },
    ],
  },
];
