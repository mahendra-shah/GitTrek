import { Suspense } from "react";
import { LandingHero } from "@/components/LandingHero";
import { HomeClient } from "@/components/HomeClient";

export default function Home() {
  return (
    <main id="main-content" className="gt-page">
      <LandingHero />
      <Suspense fallback={<div style={{ minHeight: "60vh" }} />}>
        <HomeClient />
      </Suspense>
    </main>
  );
}
