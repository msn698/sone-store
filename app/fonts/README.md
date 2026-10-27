# Fonts

Latin subsets of three variable fonts, self-hosted through `next/font/local` (see `lib/fonts.ts`).
All three are licensed under the SIL Open Font License 1.1, which allows bundling them with a commercial template.

| File | Family | Axes | Source |
|---|---|---|---|
| `anybody.woff2` | Anybody (Tyler Finck, Etcetera Type Co) | wdth 50–150, wght 100–900 | fonts.google.com/specimen/Anybody |
| `hanken.woff2` | Hanken Grotesk (Alfredo Marco Pradil) | wght 100–900 | fonts.google.com/specimen/Hanken+Grotesk |
| `martian.woff2` | Martian Mono (Evil Martians) | wdth 75–112.5, wght 100–800 | fonts.google.com/specimen/Martian+Mono |

To change typefaces, replace the files and update `lib/fonts.ts`; the CSS reads them through `--font-anybody`, `--font-hanken` and `--font-martian`.
