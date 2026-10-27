"use client";

import dynamic from "next/dynamic";
import { BagDrawer } from "@/components/bag/bag-drawer";
import { FlyToBag } from "@/components/bag/fly-to-bag";
import { CookieBanner, MobileMenu, WelcomeOffer } from "@/components/global/banners";
import { DemoPanel } from "@/components/global/demo-panel";
import { Toaster } from "@/components/ui/toaster";

// Loaded after the page: none of these are needed for first paint.
const SearchPalette = dynamic(() => import("@/components/global/search-palette").then((m) => m.SearchPalette), { ssr: false });
const ChatWidget = dynamic(() => import("@/components/global/chat-widget").then((m) => m.ChatWidget), { ssr: false });

/** Everything that floats above the page, mounted once in the root layout. */
export function Overlays() {
  return (
    <>
      <BagDrawer />
      <MobileMenu />
      <SearchPalette />
      <DemoPanel />
      <ChatWidget />
      <CookieBanner />
      <WelcomeOffer />
      <FlyToBag />
      <Toaster />
    </>
  );
}
