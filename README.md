# Sone — premium audio store template

A complete e-commerce storefront for a fictional headphone and speaker brand, built as a static site. Every customer journey works in the browser with no backend: browse, configure, pay (including declines and 3-D Secure), track, return, contact support, manage an account.

- **Stack:** Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4, motion, GSAP + ScrollTrigger, Lenis, three.js via React Three Fiber, zustand, react-hook-form + zod, cmdk.
- **Output:** plain HTML/CSS/JS in `out/`. Host it on anything that serves files.
- **Signature:** the home page hero is the H/40 headphone floating in a procedural anechoic chamber. Scroll turns it, explodes it into labelled parts and reassembles it. "Hear the tuning" plays a loop synthesized in the browser through the product's tuning filters; the measurement trace and the wordmark's width react to the sound.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 63 unit tests: pricing, promos, cards, payments, shipping, tracking, forms
npm run build      # static export to out/
npm run serve      # preview out/ on http://localhost:4321
```

Node 20 or newer.

## Try every scenario

Open the yellow **Demo** button (bottom left) for test data and switches. Everything is stored in your browser's local storage; "Reset all demo data" restores the starting state.

| Scenario | How to try it |
|---|---|
| Card payment succeeds | `4242 4242 4242 4242`, any future expiry, any 3-digit code |
| Declined / insufficient funds / expired / wrong code | `4000 0000 0000 0002` / `…9995` / `…0069` / `…0127` |
| Processing error, then retry works | `4000 0000 0000 0119` |
| 3-D Secure challenge | `4000 0025 0000 3155`, approve with `123456`, anything else or Cancel fails |
| Amex (4-digit code) | `3782 822463 10005` |
| Express wallet, PayPal, pay in 4 | Payment step, or Express checkout at the top of checkout |
| Cash on delivery | Only offered for UAE addresses; adds a fee |
| Gift card payment | `SONE-GIFT-0050` ($50). Gift cards you buy get real codes on the confirmation page |
| Discount codes | `SONE10`, `WELCOME15` (first order, $100+), `AUDIO50` ($400+), `FREESHIP`, `EXPIRED20` (expired) |
| Force any failure | Demo panel: slow network, force payment failure, force contact failure |
| Sold out and low stock | H/40 in Ice (back-in-stock email form), S/120 in Clay (3 left) |
| Account | `demo@sone.audio` / `listen123`, or create one; forgot-password shows the email in a demo inbox |
| Track an order | `SN-DEMO01` + `demo@sone.audio`; each stage takes 2 minutes, "Advance" skips ahead |
| Cancel an order | Account → Orders, while it's still "Order placed" |
| Return with printable label | Delivered orders only; store credit adds 10% and issues a gift card code |
| Contact form failure / rate limit | Email containing `+fail@`; a 4th message within a minute |
| Chat | Bottom right. Ask about an order number, returns, warranty, or "talk to a person" |
| Search | `⌘K` / `Ctrl K` |

## Project map

```
app/                    routes (all statically exported)
  page.tsx              home: chamber hero, line-up, listening bench, stories, reviews, journal
  shop/, product/       catalogue and product pages (generateStaticParams)
  bag/, checkout/       bag, checkout, confirmation
  account/, track/, returns/, wishlist/, compare/, gift-cards/
  contact/, support/, journal/, about/, legal/
  studio/page.dev.tsx   dev-only 3D render studio (excluded from builds)
components/             UI by area; components/three has the 3D models and scenes
lib/
  catalog/              products, reviews, journal posts, FAQ, legal text: edit content here
  audio/                biquad response maths (charts) and the Web Audio engine (listening bench)
  payments/             PaymentProvider interface, demo provider, card validation
  contact/              ContactAdapter interface and demo adapter
  orders/               order types, creation, tracking timeline (demo clock)
  pricing.ts promo.ts shipping.ts currency.ts
  store/                zustand store persisted to localStorage
  validation/           zod schemas for every form
scripts/                render-products.mjs, optimize-images.mjs
assets-src/photos/      your source photos (not in the repo; converted to public/photos)
```

## Rebrand it

1. **Colours and type:** the token block at the top of `app/globals.css` (light and dark). Fonts are self-hosted in `app/fonts/` and wired in `lib/fonts.ts`.
2. **Products:** `lib/catalog/products.ts` holds names, prices (USD cents), colourways, stock, specs and each product's tuning filters. The frequency-response charts and the listening bench both read the tuning, so the curve you show is the sound you play.
3. **Copy:** `lib/catalog/` for reviews, journal, FAQ and legal text; page copy lives in each `app/**/page.tsx`.
4. **Images:** product stills are rendered from the code-built 3D models. Change a model or colour in `components/three/`, run `npm run dev`, then:
   ```bash
   npm run render:products      # needs Google Chrome; set CHROME_PATH if it's elsewhere
   npm run optimize:images
   ```
   Lifestyle photos: put JPG/PNG files in `assets-src/photos/` and run `npm run optimize:images`.
5. **Currencies, countries, tax, shipping speeds:** `lib/currency.ts` and `lib/shipping.ts`.

## Going live

This template takes no payments and sends no email. Two interfaces mark where a real backend plugs in:

- **Payments:** `lib/payments/provider.ts`. Implement `authorize` and `confirmChallenge` against your provider (for Stripe: create a PaymentIntent on your server, confirm it with Stripe.js, map the result to `PaymentResult`). Swap the instance in `lib/services.ts`. The checkout UI already handles success, declines with field-level errors, retryable errors and 3-D Secure.
- **Contact:** `lib/contact/adapter.ts`. Point `send` at Formspree, Resend or your own API.
- **Orders, accounts, stock, reviews** are in browser storage for the demo. Replace the store actions in `lib/store/index.ts` with API calls.
- Replace the legal pages with your own reviewed policies, and set `metadataBase` in `app/layout.tsx` and `BASE` in `app/sitemap.ts`.

## Quality notes

- Every dialog is a native `<dialog>` opened with `showModal()` (focus, Esc, inert page for free), with light dismiss where `closedby` isn't supported yet.
- Forms use correct `autocomplete` tokens (including `shipping`/`billing` sections and `cc-*`), format hints above inputs, errors after interaction, and Unicode-safe name validation.
- `prefers-reduced-motion` turns off smooth scrolling, the scroll-driven 3D sequence, autorotation and decorative animation.
- Chart colours were checked for colour-blind separation and contrast in both themes.
- Light, dark and system themes, applied before first paint.

## Licence

Copyright © 2026 Woltx. All rights reserved.

This source is published so you can read it and learn from it. No licence is granted to copy, modify, redistribute or use it in your own projects. Want a store like this built for your business? Talk to us at [woltx.ae](https://woltx.ae/en/contact).

## Credits

- Fonts: Anybody, Hanken Grotesk and Martian Mono under the SIL Open Font License 1.1 (see `app/fonts/README.md`).
- Product images are renders of the template's own 3D models. The six lifestyle photos in `public/photos/` were generated for this template with an AI image model; check they suit your use and licence terms before shipping a brand on them.
- Sone, its products, people and reviews are fictional.
