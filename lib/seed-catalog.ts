import { Product, PromoCode, ShippingOption } from './types';

export const SEED_PRODUCTS: Product[] = [
  // ── TRAYS & PLATTERS ──────────────────────────────────────────
  {
    id: 'res-01',
    name: 'Aethelgard Botanical Vanity Platter',
    slug: 'aethelgard-botanical-vanity-platter',
    tagline: 'Preserved White Hydrangeas & Red Petals with 24K Floating Gold Leaf & Hand-Poured Crystal Resin',
    price: 6450,
    category: 'trays',
    subcategory: 'Vanity Platters',
    isBestseller: true,
    isCustomizable: true,
    tags: ['Pressed Florals', 'Gold Foil', 'Vanity Tray', 'Gilded Rim'],
    rating: 4.95,
    reviewsCount: 38,
    description: 'An ethereal heirloom centerpiece vanity platter encapsulating preserved wild crimson petals, freshwater pearls, and genuine 24K Italian gold foil. Cast with multiple layers of food-safe crystal epoxy resin with hand-beveled gilded edges.',
    artisanStory: 'Each floral sprig is hand-pressed in our studio over 21 days before being suspended in slow-curing crystal resin. No two pieces are ever identical.',
    careInstructions: [
      'Wipe clean with a damp microfiber cloth and mild soap',
      'Heat resistant up to 75°C (ideal for warm coffee cups and perfume bottles)',
      'Keep away from prolonged direct harsh sunlight to preserve crystal clarity',
      'Do not place in dishwasher or microwave'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/coasters/image.png',
    galleryImages: ['/coasters/image.png'],
    images: [
      {
        id: 'res-01-main',
        src: '/coasters/image.png',
        alt: 'Aethelgard Botanical Vanity Platter with preserved crimson rose petals, white pearls, and hand-gilded 24K gold scalloped edges',
      },
    ],
    colorHex: '#f6efe4',
    colorName: 'Frosted Pearl & Gold',
    occasion: 'Weddings & Nikkah',
    specs: {
      shape: 'Organic Scalloped Oval with Gilded Edges',
      dimensions: '32cm x 22cm x 1.8cm',
      weight: '820g',
      finish: 'Ultra-High Gloss Polished',
      heatResistance: 'Up to 75°C (167°F)',
      cureTime: '72-Hour Multi-Layer Cure'
    },
    sizeOptions: [
      { name: 'Standard Medium (32 x 22 cm)', dimension: '32 x 22 cm', priceDelta: 0 },
      { name: 'Grand Luxury (42 x 28 cm)', dimension: '42 x 28 cm', priceDelta: 2200 }
    ],
    reviews: [
      {
        id: 'rev-01',
        author: 'Mahnoor Tariq',
        location: 'Karachi, Clifton',
        rating: 5,
        date: '18 Sep 2026',
        comment: 'The floral clarity is breathtaking in person! The gold leaf reflects warm light so gorgeously on my vanity table. Came in an exquisite ribboned gift box.',
        verifiedPurchase: true
      },
      {
        id: 'rev-02',
        author: 'Zainab Siddiqui',
        location: 'Lahore, DHA Phase 6',
        rating: 5,
        date: '02 Sep 2026',
        comment: 'Ordered as a Nikkah morning gift for my sister. The packaging, handwritten wax-sealed note, and flawless glossy finish made it the highlight of the bridal suite.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-07',
    name: 'Nocturne Noir & Gilded Oval Vanity Tray',
    slug: 'nocturne-noir-gilded-oval-vanity-tray',
    tagline: 'Obsidian Black & Frosted Crystal Resin Partitioned with Genuine 24K Gold Flakes',
    price: 5800,
    category: 'trays',
    subcategory: 'Vanity Trays',
    tags: ['Vanity Tray', 'Black & Gold', 'Statement Platter', 'Modern Luxe'],
    rating: 4.96,
    reviewsCount: 34,
    description: 'A striking oval organizer tray designed with a diagonal contrast split: deep obsidian black resin on one side and glistening frosted crystal on the other, united by a rich vein of hand-placed gold leaf flakes.',
    artisanStory: 'Poured in dual-viscosity layers to prevent black and clear resins from intermixing prematurely, creating a crisp botanical-veined horizon.',
    careInstructions: [
      'Clean with a soft microfiber cloth',
      'Avoid abrasive cleaners or steel wool',
      'Ideal for sunglasses, watches, perfumes, and entry table keys'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/trays/image copy 10.png',
    galleryImages: ['/trays/image copy 10.png'],
    images: [
      {
        id: 'res-07-main',
        src: '/trays/image copy 10.png',
        alt: 'Nocturne Noir and Gilded Oval Vanity Tray split diagonally between deep obsidian resin and frosted crystal with 24K gold flakes',
      },
    ],
    colorHex: '#232220',
    colorName: 'Obsidian Noir & Gold',
    occasion: 'Housewarming',
    specs: {
      shape: 'Elongated Oval Pill Tray',
      dimensions: '30cm x 16cm x 1.5cm',
      weight: '640g',
      finish: 'Dual Satin & High Gloss',
      heatResistance: 'Up to 75°C',
      cureTime: '72-Hour Precision Pour'
    },
    reviews: [
      {
        id: 'rev-07-1',
        author: 'Farhan Zaidi',
        location: 'Karachi, PECHS',
        rating: 5,
        date: '16 Sep 2026',
        comment: 'Super sleek and modern! Sits on my dresser for my daily watch and cologne collection.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-09',
    name: 'Aurelia Gilded Ivory Vanity Vessel & Tray',
    slug: 'aurelia-gilded-ivory-vanity-vessel-tray',
    tagline: 'Sculpted Fluted Ivory Resin Candle Stand / Brush Holder with Scalloped Catchall Coaster',
    price: 4850,
    category: 'trays',
    subcategory: 'Vanity Sets',
    tags: ['Vanity Set', 'Ivory Marbling', 'Gold Leaf Edge', 'Catchall Tray'],
    rating: 4.92,
    reviewsCount: 29,
    description: 'An elegant dressing table duo comprising a fluted cylindrical vessel for makeup brushes or pillar candles, resting upon a matching scalloped resin catchall tray with hand-gilded 24K gold foil trim.',
    artisanStory: 'Hand-swirled with pearlescent ivory pigments and liquid gold leaf accents, resulting in an organic marble-like texture.',
    careInstructions: [
      'Wipe clean with a moist cloth',
      'Safe for dry brush storage and LED or pillar candles'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/trays/image copy 9.png',
    galleryImages: ['/trays/image copy 9.png'],
    images: [
      {
        id: 'res-09-main',
        src: '/trays/image copy 9.png',
        alt: 'Aurelia Gilded Ivory Vanity Vessel and scalloped catchall resin tray marbled in champagne ivory with gold leaf edges',
      },
    ],
    colorHex: '#dfbf83',
    colorName: 'Champagne Ivory & Gold',
    occasion: 'Weddings & Nikkah',
    specs: {
      shape: 'Fluted Cup + Scalloped Base Tray',
      dimensions: 'Vessel: 12cm H x 8cm W | Base Tray: 16cm diameter',
      weight: '750g set',
      finish: 'Silk Luster Resin with Gold Leaf Edges',
      heatResistance: 'Up to 75°C',
      cureTime: '72-Hour Sculptural Cure'
    },
    reviews: [
      {
        id: 'rev-09-1',
        author: 'Anum Jawad',
        location: 'Karachi, DHA Phase 8',
        rating: 5,
        date: '19 Sep 2026',
        comment: 'Ordered the gilded vanity vessel with tray. The ivory marbling was flawless and the botanicals looked pristine. Absolute perfection.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-12',
    name: 'Ophelia Preserved Rose Vanity Tray & Bath Ensemble',
    slug: 'ophelia-preserved-rose-vanity-tray-bath-ensemble',
    tagline: '3-Piece Atelier Vanity Set: Dispenser, Tumbler, and Preserved Botanical Soap Tray',
    price: 7600,
    category: 'trays',
    subcategory: 'Bath & Vanity Sets',
    isNewArrival: true,
    tags: ['Vanity Set', 'Preserved Rose', 'Bath Accessories', 'Heirloom Decor'],
    rating: 4.98,
    reviewsCount: 42,
    description: 'A luxurious 3-piece powder room ensemble cast in crystal resin with real suspended pink garden rosebuds, baby’s breath, and golden shimmer. Includes an oval vanity tray, lotion dispenser with brushed gold pump, and brush tumbler.',
    artisanStory: 'Each floral bud is freeze-dried before being vacuum-poured inside thick resin walls, ensuring permanent clarity without yellowing.',
    careInstructions: [
      'Rinse with lukewarm water and dry with cotton cloth',
      'Water-resistant and shatterproof resin body'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/dish/image copy 16.png',
    galleryImages: ['/dish/image copy 16.png'],
    images: [
      {
        id: 'res-12-main',
        src: '/dish/image copy 16.png',
        alt: 'Ophelia Preserved Rose 3-piece resin vanity and bath set with soap dispenser, brush tumbler, and oval dish',
      },
    ],
    colorHex: '#c98f86',
    colorName: 'Rose Petal Blush',
    occasion: 'Weddings & Nikkah',
    specs: {
      shape: '3-Piece Ensemble (Tray, Pump, Tumbler)',
      dimensions: 'Tray: 22cm x 12cm | Dispenser: 18cm H | Tumbler: 11cm H',
      weight: '1.2kg total',
      finish: 'Mirror Polished Epoxy with Real Botanicals',
      heatResistance: 'Up to 70°C',
      cureTime: '96-Hour Slow Cure'
    },
    reviews: [
      {
        id: 'rev-12-1',
        author: 'Haleema Raza',
        location: 'Lahore, Cantt',
        rating: 5,
        date: '11 Sep 2026',
        comment: 'Transformed my powder room! The real roses inside look like they were plucked this morning.',
        verifiedPurchase: true
      }
    ]
  },

  // ── COASTER SETS ──────────────────────────────────────────────
  {
    id: 'res-02',
    name: 'Celeste Ocean Agate Geode Coaster Set (4-Piece)',
    slug: 'celeste-ocean-agate-coaster-set',
    tagline: 'Deep Teal Swirls with Crushed Geode Crystals & Hand-Painted 24K Gold Leaf Trim',
    price: 3850,
    category: 'coasters',
    subcategory: 'Geode Coasters',
    isBestseller: true,
    isCustomizable: true,
    tags: ['Coaster Set', 'Teal Agate', 'Geode Crystals', 'Gift Idea'],
    rating: 4.94,
    reviewsCount: 52,
    description: 'A 4-piece coaster quartet inspired by coastal ocean tide pools. Rich peacock teal and deep sea pigments blend seamlessly into translucent clear pools studded with raw quartz crystal nuggets and hand-painted 24K gold gilding.',
    artisanStory: 'Crafted using a high-viscosity swirl technique developed over 4 years. The metallic gold rim is hand-painted with archival liquid gilding for a timeless finish.',
    careInstructions: [
      'Wipe with a soft cotton cloth',
      'Includes silicone bumper feet to protect marble and wood surfaces',
      'Avoid abrasive scouring pads'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/coasters/ocean-coasters.jpg',
    galleryImages: ['/coasters/ocean-coasters.jpg'],
    images: [
      {
        id: 'res-02-main',
        src: '/coasters/ocean-coasters.jpg',
        alt: 'Celeste Ocean Agate Geode 4-piece coaster set in deep teal resin with raw quartz crystals and gilded gold rims',
      },
    ],
    colorHex: '#1d4b47',
    colorName: 'Ocean Teal & Gold',
    occasion: 'Housewarming',
    specs: {
      shape: 'Geode Agate Slice with Organic Rim',
      dimensions: '11.5cm diameter each (Set of 4)',
      weight: '440g total',
      finish: 'Mirror Gloss with Gilded Edge',
      heatResistance: 'Up to 80°C',
      cureTime: '48-Hour Precision Pour'
    },
    sizeOptions: [
      { name: 'Set of 4 Coasters', dimension: '11.5 cm diameter', priceDelta: 0 },
      { name: 'Set of 6 Coasters + Matching Stand', dimension: '11.5 cm diameter', priceDelta: 1600 }
    ],
    reviews: [
      {
        id: 'rev-03',
        author: 'Hamza Alvi',
        location: 'Islamabad, F-7',
        rating: 5,
        date: '12 Sep 2026',
        comment: 'These look like real slices of gemstones. Every guest who visits asks where we got them. Fantastic craftsmanship!',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-08',
    name: 'Blush Blossom Botanical Coasters (Set of 2)',
    slug: 'blush-blossom-botanical-coasters-pair',
    tagline: 'Pressed English Garden Florals with Floating Gold Leaf in Crystal Clarity',
    price: 2450,
    category: 'coasters',
    subcategory: 'Botanical Coasters',
    tags: ['Pressed Flowers', 'Coasters Pair', 'Gold Flakes', 'Coffee Table Accent'],
    rating: 4.88,
    reviewsCount: 37,
    description: 'A delicate pair of circular crystal resin coasters encapsulating naturally dried blush-pink garden blossoms and 24K gold foil flakes. Perfectly smooth surface with gentle rounded beveled edges.',
    artisanStory: 'Pressed between acid-free blotting card for three weeks to preserve genuine soft pink pigmentation.',
    careInstructions: [
      'Hand wash with warm water and soft sponge',
      'Heat resistant up to 80°C for hot mugs and iced drinks'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/coasters/image copy 6.png',
    galleryImages: ['/coasters/image copy 6.png'],
    images: [
      {
        id: 'res-08-main',
        src: '/coasters/image copy 6.png',
        alt: 'Blush Blossom Botanical Coasters set of two clear round resin coasters with pressed pink garden flowers and gold leaf',
      },
    ],
    colorHex: '#c98f86',
    colorName: 'Blush Floral & Gold',
    occasion: 'Housewarming',
    specs: {
      shape: 'Circular Disk with Beveled Rim',
      dimensions: '10.5cm diameter x 0.8cm thickness (Set of 2)',
      weight: '210g set',
      finish: 'Crystal Clear UV-Shielded',
      heatResistance: 'Up to 80°C',
      cureTime: '48-Hour Precision Pour'
    },
    reviews: [
      {
        id: 'rev-08-1',
        author: 'Ayesha Munir',
        location: 'Lahore, Model Town',
        rating: 5,
        date: '22 Aug 2026',
        comment: 'So feminine and gorgeous. They look like frozen flowers floating on glass.',
        verifiedPurchase: true
      }
    ]
  },

  // ── WALL CLOCKS & ART ─────────────────────────────────────────
  {
    id: 'res-04',
    name: 'Nocturne Obsidian & Gold Geode Wall Clock',
    slug: 'nocturne-obsidian-gold-geode-wall-clock',
    tagline: 'Jet Black Pigments with Raw Pyrite Crystal Vein & Silent Sweep Quartz Mechanism',
    price: 8900,
    category: 'clocks-art',
    subcategory: 'Wall Clocks',
    isBestseller: true,
    tags: ['Statement Piece', 'Geode Clock', 'Silent Quartz', 'Luxury Art'],
    rating: 5.0,
    reviewsCount: 41,
    description: 'A show-stopping 35cm luxury wall clock hand-cast over solid marine-grade base. Features authentic crushed obsidian and raw pyrite crystal central fault-line with 3D metallic gold veins and brushed brass hands.',
    artisanStory: 'Includes an ultra-quiet silent sweeping mechanism with German engineering so there is zero ticking noise in your living room or study.',
    careInstructions: [
      'Requires 1x AA battery (included)',
      'Comes with pre-installed heavy-duty brass wall mounting bracket',
      'Dust with gentle feather duster'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/clocks/geode-clock.jpg',
    galleryImages: ['/clocks/geode-clock.jpg'],
    images: [
      {
        id: 'res-04-main',
        src: '/clocks/geode-clock.jpg',
        alt: 'Nocturne Obsidian and Gold Geode Wall Clock with jet-black resin, central pyrite crystals, and gold veins',
      },
    ],
    colorHex: '#232220',
    colorName: 'Obsidian Noir & Gold',
    occasion: 'Housewarming',
    specs: {
      shape: 'Organic Geode Contour Circle',
      dimensions: '35cm diameter x 2.2cm depth',
      weight: '1.65kg',
      finish: 'Multi-layer 3D Resin with Raw Gemstones',
      heatResistance: 'Ambient Room Decor',
      cureTime: '120-Hour Dual Cure'
    },
    reviews: [
      {
        id: 'rev-05',
        author: 'Dr. Shahmeer Khan',
        location: 'Islamabad, E-11',
        rating: 5,
        date: '20 Sep 2026',
        comment: 'Hands down the most impressive art piece in our new home. The obsidian sparkles under evening spotlighting. Silent motor works flawlessly.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-13',
    name: 'Aegean Tides Ocean Wave Resin Mirror Wall Art',
    slug: 'aegean-tides-ocean-wave-resin-mirror-wall-art',
    tagline: 'Circular Wall Mirror with 3D Sculpted Breaking Seafoam, Coastal Sand, Shells & Leaping Dolphins',
    price: 9400,
    category: 'clocks-art',
    subcategory: 'Wall Mirrors & Art',
    isNewArrival: true,
    isCustomizable: true,
    tags: ['Wall Mirror', 'Ocean Waves', 'Resin Wall Art', 'Statement Decor'],
    rating: 4.98,
    reviewsCount: 26,
    description: 'A magnificent circular statement mirror sculpted with realistic crashing multi-layer ocean waves, authentic seashore sand, real miniature sea shells, and leaping dolphins across an azure-to-deep navy ocean tide.',
    artisanStory: 'Layered over 5 days to build dynamic three-dimensional seafoam ridges and frothy wave crests that appear perpetually frozen in motion.',
    careInstructions: [
      'Clean mirror surface with glass cleaner on a cloth (avoid spraying directly on resin wave texture)',
      'Pre-installed heavy duty sawtooth hanger on back'
    ],
    stockStatus: 'Made to Order',
    leadTime: 'Crafted & ships in 4-6 business days',
    primaryImage: '/mirrors/image copy 17.png',
    galleryImages: ['/mirrors/image copy 17.png'],
    images: [
      {
        id: 'res-13-main',
        src: '/mirrors/image copy 17.png',
        alt: 'Aegean Tides circular resin wall mirror sculpted with 3D turquoise ocean waves, sand, seashells, and leaping dolphins',
      },
    ],
    colorHex: '#1d4b47',
    colorName: 'Ocean Azure & Sand',
    occasion: 'Corporate Luxury',
    specs: {
      shape: 'Circular Wall Mirror with Sculpted Crest',
      dimensions: '45cm diameter x 3cm depth',
      weight: '2.8kg',
      finish: 'High Reflectivity Glass + 3D Resin Waves',
      heatResistance: 'Ambient Display',
      cureTime: '120-Hour Multi-Wave Cure'
    },
    reviews: [
      {
        id: 'rev-13-1',
        author: 'Usman Farooq',
        location: 'Lahore, DHA Phase 5',
        rating: 5,
        date: '21 Sep 2026',
        comment: 'Looks like a luxury art gallery piece. The depth and layering of waves is sensational.',
        verifiedPurchase: true
      }
    ]
  },

  // ── JEWELRY DISHES ────────────────────────────────────────────
  {
    id: 'res-05',
    name: 'Lumina Floral Ring Cone & Catchall Dish Duo',
    slug: 'lumina-floral-ring-cone-catchall-dish-duo',
    tagline: 'Faceted Botanical Ring Cone with Matching Round Pressed Wildflower Jewelry Dish',
    price: 3200,
    category: 'jewelry',
    subcategory: 'Ring Cones & Dishes',
    isBestseller: true,
    tags: ['Ring Cone', 'Jewelry Dish', 'Pressed Florals', 'Bridal Shower'],
    rating: 4.93,
    reviewsCount: 46,
    description: 'A two-piece dressing table companion set: a faceted crystal cone to slip engagement rings onto, paired with a matching round saucer dish for necklaces, earrings, and heirloom bracelets with real meadow buttercups and gold flakes.',
    artisanStory: 'Molded with an organic curved lip to ensure rings glide safely to the center without sliding off.',
    careInstructions: [
      'Rinse with lukewarm water and pat dry with microfiber towel',
      'Ideal for nightstands and powder rooms'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/dish/ring-cone-dish.jpg',
    galleryImages: ['/dish/ring-cone-dish.jpg'],
    images: [
      {
        id: 'res-05-main',
        src: '/dish/ring-cone-dish.jpg',
        alt: 'Lumina Floral faceted crystal resin ring cone paired with a matching round pressed wildflower catchall dish',
      },
    ],
    colorHex: '#dfbf83',
    colorName: 'Meadow Gold & Ivory',
    occasion: 'Birthdays',
    specs: {
      shape: 'Faceted Cone + Circular Dish',
      dimensions: 'Cone: 8cm H | Dish: 11cm diameter',
      weight: '240g set',
      finish: 'Faceted Crystal Buffed',
      heatResistance: 'Standard Room',
      cureTime: '48-Hour Cure'
    },
    reviews: [
      {
        id: 'rev-06',
        author: 'Sana Farooqi',
        location: 'Rawalpindi',
        rating: 5,
        date: '08 Sep 2026',
        comment: 'The cutest ring holder! The wildflowers are preserved so vibrantly. Ordered 3 more for bridesmaids.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-10',
    name: 'Sakura Blossom Botanical Resin Hoop Earrings',
    slug: 'sakura-blossom-botanical-resin-hoop-earrings',
    tagline: 'Featherlight Hand-Cast Resin C-Hoops with Preserved Cherry Blossom Petals & 24K Gold',
    price: 2650,
    category: 'jewelry',
    subcategory: 'Earrings',
    tags: ['Resin Jewelry', 'Hoop Earrings', 'Cherry Blossom', 'Hypoallergenic'],
    rating: 4.91,
    reviewsCount: 38,
    description: 'Delicate chunky C-hoop earrings hand-cast with crystal epoxy resin, encasing miniature pink cherry blossom petals and floating gold leaf. Fitted with hypoallergenic gold-plated posts for comfortable all-day wear.',
    artisanStory: 'Weighed to less than 7 grams per hoop so they never pull or drag the earlobes.',
    careInstructions: [
      'Store in provided velvet pouch',
      'Avoid spraying perfume directly onto earrings'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/jewellery/image copy 11.png',
    galleryImages: ['/jewellery/image copy 11.png'],
    images: [
      {
        id: 'res-10-main',
        src: '/jewellery/image copy 11.png',
        alt: 'Sakura Blossom Botanical Resin C-Hoop Earrings encapsulating pink cherry blossom petals and 24K gold leaf',
      },
    ],
    colorHex: '#c98f86',
    colorName: 'Blush Sakura & Gold',
    occasion: 'Birthdays',
    specs: {
      shape: 'Chunky C-Shape Hoop',
      dimensions: '3.5cm diameter x 0.8cm width',
      weight: '14g pair',
      finish: 'High Polish Glass Smooth',
      heatResistance: 'Standard',
      cureTime: '36-Hour Precision Mold'
    },
    reviews: [
      {
        id: 'rev-10-1',
        author: 'Natasha Rizvi',
        location: 'Islamabad, F-6',
        rating: 5,
        date: '14 Sep 2026',
        comment: 'Super light on the ears! I got stopped twice at a wedding asking where I bought them.',
        verifiedPurchase: true
      }
    ]
  },

  // ── BOTANICAL KEEPSAKES ───────────────────────────────────────
  {
    id: 'res-03',
    name: 'Meadow Bloom Artisanal Resin Clutch Evening Bag',
    slug: 'meadow-bloom-artisanal-resin-clutch-bag',
    tagline: 'Transparent Box Clutch with Real Arranged Wildflowers, Golden Foliage & Beaded Pearl Handle',
    price: 8500,
    category: 'botanicals',
    subcategory: 'Evening Clutches',
    isCustomizable: true,
    tags: ['Resin Clutch', 'Evening Bag', 'Pearl Handle', 'Bridal Luxury'],
    rating: 4.97,
    reviewsCount: 31,
    description: 'A breathtaking showpiece clutch handcrafted from crystal-clear acrylic and resin walls encasing real hand-pressed yellow daisies, russet petals, and green ferns. Accented with an opulent beaded faux pearl carrying handle and gold clasp.',
    artisanStory: 'Assembled by hand with gold metal hardware, designed to hold an iPhone, lipstick, and cardholder securely.',
    careInstructions: [
      'Wipe outer acrylic with a soft lens cloth',
      'Store in protective dust bag when not in use'
    ],
    stockStatus: 'Made to Order',
    leadTime: 'Crafted & ships in 4-5 business days',
    primaryImage: '/bags/image copy 15.png',
    galleryImages: ['/bags/image copy 15.png'],
    images: [
      {
        id: 'res-03-main',
        src: '/bags/image copy 15.png',
        alt: 'Meadow Bloom transparent box clutch evening bag with pressed yellow daisies, wildflowers, and beaded pearl handle',
      },
    ],
    colorHex: '#dfbf83',
    colorName: 'Wildflower Gold & Pearl',
    occasion: 'Weddings & Nikkah',
    specs: {
      shape: 'Structured Rectangular Box Clutch with Clasp',
      dimensions: '18cm x 11cm x 5.5cm',
      weight: '480g',
      finish: 'Optical Acrylic Clarity with Pearl Strap',
      heatResistance: 'Ambient Wear',
      cureTime: '96-Hour Structural Cure'
    },
    reviews: [
      {
        id: 'rev-04',
        author: 'Areeba Kashif',
        location: 'Lahore, Gulberg',
        rating: 5,
        date: '14 Sep 2026',
        comment: 'Carried this to my cousin’s wedding and everyone wanted photos with it! Feels sturdy and looks like pure luxury.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-11',
    name: 'Elysian Meadow Botanical Resin Bangle',
    slug: 'elysian-meadow-botanical-resin-bangle',
    tagline: 'Wide Curved Resin Cuff Bracelet Encapsulating Multi-Colored Wildflowers & Gold Dust',
    price: 2950,
    category: 'jewelry',
    subcategory: 'Bangles & Cuffs',
    tags: ['Resin Bangle', 'Botanical Cuff', 'Wildflowers', 'Statement Jewelry'],
    rating: 4.89,
    reviewsCount: 28,
    description: 'A vibrant solid resin cuff bracelet capturing purple cosmos, yellow buttercups, baby’s breath, and clover leaves in crystal suspension. Smooth curved inner edge for ergonomic comfort on the wrist.',
    artisanStory: 'Cast in a seamless single pour so there are zero rough join lines or seams.',
    careInstructions: [
      'Slip on gently over hand',
      'Clean with microfiber cloth'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/jewellery/image copy 12.png',
    galleryImages: ['/jewellery/image copy 12.png'],
    images: [
      {
        id: 'res-11-main',
        src: '/jewellery/image copy 12.png',
        alt: 'Elysian Meadow wide clear resin cuff bangle encapsulating purple cosmos and yellow meadow wildflowers',
      },
    ],
    colorHex: '#38857e',
    colorName: 'Meadow Multi & Gold',
    occasion: 'Birthdays',
    specs: {
      shape: 'Continuous Wide Bangle',
      dimensions: '6.5cm inner diameter x 3.2cm band height',
      weight: '55g',
      finish: 'Curved Glass Sheen Polished',
      heatResistance: 'Resistant',
      cureTime: '48-Hour Cure'
    },
    reviews: [
      {
        id: 'rev-11-1',
        author: 'Nida Qureshi',
        location: 'Islamabad, G-11',
        rating: 5,
        date: '15 Sep 2026',
        comment: 'The flowers look like a meadow garden captured on my wrist. Love it!',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-14',
    name: 'Rosé Reverie Floral Wine Goblet Candle Holder',
    slug: 'rose-reverie-floral-wine-goblet-candle-holder',
    tagline: 'Stemmed Glass Chalice with Double-Walled Resin Encasing Real Pink Garden Roses & Tea Light Well',
    price: 3650,
    category: 'botanicals',
    subcategory: 'Candle Holders',
    isNewArrival: true,
    tags: ['Candle Holder', 'Wine Goblet', 'Pressed Roses', 'Table Centerpiece'],
    rating: 4.95,
    reviewsCount: 35,
    description: 'An enchanting goblet lantern featuring double-walled glass filled with crystal resin holding real dried roses and wildflowers in suspended weightlessness, with a central recess for tealight candles.',
    artisanStory: 'Tied with a mint satin ribbon and handwritten botanical tag, ready to light up romantic dinners.',
    careInstructions: [
      'Wipe glass with a dry cloth',
      'Use standard tealight candles or LED tea lights'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/candles/image copy 14.png',
    galleryImages: ['/candles/image copy 14.png'],
    images: [
      {
        id: 'res-14-main',
        src: '/candles/image copy 14.png',
        alt: 'Rose Reverie stemmed glass wine goblet candle holder with double-walled resin, pink garden roses, and lit tealight',
      },
    ],
    colorHex: '#c98f86',
    colorName: 'Rose Petal Pink',
    occasion: 'Weddings & Nikkah',
    specs: {
      shape: 'Stemmed Goblet Chalice with Candle Recess',
      dimensions: '16cm H x 11cm diameter rim',
      weight: '420g',
      finish: 'Double-Walled Optical Glass & Resin',
      heatResistance: 'Heat Shielded Inner Well',
      cureTime: '72-Hour Double Wall Cure'
    },
    reviews: [
      {
        id: 'rev-14-1',
        author: 'Fatima Noor',
        location: 'Karachi, Gulshan',
        rating: 5,
        date: '10 Sep 2026',
        comment: 'Lit this with a candle on our anniversary dinner. The glow through the pink rose petals was pure poetry.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-16',
    name: 'Celestial Twilight Monogram Pendant Necklace',
    slug: 'celestial-twilight-monogram-pendant-necklace',
    tagline: 'Midnight Navy Shimmer Medallion with Gold Calligraphy Initial, Baby’s Breath & Gold Butterfly Chain',
    price: 2450,
    category: 'jewelry',
    subcategory: 'Necklaces',
    isNewArrival: true,
    isCustomizable: true,
    tags: ['Initial Necklace', 'Pendant', 'Monogram Jewelry', 'Personalized'],
    rating: 4.94,
    reviewsCount: 44,
    description: 'A bespoke round medallion pendant capturing deep celestial navy swirl pigment, real white baby’s breath florals, and an embedded metallic gold initial. Suspended on a 18K gold-plated cable chain accented with dainty gold butterfly charms.',
    artisanStory: 'Personalized letters are permanently cast beneath two protective coats of UV-resistant crystal resin.',
    careInstructions: [
      'Avoid wearing while showering or swimming',
      'Keep in jewelry pouch when not worn'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/jewellery/image copy 13.png',
    galleryImages: ['/jewellery/image copy 13.png'],
    images: [
      {
        id: 'res-16-main',
        src: '/jewellery/image copy 13.png',
        alt: 'Celestial Twilight midnight navy round resin pendant necklace with gold initial T, baby breath florals, and butterfly chain',
      },
    ],
    colorHex: '#1e3a5f',
    colorName: 'Midnight Navy & Gold',
    occasion: 'Birthdays',
    specs: {
      shape: 'Circular Medallion on Butterfly Chain',
      dimensions: 'Pendant: 3cm diameter | Chain: 45cm + 5cm extension',
      weight: '18g',
      finish: 'High Gloss Crystal Dome',
      heatResistance: 'Standard',
      cureTime: '48-Hour Micro Cure'
    },
    reviews: [
      {
        id: 'rev-16-1',
        author: 'Hira Mansoor',
        location: 'Faisalabad',
        rating: 5,
        date: '17 Sep 2026',
        comment: 'Ordered with my initial. The butterfly accents on the chain make it so special and unique!',
        verifiedPurchase: true
      }
    ]
  },

  // ── BOOKMARKS & ACCENTS ───────────────────────────────────────
  {
    id: 'res-06',
    name: 'Rose Quartz Stardust Resin Bookmark',
    slug: 'rose-quartz-stardust-resin-bookmark',
    tagline: 'Ultra-Slim Shatterproof Resin Bookmark with Rose Gold Flakes & Mauve Silk Tassel',
    price: 1350,
    category: 'botanicals',
    subcategory: 'Bookmarks',
    isBestseller: true,
    tags: ['Bookmark', 'Rose Gold', 'Silk Tassel', 'Gift Guide', 'Under Rs 2000'],
    rating: 4.92,
    reviewsCount: 88,
    description: 'A slender, shatter-resistant bookmark infused with shimmering cosmetic-grade rose gold glitter flakes and clear glass resin. Finished with a hand-braided mauve silk tassel.',
    artisanStory: 'Flexible yet durable formula specially calibrated so it never bends out of shape or damages delicate book pages.',
    careInstructions: [
      'Wipe clean with dry cloth',
      'Waterproof and scratch-resistant'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/bookmarks/image copy.png',
    galleryImages: ['/bookmarks/image copy.png'],
    images: [
      {
        id: 'res-06-main',
        src: '/bookmarks/image copy.png',
        alt: 'Rose Quartz Stardust clear resin bookmark with shimmering rose gold flakes and mauve silk tassel resting on a book',
      },
    ],
    colorHex: '#c98f86',
    colorName: 'Rose Gold Shimmer',
    occasion: 'Corporate Luxury',
    specs: {
      shape: 'Slim Bookmark with Curved Edges',
      dimensions: '14.5cm x 3cm x 0.18cm',
      weight: '25g',
      finish: 'Satin Smooth Resilient Resin',
      heatResistance: 'Resistant',
      cureTime: '24-Hour UV Stabilized'
    },
    reviews: [
      {
        id: 'rev-07',
        author: 'Dua Mehmood',
        location: 'Karachi, PECHS',
        rating: 5,
        date: '11 Sep 2026',
        comment: 'Book lovers dream! It is so thin that my novel closes flat without warping the spine. The tassel is super silky.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-15',
    name: 'Seraphina Pressed Floral Botanical Bookmark',
    slug: 'seraphina-pressed-floral-botanical-bookmark',
    tagline: 'Genuine Pressed Pink Garden Daisies & Baby’s Breath with Blush Silk Tassel',
    price: 1450,
    category: 'botanicals',
    subcategory: 'Bookmarks',
    tags: ['Bookmark', 'Pressed Flowers', 'Blush Tassel', 'Reader Gift'],
    rating: 4.96,
    reviewsCount: 65,
    description: 'An elegant reading keepsake preserving whole dried pink daisy blooms, gypsophila sprigs, and floating gold leaf in a crystal clear resin strip, topped with an opulent blush pink silk tassel.',
    artisanStory: 'Pressed botanicals remain naturally preserved inside the resin, keeping their color vibrant indefinitely.',
    careInstructions: [
      'Wipe clean with microfiber cloth',
      'Waterproof and flexible'
    ],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/keychain/image copy 2.png',
    galleryImages: ['/keychain/image copy 2.png'],
    images: [
      {
        id: 'res-15-main',
        src: '/keychain/image copy 2.png',
        alt: 'Seraphina Pressed Floral clear resin bookmark with pink daisies, white hydrangeas, gold flakes, and blush silk tassel',
      },
    ],
    colorHex: '#c98f86',
    colorName: 'Rose Petal Blush',
    occasion: 'Birthdays',
    specs: {
      shape: 'Slim Bookmark with Rounded Corners',
      dimensions: '14.5cm x 3cm x 0.18cm',
      weight: '25g',
      finish: 'Ultra-Clear Flexible Resin',
      heatResistance: 'Resistant',
      cureTime: '24-Hour UV Stabilized'
    },
    reviews: [
      {
        id: 'rev-15-1',
        author: 'Komal Naveed',
        location: 'Lahore, Johar Town',
        rating: 5,
        date: '03 Sep 2026',
        comment: 'The flowers look like a vintage botanical illustration come to life. Beautiful packaging too!',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-17',
    name: 'Celestial Amethyst Butterfly Resin Bookmark',
    slug: 'celestial-amethyst-butterfly-resin-bookmark',
    tagline: 'Purple Hydrangeas, Gold Crescent Moon & Translucent Butterfly with Beaded Tassel',
    price: 1650,
    category: 'botanicals',
    subcategory: 'Bookmarks',
    isNewArrival: true,
    isCustomizable: true,
    tags: ['Bookmark', 'Butterfly', 'Crescent Moon', 'Amethyst Purple'],
    rating: 4.98,
    reviewsCount: 53,
    description: 'A magical fantasy bookmark cast with dried lavender hydrangeas, gold micro-foil, a metallic crescent moon emblem, and a translucent blue-violet butterfly, adorned with a beaded tassel.',
    artisanStory: 'Designed for journals, Quran, and luxury hardcovers, adding ethereal beauty to your quiet reading rituals.',
    careInstructions: ['Wipe with dry cloth'],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/keychain/image copy 3.png',
    galleryImages: ['/keychain/image copy 3.png'],
    images: [
      {
        id: 'res-17-main',
        src: '/keychain/image copy 3.png',
        alt: 'Celestial Amethyst Butterfly resin bookmark with purple hydrangeas, gold crescent moon, translucent butterfly, and beaded tassel',
      },
    ],
    colorHex: '#8e6b88',
    colorName: 'Lavender Amethyst',
    occasion: 'Birthdays',
    specs: {
      shape: 'Slim Bookmark with Beaded Cord Tassel',
      dimensions: '14.5cm x 3cm x 0.18cm',
      weight: '28g',
      finish: 'Crystal Clear UV Stabilized',
      heatResistance: 'Resistant',
      cureTime: '24-Hour UV Stabilized'
    },
    reviews: [
      {
        id: 'rev-17-1',
        author: 'Sara Bokhari',
        location: 'Islamabad, F-8',
        rating: 5,
        date: '18 Sep 2026',
        comment: 'The crescent moon and the little butterfly are exquisite! The bead on the tassel gives it a nice weight.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-18',
    name: 'Aura White Floral Heart Resin Keychain',
    slug: 'aura-white-floral-heart-resin-keychain',
    tagline: 'Puffy Heart Charm with Suspended White Petals, 24K Gold Leaf & Sturdy Gold Keyring',
    price: 1100,
    category: 'botanicals',
    subcategory: 'Keychains',
    isBestseller: true,
    isCustomizable: true,
    tags: ['Keychain', 'Heart Charm', 'White Florals', 'Gold Foil', 'Favors'],
    rating: 4.93,
    reviewsCount: 72,
    description: 'A tactile, rounded heart-shaped resin bag charm and keyring filled with pure white floral petals and floating gold leaf flakes. Fitted with premium non-tarnish gold hardware.',
    artisanStory: 'Popular as luxury wedding favors, bridesmaid tokens, and car key accessories.',
    careInstructions: ['Wipe with soft cloth', 'Scratch-resistant epoxy'],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/keychain/image copy 4.png',
    galleryImages: ['/keychain/image copy 4.png'],
    images: [
      {
        id: 'res-18-main',
        src: '/keychain/image copy 4.png',
        alt: 'Aura White Floral puffy heart resin keychains with suspended white petals, 24K gold leaf, and gold keyrings',
      },
    ],
    colorHex: '#dfbf83',
    colorName: 'White Pearl & Gold',
    occasion: 'Weddings & Nikkah',
    specs: {
      shape: '3D Puffy Heart Charm',
      dimensions: '4.5cm x 4.5cm x 1.2cm',
      weight: '32g with chain',
      finish: 'Curved High Gloss Polish',
      heatResistance: 'Everyday Durable',
      cureTime: '48-Hour Cure'
    },
    reviews: [
      {
        id: 'rev-18-1',
        author: 'Mariam Khalid',
        location: 'Karachi, Bahadurabad',
        rating: 5,
        date: '25 Aug 2026',
        comment: 'Ordered 20 of these as bridal shower favors for my guests. Everyone was obsessed!',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-19',
    name: 'Papillon Rose & Gold Foil Resin Keychain',
    slug: 'papillon-rose-gold-foil-resin-keychain',
    tagline: 'Circular Medallion with Gold Butterfly Inlay, Pink Marbling & Gold Keyring',
    price: 1150,
    category: 'botanicals',
    subcategory: 'Keychains',
    tags: ['Keychain', 'Butterfly', 'Rose Swirl', 'Gold Hardware'],
    rating: 4.88,
    reviewsCount: 49,
    description: 'A round medallion keychain featuring a split design of pearl ivory and dusty rose swirled resin, embedded with metallic gold foil butterfly silhouettes and 24K flakes.',
    artisanStory: 'Cast with reinforced resin around the gold eyelet to prevent any breakage under daily key weight.',
    careInstructions: ['Wipe clean with dry cloth'],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/keychain/image copy 5.png',
    galleryImages: ['/keychain/image copy 5.png'],
    images: [
      {
        id: 'res-19-main',
        src: '/keychain/image copy 5.png',
        alt: 'Papillon circular resin keychains marbled in rose and ivory with metallic gold butterfly inlay and gold foil',
      },
    ],
    colorHex: '#c98f86',
    colorName: 'Rose Petal & Gold',
    occasion: 'Birthdays',
    specs: {
      shape: 'Circular Medallion Charm',
      dimensions: '4cm diameter x 0.6cm thickness',
      weight: '28g with chain',
      finish: 'Mirror Polished Finish',
      heatResistance: 'Durable',
      cureTime: '36-Hour Cure'
    },
    reviews: [
      {
        id: 'rev-19-1',
        author: 'Alizeh Shah',
        location: 'Lahore, DHA Phase 3',
        rating: 5,
        date: '07 Sep 2026',
        comment: 'Super cute on my car keys! Doesn’t scratch or tarnish.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-20',
    name: 'Coastal Siren Ocean Starfish Resin Keychain',
    slug: 'coastal-siren-ocean-starfish-resin-keychain',
    tagline: 'Aqua Blue Ocean Wave Medallion with Natural Sand, Starfish & Cowrie Shell Charm',
    price: 1350,
    category: 'botanicals',
    subcategory: 'Keychains',
    tags: ['Keychain', 'Ocean Wave', 'Starfish', 'Beach Vibe', 'Shell Charm'],
    rating: 4.96,
    reviewsCount: 58,
    description: 'A portable slice of the seaside. This circular charm features translucent aqua waters with white seafoam cell lacing, authentic beach sand, miniature real starfish, accompanied by a genuine cowrie shell and crystal flower dangle.',
    artisanStory: 'Crafted with micro-cellular resin lacing to replicate authentic rolling ocean waves in miniature form.',
    careInstructions: ['Wipe with dry cloth'],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/keychain/image copy 7.png',
    galleryImages: ['/keychain/image copy 7.png'],
    images: [
      {
        id: 'res-20-main',
        src: '/keychain/image copy 7.png',
        alt: 'Coastal Siren circular ocean wave resin keychain with beach sand, white starfish, cowrie shell, and flower charm',
      },
    ],
    colorHex: '#38857e',
    colorName: 'Ocean Aqua & Sand',
    occasion: 'Housewarming',
    specs: {
      shape: 'Circular Ocean Medallion with Dangles',
      dimensions: '4.5cm diameter + 5cm hardware chain',
      weight: '35g total',
      finish: 'Crystal Clear Ocean Sheen',
      heatResistance: 'Everyday Durable',
      cureTime: '48-Hour Wave Pour'
    },
    reviews: [
      {
        id: 'rev-20-1',
        author: 'Taimur Malik',
        location: 'Islamabad, E-7',
        rating: 5,
        date: '12 Sep 2026',
        comment: 'The ocean waves on such a tiny circle look unbelievable. The little seashell charm is a great touch.',
        verifiedPurchase: true
      }
    ]
  },
  {
    id: 'res-21',
    name: 'Sunkissed Daisy Botanical Resin Keychain',
    slug: 'sunkissed-daisy-botanical-resin-keychain',
    tagline: 'Crystal Clear Round Medallion with Whole Preserved White Daisy & Gold Lobster Swivel Clasp',
    price: 1200,
    category: 'botanicals',
    subcategory: 'Keychains',
    isNewArrival: true,
    tags: ['Keychain', 'Daisy Flower', 'Lobster Clasp', 'Botanical Charm'],
    rating: 4.95,
    reviewsCount: 61,
    description: 'A pristine clear round medallion preserving a whole pressed white daisy blossom, golden accents, and delicate foliage. Equipped with a heavy-duty gold lobster clasp that clips easily to purses, backpacks, or key sets.',
    artisanStory: 'Each daisy is preserved at peak bloom so its yellow center and white petals retain their vibrant contrast forever.',
    careInstructions: ['Wipe clean with dry cloth'],
    stockStatus: 'In Stock',
    leadTime: 'Dispatches in 24 hours',
    primaryImage: '/keychain/image copy 8.png',
    galleryImages: ['/keychain/image copy 8.png'],
    images: [
      {
        id: 'res-21-main',
        src: '/keychain/image copy 8.png',
        alt: 'Sunkissed Daisy clear circular resin keychain preserving a whole white daisy with gold leaf and lobster clasp',
      },
    ],
    colorHex: '#dfbf83',
    colorName: 'Daisy White & Gold',
    occasion: 'Birthdays',
    specs: {
      shape: 'Circular Medallion with Swivel Clasp',
      dimensions: '4cm diameter x 0.6cm thickness',
      weight: '30g',
      finish: 'Ultra-Clear High Gloss',
      heatResistance: 'Durable Everyday',
      cureTime: '36-Hour Cure'
    },
    reviews: [
      {
        id: 'rev-21-1',
        author: 'Zoya Qasim',
        location: 'Karachi, DHA Phase 5',
        rating: 5,
        date: '19 Sep 2026',
        comment: 'The daisy is completely intact and so bright! The lobster clasp is very smooth and solid.',
        verifiedPurchase: true
      }
    ]
  }
];

export const PROMO_CODES: PromoCode[] = [
  {
    code: 'WELCOME10',
    discountPercent: 10,
    minSpend: 2000,
    description: '10% off your entire first handcrafted order'
  },
  {
    code: 'RESINELLE',
    discountPercent: 15,
    minSpend: 5000,
    description: '15% off atelier orders above Rs. 5,000'
  },
  {
    code: 'LUXE20',
    discountPercent: 20,
    minSpend: 8000,
    description: '20% off luxury orders above Rs. 8,000'
  }
];

export const SHIPPING_CITIES: ShippingOption[] = [
  { id: 'karachi', city: 'Karachi', fee: 150, estimatedDays: '1-2 business days' },
  { id: 'lahore', city: 'Lahore', fee: 250, estimatedDays: '2-3 business days' },
  { id: 'islamabad', city: 'Islamabad', fee: 250, estimatedDays: '2-3 business days' },
  { id: 'rawalpindi', city: 'Rawalpindi', fee: 250, estimatedDays: '2-3 business days' },
  { id: 'faisalabad', city: 'Faisalabad', fee: 300, estimatedDays: '3-4 business days' },
  { id: 'multan', city: 'Multan', fee: 300, estimatedDays: '3-4 business days' },
  { id: 'peshawar', city: 'Peshawar', fee: 350, estimatedDays: '3-5 business days' },
  { id: 'quetta', city: 'Quetta', fee: 350, estimatedDays: '4-5 business days' },
  { id: 'other-cities', city: 'Other Cities', fee: 350, estimatedDays: '3-5 business days' }
];

