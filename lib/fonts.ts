import localFont from "next/font/local";

// Self-hosted Latin subsets of three SIL Open Font License families (see app/fonts/README.md),
// so the template builds offline and never calls Google at runtime.

// Display: variable width 50–150, so model numbers can run ultra-wide and the
// hero wordmark can breathe with the audio level.
export const anybody = localFont({
  src: "../app/fonts/anybody.woff2",
  variable: "--font-anybody",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
});

export const hanken = localFont({
  src: "../app/fonts/hanken.woff2",
  variable: "--font-hanken",
  weight: "100 900",
  display: "swap",
});

// Data face for specs, Hz/dB axes, prices, order and card numbers.
export const martian = localFont({
  src: "../app/fonts/martian.woff2",
  variable: "--font-martian",
  weight: "100 800",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 112.5%" }],
});
