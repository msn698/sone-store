import type { Category, ColourwayId, Feature, Product } from "./types";

export const COLOURWAYS: Record<ColourwayId, { name: string; hex: string; note: string }> = {
  sage: { name: "Sage", hex: "#97a68e", note: "Anodised green-grey" },
  clay: { name: "Clay", hex: "#c39a7f", note: "Anodised warm terracotta" },
  ink: { name: "Ink", hex: "#2b2f36", note: "Anodised blue-black" },
  ice: { name: "Ice", hex: "#d6e0e6", note: "Bead-blasted pale silver" },
};

export const CATEGORIES: { id: Category; label: string; blurb: string }[] = [
  { id: "headphones", label: "Headphones", blurb: "Over-ear and on-ear, closed and open." },
  { id: "earbuds", label: "Earbuds", blurb: "A 12 mm driver in your ear." },
  { id: "speakers", label: "Speakers", blurb: "One for the bag, a pair for the room." },
  { id: "accessories", label: "Accessories", blurb: "Pads, cables, cases and a stand." },
  { id: "gift-cards", label: "Gift cards", blurb: "From $50, delivered by email." },
];

export const FEATURE_LABELS: Record<Feature, string> = {
  wireless: "Wireless",
  wired: "Wired",
  "noise-cancelling": "Noise cancelling",
  "open-back": "Open-back",
  "closed-back": "Closed-back",
  "water-resistant": "Water resistant",
  portable: "Fits in a bag",
};

