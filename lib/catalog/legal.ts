// Template legal pages. They read as real policies so the store looks finished,
// but they are placeholders: have a lawyer replace them before you sell anything.

export interface LegalDoc {
  slug: string;
  title: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}

export const LEGAL: LegalDoc[] = [
  {
    slug: "terms",
    title: "Terms of sale",
    updated: "2026-09-01",
    intro: "These terms apply when you buy from Sone Audio B.V. (“Sone”, “we”). By placing an order you agree to them.",
    sections: [
      { heading: "Your order", body: ["We confirm your order by email. The contract is formed when we send the shipping confirmation.", "If a price on the site is clearly wrong, we'll contact you before shipping and you can cancel for a full refund."] },
      { heading: "Prices and payment", body: ["Prices include import duties for the countries we ship to. Sales tax or VAT is shown separately at checkout.", "We charge your card when we take your order. Pay in 4 instalments are collected every two weeks."] },
      { heading: "Delivery", body: ["Delivery dates at checkout are estimates. If an order hasn't arrived 5 business days after the latest date, contact us and we'll trace it or send a replacement."] },
      { heading: "Returns and cancellations", body: ["You can cancel before we pack your order, and return anything within 30 days of delivery. See the returns policy for details."] },
      { heading: "Governing law", body: ["These terms are governed by Dutch law. This does not affect your statutory rights as a consumer where you live."] },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy notice",
    updated: "2026-09-01",
    intro: "This notice explains what personal data Sone collects, why, and what you can ask us to do with it.",
    sections: [
      { heading: "What we collect", body: ["Order details: your name, email, delivery address, phone number and what you bought.", "Payment: handled by our payment provider. We never see or store your full card number.", "Messages: what you send us through the contact form or chat."] },
      { heading: "Why", body: ["To deliver your order, provide support and meet our legal obligations. Marketing emails only if you opt in, and you can opt out from any email."] },
      { heading: "How long", body: ["Order records for 7 years (tax law). Support messages for 12 months. Marketing consent until you withdraw it."] },
      { heading: "Your rights", body: ["You can ask for a copy of your data, correct it, or have it deleted. Contact us and a person handles it within 30 days."] },
    ],
  },
  {
    slug: "shipping",
    title: "Shipping",
    updated: "2026-09-01",
    intro: "Everything ships from our warehouse in Rotterdam.",
    sections: [
      { heading: "Speeds and prices", body: ["Standard: free over $150, otherwise $9. Express: $19. Next business day: $29 in the US, UK, UAE and the Netherlands."] },
      { heading: "Dispatch", body: ["Orders placed before 14:00 Rotterdam time on a business day leave the same day."] },
      { heading: "Duties", body: ["Included in the price. You won't pay anything on delivery, except the cash-on-delivery amount in the UAE if you chose it."] },
    ],
  },
  {
    slug: "returns",
    title: "Returns",
    updated: "2026-09-01",
    intro: "30 days to change your mind, opened or not.",
    sections: [
      { heading: "How to return", body: ["Start a return online with your order number and email. Print the free label, or show the code at a drop-off point."] },
      { heading: "Refunds", body: ["We refund to the original payment method within 3 business days of receiving the parcel. Choose Sone credit instead and we add 10%."] },
      { heading: "Exceptions", body: ["Earbud tips and ear pads must be unused for hygiene reasons, unless they're faulty."] },
    ],
  },
  {
    slug: "warranty",
    title: "Warranty",
    updated: "2026-09-01",
    intro: "Two years on everything we make, three if you register it.",
    sections: [
      { heading: "What's covered", body: ["Defects in materials and workmanship, including the battery holding less than 80% of its original charge."] },
      { heading: "What isn't", body: ["Accidental damage, water damage beyond the product's rating, and normal wear of pads and cables."] },
      { heading: "How to claim", body: ["Send us the serial number, a description and photos through the contact form. We repair or replace within 10 business days."] },
    ],
  },
  {
    slug: "cookies",
    title: "Cookies and storage",
    updated: "2026-09-01",
    intro: "This store keeps your bag, account and settings in your browser's local storage.",
    sections: [
      { heading: "Essential", body: ["Your bag, wishlist, sign-in, currency and theme. Without these the store doesn't work, so they can't be turned off."] },
      { heading: "Analytics", body: ["Off unless you allow it. In this demo template no analytics script is included at all."] },
      { heading: "Changing your mind", body: ["Clear this site's data in your browser settings, or use “Reset all demo data” in the demo panel."] },
    ],
  },
];

export const legalBySlug = (slug: string) => LEGAL.find((d) => d.slug === slug);
