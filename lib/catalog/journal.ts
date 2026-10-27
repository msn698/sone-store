export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "quote"; text: string; by: string }
  | { type: "figure"; src: string; alt: string; caption: string }
  | { type: "list"; items: string[] };

export interface Post {
  slug: string;
  title: string;
  dek: string;
  date: string;
  minutes: number;
  author: string;
  role: string;
  cover: string;
  coverAlt: string;
  tag: "Tuning" | "Materials" | "Buying advice";
  body: Block[];
}

export const POSTS: Post[] = [
  {
    slug: "flat-first",
    title: "Flat first, then three small changes",
    dek: "How we tune a headphone: measure it in the chamber, make it flat, then move it away from flat on purpose, by as little as we can.",
    date: "2026-10-08",
    minutes: 5,
    author: "Ines Vermeer",
    role: "Head of acoustics",
    cover: "/photos/chamber",
    coverAlt: "A measurement dummy head wearing headphones in the middle of an anechoic chamber lined with grey-blue foam wedges.",
    tag: "Tuning",
    body: [
      { type: "p", text: "Every Sone product starts in the same room: a 4 × 5 m anechoic chamber in the basement of our Rotterdam workshop. The walls absorb 99% of the sound that hits them, so the only thing the microphones hear is the product." },
      { type: "p", text: "For headphones, the microphones sit inside a measurement head, a silicone ear and a canal that behave like yours. We play a sweep from 20 Hz to 20 kHz and record what arrives at the eardrum position. That recording is the frequency response: the curve you see on every product page." },
      { type: "h2", text: "Why flat isn't the finish line" },
      { type: "p", text: "Flat, here, means flat against a target curve that already accounts for how your outer ear shapes sound. A headphone that measures flat against that target sounds neutral: nothing pushed forward, nothing hidden. It's where we start, because it's the only honest reference." },
      { type: "p", text: "Then we listen for weeks. Neutral is right for a studio, but most people listen on a train, at a desk, late at night at low volume. At low volume your ears lose bass sensitivity first, so a perfectly neutral headphone can sound thin." },
      { type: "h2", text: "The three changes on H/40" },
      { type: "list", items: ["+2.5 dB below 120 Hz, a low shelf, so bass survives low volumes.", "+1.5 dB around 3 kHz, where voices carry their consonants.", "−2 dB in a narrow band at 6.5 kHz, where sibilants on cheap recordings start to hurt."] },
      { type: "p", text: "That's it. Each change is under 3 dB. You can hear every one of them on the listening bench on our home page: it plays the same loop through the same filters we used, so you can compare H/40 against flat yourself." },
      { type: "quote", text: "If you can't hear a tuning decision with your eyes closed, it shouldn't be on the curve. If it hurts, it shouldn't be on the curve either.", by: "Ines Vermeer" },
      { type: "p", text: "Every unit we ship is measured again at the end of the line and has to land within ±1 dB of the reference from 50 Hz to 10 kHz. The units that don't are rebuilt, not shipped." },
    ],
  },
  {
    slug: "why-beryllium",
    title: "Why the H/40 dome is coated in beryllium",
    dek: "A driver dome has one job: move like a piston. Here's what happens when it doesn't, and why a few microns of metal fix it.",
    date: "2026-09-19",
    minutes: 4,
    author: "Joris de Wit",
    role: "Driver engineer",
    cover: "/photos/lab-hands",
    coverAlt: "Gloved hands using tweezers to seat a pale-gold driver dome into a machined aluminium ear cup.",
    tag: "Materials",
    body: [
      { type: "p", text: "A headphone driver is a thin dome glued to a coil of wire sitting in a magnetic field. Current flows, the coil moves, the dome pushes air. Ideally the whole dome moves as one rigid piece, like a piston." },
      { type: "p", text: "In practice, plastic domes flex. At high frequencies the centre and the edge stop moving together and start moving against each other. Engineers call it breakup. You hear it as a slight glassiness on cymbals and an edge on S and T sounds." },
      { type: "h2", text: "Stiff and light, both at once" },
      { type: "p", text: "Beryllium is one of the few materials that is very stiff and very light. A solid beryllium dome would be ideal, and very expensive. We use a PET dome with a vapour-deposited beryllium coating a few microns thick: most of the stiffness, a fraction of the cost." },
      { type: "p", text: "On H/40 the coating pushes the first breakup mode from around 9 kHz to above 17 kHz. That's above where most adults hear well, so the breakup is still there, just somewhere it doesn't bother you." },
      { type: "h2", text: "Why not a bigger driver?" },
      { type: "p", text: "Bigger domes are heavier and break up earlier. 40 mm is where we found the best balance for a closed-back cup: enough area for low bass at low distortion, small enough to stay pistonic far up the range." },
      { type: "quote", text: "The best dome is the one you never think about. You hear the cymbal, not the material.", by: "Joris de Wit" },
    ],
  },
  {
    slug: "open-or-closed",
    title: "Open-back or closed-back? Ask where you'll listen",
    dek: "H/40 and H/40 Open share a driver. Where you use them should decide which one you buy.",
    date: "2026-08-30",
    minutes: 3,
    author: "Ines Vermeer",
    role: "Head of acoustics",
    cover: "/photos/commute",
    coverAlt: "A person on a tram, seen from behind, wearing blue-black over-ear headphones and looking out of a rainy window.",
    tag: "Buying advice",
    body: [
      { type: "p", text: "The two H/40s use the same 40 mm beryllium-coated driver. The difference is what's behind it: a sealed aluminium cup, or a perforated grille that lets air, and sound, through." },
      { type: "h2", text: "Closed-back: for everywhere else" },
      { type: "list", items: ["Blocks outside noise, and cancelling blocks more.", "Keeps your music to yourself in offices, trains and planes.", "Battery, Bluetooth and a cable, so it works with any device."] },
      { type: "h2", text: "Open-back: for a quiet room" },
      { type: "list", items: ["Sound feels like it's in the room, not inside your head.", "Lighter, and cooler on your ears over long sessions.", "Leaks both ways: people nearby hear your music, you hear them."] },
      { type: "p", text: "If you listen mostly at a desk at home, in a room where nobody minds hearing a bit of your music, H/40 Open is the better headphone. Everywhere else, H/40." },
      { type: "p", text: "Still not sure? Compare the two curves side by side on the compare page, or play both on the listening bench. The bass difference below 100 Hz is the cup, not the driver." },
    ],
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);