export const PRODUCTS: Product[] = [
  {
    slug: "h40",
    model: "H/40",
    name: "H/40 Closed-back",
    category: "headphones",
    price: 44900,
    kind: "h40",
    viewer3d: true,
    badge: "Clay is new",
    tagline: "Wireless closed-back headphones with a 40 mm beryllium-coated driver.",
    cardNote: "Wireless · noise cancelling · 60 h",
    description: [
      "We tuned H/40 flat against our reference curve, then added 2.5 dB below 120 Hz so long sessions don't feel thin.",
      "The cups are machined from one block of 6063 aluminium and anodised, so the colour is in the metal, not painted on it. Scratch it and it stays the same colour underneath.",
    ],
    highlights: [
      {
        title: "Beryllium-coated dome",
        figure: "40 mm",
        body: "Stiff and light, so the dome moves as one piece well past 10 kHz. Cymbals and sibilants stay clean instead of smearing.",
      },
      {
        title: "Battery in the headband",
        figure: "60 h",
        body: "Ten minutes on USB-C gives five hours. With the cell in the band, not the cups, the weight sits on top of your head.",
      },
      {
        title: "Cancelling that measures the seal",
        figure: "6 mics",
        body: "Six microphones check how well the pads seal around your ears and adjust the cancelling 50 times a second. Glasses no longer ruin it.",
      },
      {
        title: "Pads that come off in one pull",
        figure: "$59",
        body: "Lambskin over memory foam, held on by magnets. When they wear out you replace the pads, not the headphones.",
      },
    ],
    colourways: [
      { id: "sage", stock: 24 },
      { id: "clay", stock: 12 },
      { id: "ink", stock: 40 },
      { id: "ice", stock: 0 },
    ],
    specs: [
      { label: "Driver", value: "40 mm dynamic, beryllium-coated PET" },
      { label: "Frequency response", value: "5 Hz – 40 kHz" },
      { label: "Impedance", value: "32 Ω" },
      { label: "Sensitivity", value: "103 dB SPL/mW" },
      { label: "Distortion", value: "< 0.1% at 1 kHz, 94 dB SPL" },
      { label: "Battery", value: "60 h, or 42 h with cancelling on" },
      { label: "Charging", value: "USB-C, 10 min for 5 h" },
      { label: "Bluetooth", value: "5.4 · LDAC, aptX Adaptive, AAC, SBC" },
      { label: "Wired", value: "3.5 mm analogue, USB-C digital" },
      { label: "Weight", value: "312 g" },
    ],
    inTheBox: ["H/40 headphones", "Hard case", "1.2 m braided 3.5 mm cable", "USB-C to USB-C cable", "Flight adaptor"],
    features: ["wireless", "noise-cancelling", "closed-back"],
    tuning: [
      { type: "highpass", frequency: 8 },
      { type: "lowshelf", frequency: 120, gain: 2.5 },
      { type: "peaking", frequency: 3000, gain: 1.5, Q: 1.2 },
      { type: "peaking", frequency: 6500, gain: -2, Q: 3 },
      { type: "highshelf", frequency: 11000, gain: -1 },
    ],
    tuningNote: "Flat, plus 2.5 dB below 120 Hz and a small dip at 6.5 kHz to take the edge off sibilants.",
    related: ["h40-pads", "desk-stand", "h40-open", "braided-cable"],
    weightGrams: 312,
  },
  {
    slug: "h40-open",
    model: "H/40 Open",
    name: "H/40 Open-back",
    category: "headphones",
    price: 52900,
    kind: "h40-open",
    viewer3d: true,
    tagline: "Wired open-back headphones for the desk, not the train.",
    cardNote: "Wired · open-back · 295 g",
    description: [
      "Same driver as H/40. No battery, no cancelling, and nothing between the dome and the room except a perforated aluminium grille.",
      "The sound sits outside your head instead of between your ears. The trade-off: it leaks both ways, so people near you will hear what you're playing.",
    ],
    highlights: [
      {
        title: "A grille you can see through",
        figure: "2,412 holes",
        body: "Each hole is 1.1 mm. Air moves freely behind the driver, so there is no cup resonance to colour the midrange.",
      },
      {
        title: "Balanced, in the box",
        figure: "4.4 mm",
        body: "Dual 3.5 mm sockets at the cups. You get a 3 m cable with a 6.35 mm plug and a 1.2 m balanced 4.4 mm cable.",
      },
      {
        title: "Velour pads",
        figure: "18 mm",
        body: "Deeper and more breathable than lambskin. Your ears sit further from the driver, which widens the stage.",
      },
    ],
    colourways: [
      { id: "ink", stock: 18 },
      { id: "ice", stock: 9 },
    ],
    specs: [
      { label: "Driver", value: "40 mm dynamic, beryllium-coated PET" },
      { label: "Frequency response", value: "4 Hz – 42 kHz" },
      { label: "Impedance", value: "38 Ω" },
      { label: "Sensitivity", value: "98 dB SPL/mW" },
      { label: "Connectors", value: "Dual 3.5 mm at the cups" },
      { label: "Cables", value: "3 m to 6.35 mm, 1.2 m to 4.4 mm balanced" },
      { label: "Weight", value: "295 g" },
    ],
    inTheBox: ["H/40 Open headphones", "3 m cable, 6.35 mm", "1.2 m balanced cable, 4.4 mm", "Cotton pouch"],
    features: ["wired", "open-back"],
    tuning: [
      { type: "highpass", frequency: 10 },
      { type: "lowshelf", frequency: 100, gain: -1 },
      { type: "peaking", frequency: 2500, gain: 1, Q: 0.9 },
      { type: "highshelf", frequency: 9000, gain: 1.2 },
    ],
    tuningNote: "Close to our reference curve, a touch lighter in the bass and more air above 9 kHz.",
    related: ["h40", "braided-cable", "desk-stand", "s120-monitor"],
    weightGrams: 295,
  },
  {
    slug: "h28",
    model: "H/28",
    name: "H/28 On-ear",
    category: "headphones",
    price: 24900,
    kind: "h28",
    tagline: "Foldable on-ear headphones that fit in a coat pocket.",
    cardNote: "Wireless · folds flat · 45 h",
    description: [
      "H/28 folds flat and twists into a 14 cm package. The hinges are stainless steel, rated for 20,000 folds.",
      "It has more bass than our over-ears on purpose. On-ears seal less, and street noise eats the low end first.",
    ],
    highlights: [
      { title: "Folds to 14 cm", figure: "20,000 folds", body: "Steel hinges, tested to twenty thousand folds. That is ten folds a day for five years." },
      { title: "Two devices at once", figure: "Multipoint", body: "Stay connected to your laptop and phone. A call on the phone pauses the laptop." },
      { title: "Light enough to forget", figure: "178 g", body: "Lighter than most earbud cases plus a phone charger. The pads are protein leather." },
    ],
    colourways: [
      { id: "sage", stock: 30 },
      { id: "clay", stock: 30 },
      { id: "ink", stock: 30 },
    ],
    specs: [
      { label: "Driver", value: "28 mm dynamic" },
      { label: "Frequency response", value: "15 Hz – 25 kHz" },
      { label: "Battery", value: "45 h" },
      { label: "Charging", value: "USB-C, 10 min for 3 h" },
      { label: "Bluetooth", value: "5.4 · AAC, SBC · multipoint" },
      { label: "Weight", value: "178 g" },
    ],
    inTheBox: ["H/28 headphones", "Knit pouch", "USB-C cable"],
    features: ["wireless", "portable", "closed-back"],
    tuning: [
      { type: "highpass", frequency: 14 },
      { type: "lowshelf", frequency: 150, gain: 4 },
      { type: "peaking", frequency: 4000, gain: -1, Q: 1 },
      { type: "lowpass", frequency: 20000 },
    ],
    tuningNote: "4 dB more bass below 150 Hz than flat, to survive street noise.",
    related: ["hard-case", "e12", "h40"],
    weightGrams: 178,
  },
  {
    slug: "e12",
    model: "E/12",
    name: "E/12 Earbuds",
    category: "earbuds",
    price: 22900,
    kind: "e12",
    tagline: "True wireless earbuds with a 12 mm driver and a case that charges on any Qi pad.",
    cardNote: "Noise cancelling · IPX5 · 8 h + 24 h",
    description: [
      "Most earbuds use a 6 to 10 mm driver. E/12 fits a 12 mm one by moving the battery into the stem.",
      "More cone area means the driver reaches low notes without being pushed as hard, so bass stays clean at volume.",
    ],
    highlights: [
      { title: "Bigger driver, same size bud", figure: "12 mm", body: "The battery lives in the stem, which frees the space in the shell for the driver." },
      { title: "Rain and sweat", figure: "IPX5", body: "Rinse them under a tap. The case is not water resistant, so dry the buds before docking." },
      { title: "Four tip sizes", figure: "XS–L", body: "Run the fit test in the app: it plays a tone and listens for leakage through the tip." },
    ],
    colourways: [
      { id: "ink", stock: 50 },
      { id: "ice", stock: 35 },
    ],
    specs: [
      { label: "Driver", value: "12 mm dynamic, bio-cellulose" },
      { label: "Battery", value: "8 h buds, 24 h more in the case" },
      { label: "Charging", value: "USB-C or Qi wireless" },
      { label: "Water resistance", value: "IPX5 (buds)" },
      { label: "Bluetooth", value: "5.4 · AAC, SBC, LC3" },
      { label: "Weight", value: "5.4 g per bud, 46 g case" },
    ],
    inTheBox: ["E/12 earbuds", "Charging case", "Silicone tips XS, S, M, L", "USB-C cable"],
    features: ["wireless", "noise-cancelling", "water-resistant", "portable"],
    tuning: [
      { type: "highpass", frequency: 18 },
      { type: "lowshelf", frequency: 100, gain: 3 },
      { type: "peaking", frequency: 2800, gain: 2.5, Q: 1 },
      { type: "highshelf", frequency: 10000, gain: -1.5 },
    ],
    tuningNote: "Follows the in-ear target: +3 dB bass, a lift around 2.8 kHz where the ear canal would normally add it.",
    related: ["h28", "s80-field"],
    weightGrams: 5,
  },
  {
    slug: "s80-field",
    model: "S/80",
    name: "S/80 Field speaker",
    category: "speakers",
    price: 29900,
    kind: "s80",
    viewer3d: true,
    tagline: "Portable speaker with an 80 mm driver, two passive radiators and IP67 sealing.",
    cardNote: "360° sound · IP67 · floats",
    description: [
      "S/80 throws sound in a full circle, so it works in the middle of a table or a picnic blanket.",
      "It floats, it survives a 1.2 m drop onto concrete, and the strap unscrews when it frays.",
    ],
    highlights: [
      { title: "A full circle of sound", figure: "360°", body: "The driver fires up into a cone that spreads sound evenly around the speaker." },
      { title: "Sealed and buoyant", figure: "IP67", body: "Thirty minutes at a metre deep. It floats driver-up, so it keeps playing in the pool." },
      { title: "Two make a pair", figure: "L + R", body: "Hold both power buttons for three seconds and they split into left and right channels." },
    ],
    colourways: [
      { id: "sage", stock: 20 },
      { id: "clay", stock: 14 },
      { id: "ink", stock: 26 },
    ],
    specs: [
      { label: "Drivers", value: "80 mm full-range, 2 × 70 mm passive radiators" },
      { label: "Frequency response", value: "55 Hz – 20 kHz" },
      { label: "Maximum level", value: "96 dB SPL at 1 m" },
      { label: "Battery", value: "20 h" },
      { label: "Sealing", value: "IP67, floats" },
      { label: "Size", value: "92 × 210 mm" },
      { label: "Weight", value: "940 g" },
    ],
    inTheBox: ["S/80 speaker", "Replaceable strap", "USB-C cable"],
    features: ["wireless", "water-resistant", "portable"],
    tuning: [
      { type: "highpass", frequency: 55, Q: 1 },
      { type: "lowshelf", frequency: 140, gain: 5 },
      { type: "peaking", frequency: 800, gain: -1.5, Q: 1.2 },
      { type: "lowpass", frequency: 18000 },
    ],
    tuningNote: "Nothing much below 55 Hz (it's 92 mm wide), so we lift 55–140 Hz by 5 dB to keep the kick drum.",
    related: ["s120-monitor", "e12"],
    weightGrams: 940,
  },
  {
    slug: "s120-monitor",
    model: "S/120",
    name: "S/120 Monitor",
    category: "speakers",
    price: 89900,
    kind: "s120",
    viewer3d: true,
    tagline: "Powered bookshelf speakers with a 120 mm woofer and a 25 mm silk-dome tweeter.",
    cardNote: "Bi-amped · phono stage · HDMI ARC",
    description: [
      "Each S/120 has two 60 W amplifiers, one per driver. The crossover happens before the amps, which keeps the woofer and tweeter from fighting over the same power.",
      "Plug in a TV over HDMI ARC, a laptop over USB-C, or a turntable straight into the phono stage.",
    ],
    variants: {
      name: "Quantity",
      options: [
        { id: "pair", label: "Pair", price: 89900, note: "Left and right" },
        { id: "single", label: "Single", price: 47900, note: "Add a second later" },
      ],
    },
    highlights: [
      { title: "One amplifier per driver", figure: "2 × 60 W", body: "Active crossover, then amplification. Less distortion than one amp feeding a passive crossover." },
      { title: "Room correction", figure: "8 bands", body: "Hold your phone at the listening spot. The app plays a sweep and fixes the worst room mode." },
      { title: "Turntable ready", figure: "MM phono", body: "A moving-magnet phono stage is built in. No separate preamp needed." },
    ],
    colourways: [
      { id: "ink", stock: 16 },
      { id: "clay", stock: 3 },
    ],
    specs: [
      { label: "Woofer", value: "120 mm anodised aluminium cone" },
      { label: "Tweeter", value: "25 mm silk dome in a waveguide" },
      { label: "Frequency response", value: "42 Hz – 24 kHz (±3 dB)" },
      { label: "Amplification", value: "2 × 60 W per speaker, class D" },
      { label: "Inputs", value: "HDMI ARC, USB-C, optical, RCA phono/line, Bluetooth 5.4" },
      { label: "Size", value: "165 × 260 × 210 mm" },
      { label: "Weight", value: "5.8 kg each" },
    ],
    inTheBox: ["S/120 speakers", "Speaker link cable, 3 m", "Two power cables", "HDMI cable", "Foam port plugs"],
    features: ["wireless", "wired"],
    tuning: [
      { type: "highpass", frequency: 42, Q: 0 },
      { type: "peaking", frequency: 1800, gain: -0.5, Q: 1 },
      { type: "highshelf", frequency: 12000, gain: 0.5 },
    ],
    tuningNote: "Monitor-flat within ±1 dB from 60 Hz to 18 kHz. What you mix is what you get.",
    related: ["s80-field", "h40-open"],
    weightGrams: 5800,
  },
  {
    slug: "h40-pads",
    model: "Pads",
    name: "Ear pads for H/40",
    category: "accessories",
    price: 5900,
    kind: "pads",
    tagline: "Lambskin over memory foam. Magnetic, so they swap in five seconds.",
    cardNote: "Fits H/40 · magnetic",
    description: [
      "The same pads H/40 ships with. Pull the old ones off, line up the notch, and the magnets do the rest.",
      "Sold as a pair, in the four H/40 colourways.",
    ],
    highlights: [],
    colourways: [
      { id: "sage", stock: 40 },
      { id: "clay", stock: 40 },
      { id: "ink", stock: 60 },
      { id: "ice", stock: 22 },
    ],
    specs: [
      { label: "Fits", value: "H/40 Closed-back" },
      { label: "Material", value: "Lambskin, memory foam" },
      { label: "Depth", value: "22 mm" },
    ],
    inTheBox: ["Two ear pads"],
    features: [],
    tuning: [],
    related: ["h40", "hard-case"],
  },
  {
    slug: "braided-cable",
    model: "Cable",
    name: "Braided headphone cable",
    category: "accessories",
    price: 3900,
    kind: "cable",
    tagline: "Oxygen-free copper in a cotton braid that doesn't hold kinks.",
    cardNote: "3.5 mm · 1.2 m or 3 m",
    description: ["3.5 mm to 3.5 mm, with a screw-on 6.35 mm adaptor. Fits H/40, H/40 Open and most headphones with a 3.5 mm socket."],
    highlights: [],
    variants: {
      name: "Length",
      options: [
        { id: "1-2m", label: "1.2 m", price: 3900 },
        { id: "3m", label: "3 m", price: 4900 },
      ],
    },
    colourways: [{ id: "ink", stock: 80 }],
    specs: [
      { label: "Conductor", value: "Oxygen-free copper" },
      { label: "Plugs", value: "3.5 mm, gold-plated, 6.35 mm adaptor" },
    ],
    inTheBox: ["Cable", "6.35 mm adaptor"],
    features: ["wired"],
    tuning: [],
    related: ["h40-open", "h40"],
  },
  {
    slug: "hard-case",
    model: "Case",
    name: "Hard case",
    category: "accessories",
    price: 6900,
    kind: "case",
    tagline: "Moulded shell that fits H/40, H/40 Open and H/28 folded.",
    cardNote: "Fits every Sone headphone",
    description: ["A recycled polycarbonate shell under felt. Inside, a pocket holds cables and the flight adaptor."],
    highlights: [],
    colourways: [
      { id: "ink", stock: 50 },
      { id: "sage", stock: 25 },
    ],
    specs: [
      { label: "Fits", value: "H/40, H/40 Open, H/28" },
      { label: "Size", value: "205 × 175 × 75 mm" },
    ],
    inTheBox: ["Hard case"],
    features: [],
    tuning: [],
    related: ["h40", "h28"],
  },
  {
    slug: "desk-stand",
    model: "Stand",
    name: "Aluminium headphone stand",
    category: "accessories",
    price: 8900,
    kind: "stand",
    tagline: "A weighted base and a curved hanger that won't dent the headband cushion.",
    cardNote: "Weighted base · 1.1 kg",
    description: ["Machined from the same aluminium as H/40, with a cork pad underneath so it doesn't slide on the desk."],
    highlights: [],
    colourways: [
      { id: "ink", stock: 30 },
      { id: "ice", stock: 30 },
    ],
    specs: [
      { label: "Height", value: "268 mm" },
      { label: "Weight", value: "1.1 kg" },
    ],
    inTheBox: ["Stand"],
    features: [],
    tuning: [],
    related: ["h40", "h40-open"],
  },
  {
    slug: "gift-card",
    model: "Gift",
    name: "Sone gift card",
    category: "gift-cards",
    price: 10000,
    kind: "gift",
    tagline: "Delivered by email on the date you pick. Never expires.",
    cardNote: "$50 – $1,000 · by email",
    description: ["Choose an amount and a design, add a message, and pick the day it arrives. The code works on everything in the store."],
    highlights: [],
    colourways: [{ id: "ink", stock: 9999 }],
    specs: [],
    inTheBox: [],
    features: [],
    tuning: [],
    related: [],
  },
];

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export function requireProduct(slug: string): Product {
  const p = productBySlug(slug);
  if (!p) throw new Error(`Unknown product: ${slug}`);
  return p;
}

export const productsIn = (category: Category) => PRODUCTS.filter((p) => p.category === category);

/** Products with a sound to audition on the listening bench. */
export const AUDITION_PRODUCTS = PRODUCTS.filter((p) => p.tuning.length > 0);

export function priceFor(p: Product, variantId?: string): number {
  if (!p.variants) return p.price;
  return (p.variants.options.find((o) => o.id === variantId) ?? p.variants.options[0]).price;
}

export function stockFor(p: Product, colourway: ColourwayId): number {
  return p.colourways.find((c) => c.id === colourway)?.stock ?? 0;
}

export const LOW_STOCK = 5;

/** Product stills rendered from the 3D models: a = three-quarter, b = side. */
export function imageFor(p: Product, colourway: ColourwayId, angle: "a" | "b" = "a"): string {
  return `/products/${p.slug}/${colourway}-${angle}.webp`;
}
