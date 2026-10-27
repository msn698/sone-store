import { Suspense } from "react";
import { StudioClient } from "./studio-client";

// Dev-only render studio: /studio/?kind=h40&cw=sage&angle=a
// scripts/render-products.mjs screenshots this page to make the catalogue stills.
export default function StudioPage() {
  return (
    <Suspense fallback={null}>
      <StudioClient />
    </Suspense>
  );
}
