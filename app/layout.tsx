import type { Metadata, Viewport } from "next";
import { DemoBanner, Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Providers } from "@/components/layout/providers";
import { Overlays } from "@/components/overlays";
import { anybody, hanken, martian } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://sone.example"),
  title: { default: "Sone · Headphones and speakers, measured", template: "%s · Sone" },
  description:
    "Headphones, earbuds and speakers tuned against a measured reference curve. Hear the tuning in your browser before you buy.",
  openGraph: { type: "website", siteName: "Sone" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6e9ea" },
    { media: "(prefers-color-scheme: dark)", color: "#111316" },
  ],
};

// Applies the saved theme before first paint, so dark mode never flashes light.
const themeScript = `try{var s=JSON.parse(localStorage.getItem("sone-store-v1")||"{}").state||{};var t=s.theme||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anybody.variable} ${hanken.variable} ${martian.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-md bg-act px-4 py-2 text-act-ink transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <Providers>
          <DemoBanner />
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <Overlays />
        </Providers>
      </body>
    </html>
  );
}
