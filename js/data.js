/* ==========================================================================
   SITE CONTENT: edit this file to change listings, areas, testimonials
   and contact details. Every page reads from here.

   ⚠ The testimonials below are still PLACEHOLDERS. Listings 4–7 and the
   new project show "Price on request" until you add a price.
   Images live in /images. To add a listing, copy one block and change it.
   ========================================================================== */
window.SV_DATA = {
  company: {
    name: 'Summerville Properties',
    phone: '(+234) 916-884-9997',
    phoneHref: 'tel:+2349168849997',
    whatsapp: '2349168849997',            // digits only, used for every WhatsApp link + form
    email: 'summervilleproperties@outlook.com',
    address: 'Pleasant View Estate',
    mapUrl: 'https://www.google.com/maps?cid=15897292870554737099', // office location on Google Maps
    hours: 'Mon–Fri: 9AM – 5PM'
  },

  /* Areas used by the search filters (name must match listing.area) */
  areas: [
    { name: 'Victoria Island', city: 'Lagos' },
    { name: 'Lekki Phase 1', city: 'Lagos' },
    { name: 'Ikota', city: 'Lagos' },
    { name: 'Osapa London', city: 'Lagos' },
    { name: 'Ikate', city: 'Lagos' },
    { name: 'Ikoyi', city: 'Lagos' },
    { name: 'Eko Atlantic', city: 'Lagos' },
    { name: 'Ajah', city: 'Lagos' },
    { name: 'Maitama', city: 'Abuja' },
    { name: 'Asokoro', city: 'Abuja' },
    { name: 'Wuse 2', city: 'Abuja' },
    { name: 'Guzape', city: 'Abuja' }
  ],

  /* Your listings. mode: 'sale' or 'rent'. price: a number, or null for "Price on request".
     Optional: beds, baths, size (m²), parking. priceFrom: true shows "From ₦…". isProject: true marks a new project.
     cover = card photo, images = gallery (first photo is the main one). lat/lng position the map. */
  listings: [
    {
      id: "royal-garden-ajah-5-bedroom-home-pool-cinema", title: "5-Bedroom Luxury Home with Pool, Cinema and Penthouse", mode: "sale", price: 1100000000, type: "Detached house", area: "Ajah", city: "Lagos", location: "Royal Garden Estate, Ajah, Lekki, Lagos", lat: 6.4660, lng: 3.5745, beds: 5, landSize: 660, parking: "7 cars", isNew: true, featured: true,
      cover: "images/listings/royal-garden/card.webp",
      images: ["images/listings/royal-garden/01.webp", "images/listings/royal-garden/02.webp", "images/listings/royal-garden/03.webp", "images/listings/royal-garden/04.webp", "images/listings/royal-garden/05.webp", "images/listings/royal-garden/06.webp", "images/listings/royal-garden/07.webp", "images/listings/royal-garden/08.webp", "images/listings/royal-garden/09.webp", "images/listings/royal-garden/10.webp", "images/listings/royal-garden/11.webp", "images/listings/royal-garden/12.webp", "images/listings/royal-garden/13.webp", "images/listings/royal-garden/14.webp", "images/listings/royal-garden/15.webp", "images/listings/royal-garden/16.webp", "images/listings/royal-garden/17.webp", "images/listings/royal-garden/18.webp", "images/listings/royal-garden/19.webp", "images/listings/royal-garden/20.webp"],
      description: "A luxury 5-bedroom home on 660 sqm of land in Royal Garden Estate, Ajah, Lekki. All five bedrooms are en-suite, plus a BQ with its own kitchen. It has a private pool and fountain, a cinema and gym, a penthouse with a rooftop terrace, smart security with fingerprint door access and parking for 7 cars. Asking price ₦1.1 billion (about $758,621).",
      features: ["5 en-suite bedrooms", "BQ with its own kitchen", "Private swimming pool", "Fountain", "Cinema", "Gym", "Penthouse", "Rooftop terrace", "Smart security with fingerprint door access", "Parking for 7 cars", "660 sqm land"]
    },
    {
      id: "ikate-5-bedroom-semi-detached-triplex", title: "5-Bedroom Semi-Detached Triplex", mode: "sale", price: 1400000000, type: "Triplex", area: "Ikate", city: "Lagos", location: "Cowrie Creek, Ikate, Lekki, Lagos", lat: 6.4372, lng: 3.4905, beds: 5, isNew: true, featured: true,
      cover: "images/listings/ikate/card.webp",
      images: ["images/listings/ikate/01.webp", "images/listings/ikate/02.webp", "images/listings/ikate/03.webp", "images/listings/ikate/04.webp", "images/listings/ikate/05.webp", "images/listings/ikate/06.webp", "images/listings/ikate/07.webp", "images/listings/ikate/08.webp", "images/listings/ikate/09.webp", "images/listings/ikate/10.webp"],
      description: "A premium 5-bedroom semi-detached triplex in Cowrie Creek, Ikate, Lekki, designed for luxury, comfort and exclusivity. Stunning contemporary architecture, double-height ceilings and spacious rooms and living areas, with a private swimming pool, a private cinema and home automation.",
      features: ["Private swimming pool", "Double-height ceiling", "Spacious rooms and living areas", "Home automation", "Private cinema", "Fully fitted kitchen", "Bespoke lighting", "Premium bathroom fittings", "24-hour power supply (gas-powered generators)", "Stunning contemporary architecture"]
    },
    {
      id: "ajah-5-bedroom-detached-duplex-pool", title: "5-Bedroom Fully Detached Duplex with Pool", mode: "sale", price: 320000000, type: "Duplex", area: "Ajah", city: "Lagos", location: "Ajah, Lekki, Lagos", lat: 6.4698, lng: 3.5852, beds: 5, isNew: true, featured: true,
      cover: "images/listings/vi2/card.webp",
      images: ["images/listings/vi2/01.webp", "images/listings/vi2/02.webp", "images/listings/vi2/03.webp", "images/listings/vi2/04.webp", "images/listings/vi2/05.webp", "images/listings/vi2/06.webp", "images/listings/vi2/07.webp", "images/listings/vi2/08.webp", "images/listings/vi2/09.webp", "images/listings/vi2/10.webp", "images/listings/vi2/11.webp", "images/listings/vi2/12.webp", "images/listings/vi2/13.webp", "images/listings/vi2/14.webp", "images/listings/vi2/15.webp", "images/listings/vi2/16.webp", "images/listings/vi2/17.webp", "images/listings/vi2/18.webp", "images/listings/vi2/19.webp"],
      description: "A fully detached five-bedroom duplex in Ajah, Lekki, with a private swimming pool, a bright open-plan living area, a fitted kitchen with island and a home office. The main suite has a walk-in closet and a bathroom with a freestanding tub.",
      features: ["Private swimming pool", "Fitted kitchen with island", "Walk-in closet", "Freestanding bathtub", "Home office", "Glass-balustrade staircase"]
    },
    {
      id: "ikota-4-bedroom-semi-detached-duplex", title: "4-Bedroom Semi-Detached Duplex", mode: "sale", price: 280000000, type: "Duplex", area: "Ikota", city: "Lagos", location: "Ikota, Lekki, Lagos", lat: 6.4433, lng: 3.5547, beds: 4, featured: true,
      cover: "images/listings/vi1/card.webp",
      images: ["images/listings/vi1/01.webp", "images/listings/vi1/02.webp", "images/listings/vi1/03.webp", "images/listings/vi1/04.webp", "images/listings/vi1/05.webp", "images/listings/vi1/06.webp", "images/listings/vi1/07.webp", "images/listings/vi1/08.webp", "images/listings/vi1/09.webp", "images/listings/vi1/10.webp", "images/listings/vi1/11.webp", "images/listings/vi1/12.webp", "images/listings/vi1/13.webp", "images/listings/vi1/14.webp"],
      description: "A newly finished four-bedroom semi-detached duplex in Ikota, Lekki. Spacious living and dining rooms, a fitted kitchen, built-in wardrobes in every bedroom and modern shower rooms.",
      features: ["Fitted kitchen with island", "Built-in wardrobes", "En-suite shower rooms", "Feature wall in living room", "Gated compound", "Car park"]
    },
    {
      id: "ikota-4-bedroom-semi-detached-duplex-gazebo", title: "Contemporary 4-Bedroom Semi-Detached Duplex with Gazebo", mode: "sale", price: 260000000, type: "Duplex", area: "Ikota", city: "Lagos", location: "Ikota, Lekki, Lagos", lat: 6.4433, lng: 3.5547, beds: 4, isNew: true,
      cover: "images/listings/ikota-gazebo/card.webp",
      images: ["images/listings/ikota-gazebo/01.webp", "images/listings/ikota-gazebo/02.webp", "images/listings/ikota-gazebo/03.webp", "images/listings/ikota-gazebo/04.webp", "images/listings/ikota-gazebo/05.webp", "images/listings/ikota-gazebo/06.webp", "images/listings/ikota-gazebo/07.webp", "images/listings/ikota-gazebo/08.webp", "images/listings/ikota-gazebo/09.webp", "images/listings/ikota-gazebo/10.webp", "images/listings/ikota-gazebo/11.webp", "images/listings/ikota-gazebo/12.webp", "images/listings/ikota-gazebo/13.webp", "images/listings/ikota-gazebo/14.webp", "images/listings/ikota-gazebo/15.webp", "images/listings/ikota-gazebo/16.webp", "images/listings/ikota-gazebo/17.webp", "images/listings/ikota-gazebo/18.webp"],
      description: "A brand-new contemporary four-bedroom semi-detached duplex in Ikota, Lekki. All four bedrooms are en-suite, with a walk-in closet, a fully fitted kitchen, a family lounge and dining area, a private balcony and a private gazebo in the garden courtyard. Finished with chandeliers, POP ceilings and a built-in Bluetooth sound system, in a secure estate with interlocked streets and 24/7 security. Asking price ₦260 million.",
      features: ["4 en-suite bedrooms", "Walk-in closet", "Fully fitted kitchen with island", "Family lounge and dining area", "Private gazebo", "Wine cellar", "Bluetooth sound system", "Washing machine", "Chandeliers and designer lighting", "POP ceilings", "Private balcony", "CCTV", "24/7 estate security", "Interlocked streets"]
    },
    {
      id: "lekki-phase-1-luxury-apartments", title: "Luxury Apartments: 1, 2 and 3 Bedrooms", mode: "sale", price: 170000000, priceFrom: true, type: "Apartment", area: "Lekki Phase 1", city: "Lagos", lat: 6.4478, lng: 3.4723, beds: 3, bedsLabel: "1–3", isNew: true, featured: true,
      cover: "images/listings/vi3/card.webp",
      images: ["images/listings/vi3/01.webp", "images/listings/vi3/02.webp", "images/listings/vi3/03.webp", "images/listings/vi3/04.webp", "images/listings/vi3/05.webp", "images/listings/vi3/06.webp", "images/listings/vi3/07.webp", "images/listings/vi3/08.webp", "images/listings/vi3/09.webp", "images/listings/vi3/10.webp", "images/listings/vi3/11.webp", "images/listings/vi3/12.webp", "images/listings/vi3/13.webp", "images/listings/vi3/14.webp", "images/listings/vi3/15.webp"],
      description: "Modern apartments in a new residential building in Lekki Phase 1, with a gym, swimming pool, landscaped lounge, elevator and covered parking. 1-bedroom from ₦170M, 2-bedroom ₦250M and 3-bedroom ₦300M.",
      features: ["Swimming pool", "Residents’ gym", "Outdoor lounge", "Elevator", "Covered parking", "Fitted kitchens"]
    },
    {
      id: "vi-luxury-detached-mansion", title: "Contemporary 5-Bedroom Duplex with BQ, Pool and Gym", mode: "sale", price: null, type: "Duplex", area: "Osapa London", city: "Lagos", location: "Osapa London, Lekki, Lagos", lat: 6.4390, lng: 3.5155, beds: 5, featured: true,
      cover: "images/listings/vi4/card.webp",
      images: ["images/listings/vi4/01.webp", "images/listings/vi4/02.webp", "images/listings/vi4/03.webp", "images/listings/vi4/04.webp", "images/listings/vi4/05.webp", "images/listings/vi4/06.webp", "images/listings/vi4/07.webp", "images/listings/vi4/08.webp", "images/listings/vi4/09.webp", "images/listings/vi4/10.webp", "images/listings/vi4/11.webp", "images/listings/vi4/12.webp", "images/listings/vi4/13.webp"],
      description: "Experience luxury, comfort, style and modern convenience in this tastefully finished contemporary 5-bedroom duplex with BQ in Osapa London, Lekki. Designed for people who appreciate quality living and smart investment opportunities, it sits in a serene and secure estate with 24/7 security and 24-hour power supply.",
      features: ["Spacious all en-suite bedrooms", "BQ (boys’ quarters)", "Swimming pool", "Poolside lounge", "Fully equipped gym", "Elevator", "Cinema", "Salon", "Game board", "Spacious family lounge", "Office space", "3 kitchens (wet kitchen, dry kitchen and kitchenette)", "Fully fitted kitchen cabinets", "Maisonette walk-in closet", "Bathtub", "Stylish bathrooms", "Water heaters", "Modern POP ceiling design", "Private balconies", "Open terrace", "Rooftop lounge", "Water fountain", "Smart lock", "Ample parking space", "24/7 security", "24-hour power supply", "Serene and secure estate"]
    },
    {
      id: "vi-contemporary-duplex", title: "Contemporary Duplex", mode: "sale", price: null, type: "Duplex", area: "Victoria Island", city: "Lagos", lat: 6.4281, lng: 3.4219,
      cover: "images/listings/vi5/card.webp?v=3",
      images: ["images/listings/vi5/01.webp?v=3", "images/listings/vi5/02.webp?v=3", "images/listings/vi5/03.webp?v=3", "images/listings/vi5/04.webp?v=3", "images/listings/vi5/05.webp?v=3", "images/listings/vi5/06.webp?v=3", "images/listings/vi5/07.webp?v=3", "images/listings/vi5/08.webp?v=3", "images/listings/vi5/09.webp?v=3", "images/listings/vi5/10.webp?v=3", "images/listings/vi5/11.webp?v=3", "images/listings/vi5/12.webp?v=3", "images/listings/vi5/13.webp?v=3", "images/listings/vi5/14.webp?v=3", "images/listings/vi5/15.webp?v=3"],
      description: "A spacious contemporary duplex in Victoria Island with marble-effect floors, large living spaces, a fitted kitchen with island and a glass-balustrade staircase.",
      features: ["Marble-effect floors", "Fitted kitchen with island", "Walk-in closet", "Glass-balustrade staircase", "Modern bathrooms", "Large living areas"]
    },
    {
      id: "vi-terrace-duplex", title: "Terrace Duplex", mode: "sale", price: null, type: "Terrace", area: "Victoria Island", city: "Lagos", lat: 6.4281, lng: 3.4219,
      cover: "images/listings/vi6/card.webp",
      images: ["images/listings/vi6/01.webp", "images/listings/vi6/02.webp", "images/listings/vi6/03.webp", "images/listings/vi6/04.webp", "images/listings/vi6/05.webp", "images/listings/vi6/06.webp", "images/listings/vi6/07.webp", "images/listings/vi6/08.webp", "images/listings/vi6/09.webp", "images/listings/vi6/10.webp", "images/listings/vi6/11.webp", "images/listings/vi6/12.webp"],
      description: "A smart terrace duplex in Victoria Island with a feature-lit living room, a fitted kitchen with marble-effect island, a balcony and a roof terrace.",
      features: ["Fitted kitchen with island", "Feature ceiling lighting", "Balcony", "Roof terrace", "Built-in shelving", "Private parking"]
    },
    {
      id: "vi-luxury-terrace-duplex", title: "Luxury Terrace Duplex", mode: "sale", price: null, type: "Terrace", area: "Victoria Island", city: "Lagos", lat: 6.4281, lng: 3.4219, featured: true,
      cover: "images/listings/vi7/card.webp",
      images: ["images/listings/vi7/01.webp", "images/listings/vi7/02.webp", "images/listings/vi7/03.webp", "images/listings/vi7/04.webp", "images/listings/vi7/05.webp", "images/listings/vi7/06.webp", "images/listings/vi7/07.webp", "images/listings/vi7/08.webp", "images/listings/vi7/09.webp", "images/listings/vi7/10.webp", "images/listings/vi7/11.webp", "images/listings/vi7/12.webp", "images/listings/vi7/13.webp", "images/listings/vi7/14.webp", "images/listings/vi7/15.webp"],
      description: "A luxury terrace duplex in Victoria Island with a lit façade, double-height entrance, designer kitchen, walk-in closet, spa-style bathroom and a planted courtyard lounge.",
      features: ["Designer kitchen with island", "Walk-in closet", "Freestanding bathtub", "Courtyard lounge", "Feature lighting", "Gated entrance"]
    },
    {
      id: "new-project-contemporary-home", title: "New Project: Contemporary 3-Storey Home", mode: "sale", price: null, type: "Detached house", area: "Lagos", city: "Lagos", location: "Lagos (location shared on request)", lat: 6.4281, lng: 3.4219, isProject: true, featured: true,
      cover: "images/listings/r/card.webp",
      images: ["images/listings/r/01.webp", "images/listings/r/02.webp", "images/listings/r/03.webp", "images/listings/r/04.webp"],
      description: "An upcoming contemporary three-storey home with planted terraces, a double-height living room, a mezzanine lounge and a glass-fronted garage. These images are architectural renderings. Register your interest for plans and pricing.",
      features: ["Double-height living room", "Mezzanine lounge", "Planted terraces", "Glass-fronted garage", "Floor-to-ceiling windows", "Contemporary finishes"]
    }
  ],

  /* PLACEHOLDER reviews: replace with real client quotes (with their permission) */
  testimonials: [
    { quote: 'Summerville found us a home in Lekki within three weeks and handled every document. No registration fee, no surprises.', name: 'Adaeze O.', role: 'Bought in Lekki Phase 1' },
    { quote: 'They valued our house for free, arranged the photos and brought serious buyers only. We sold above our asking price.', name: 'Tunde & Kemi A.', role: 'Sold in Ikoyi' },
    { quote: 'As a first-time buyer I had a lot of questions. The team walked me through inspections, the lawyer and the mortgage.', name: 'Ibrahim M.', role: 'Bought in Guzape, Abuja' },
    { quote: 'Moving from abroad, I needed someone I could trust on the ground. Video walk-throughs and honest advice made it easy.', name: 'Chioma E.', role: 'Rented in Victoria Island' }
  ]
};
