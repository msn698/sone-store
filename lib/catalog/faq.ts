export interface Faq {
  q: string;
  a: string;
  topic: "Orders" | "Shipping" | "Returns" | "Warranty" | "Products" | "Payment";
}

export const FAQS: Faq[] = [
  { topic: "Orders", q: "Can I change or cancel my order?", a: "Yes, until it's packed, which is usually within two hours. Go to Your account → Orders and choose Cancel order. After that, wait for it to arrive and start a free return." },
  { topic: "Orders", q: "Where's my order?", a: "Use Track an order with your order number (it starts with SN-) and the email you ordered with. You'll see each step, with times and places." },
  { topic: "Orders", q: "Can I add something to an order I've already placed?", a: "Not to the same parcel. Place a second order; if both are placed the same day before 14:00 we usually pack them together and refund the second shipping charge." },
  { topic: "Shipping", q: "How much is shipping?", a: "Standard is free over $150 and $9 below that. Express is $19 and next business day is $29 where we offer it (US, UK, UAE and the Netherlands)." },
  { topic: "Shipping", q: "When will it arrive?", a: "Orders placed before 14:00 Rotterdam time on a business day leave the same day. Every product page shows dates for your country before you buy." },
  { topic: "Shipping", q: "Do I pay import duties?", a: "No. Prices at checkout include duties for every country we ship to. Sales tax or VAT is shown as its own line." },
  { topic: "Returns", q: "What's your return policy?", a: "30 days from delivery, opened or not, as long as it's complete. Return shipping is free. Refunds land 3 business days after the parcel reaches us." },
  { topic: "Returns", q: "Can I get store credit instead?", a: "Yes, and we add 10%. Choose Sone credit when you start the return and you'll get a gift card code straight away." },
  { topic: "Warranty", q: "How long is the warranty?", a: "Two years, parts and labour, on everything we make. Register your product and we add a third year." },
  { topic: "Warranty", q: "Where's the serial number?", a: "On headphones it's printed inside the headband, under the cushion. On speakers it's on the base. It looks like H40-2611-7KQ2." },
  { topic: "Warranty", q: "Can I replace the battery myself?", a: "On H/40, H/28 and S/80, yes. Batteries are sold with a tool and a printed guide. E/12 batteries are replaced by us for $39 per pair." },
  { topic: "Products", q: "Which headphones are best for travel?", a: "H/40: cancelling, closed-back, 60 hours. If you want something smaller, H/28 folds flat and fits a coat pocket." },
  { topic: "Products", q: "Do they work with my phone?", a: "Every wireless product works with any Bluetooth phone. H/40 also supports LDAC and aptX Adaptive on Android, and AAC on iPhone." },
  { topic: "Products", q: "What's the difference between H/40 and H/40 Open?", a: "Same driver. H/40 has a sealed cup, cancelling and a battery; H/40 Open has an open grille, no battery, and a wider stage, but it leaks sound. Compare them on the compare page." },
  { topic: "Payment", q: "Which payment methods do you take?", a: "Visa, Mastercard, American Express, Discover, Apple Pay, Google Pay, PayPal, pay in 4, and cash on delivery for UAE addresses." },
  { topic: "Payment", q: "Is it safe to pay on this site?", a: "In a live store, card details go straight to the payment provider and never touch our servers. This demo store takes no payments at all." },
];
