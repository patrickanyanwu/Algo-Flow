import { SiteNav } from "../../components/SiteNav";
import { FeaturesSection } from "./sections/FeaturesSection/FeaturesSection";
import { HeroSection } from "./sections/HeroSection/HeroSection";

export function LandingPage() {
  return (
    <main className="min-h-dvh overflow-hidden bg-[rgb(var(--color-app))] text-[rgb(var(--color-text))]">
      <SiteNav />
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <HeroSection />
        <FeaturesSection />
      </div>
    </main>
  );
}
