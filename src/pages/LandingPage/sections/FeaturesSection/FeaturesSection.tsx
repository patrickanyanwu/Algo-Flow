import { FeatureCard } from "./components/FeatureCard/FeatureCard";
import { FEATURES } from "./constants";

export function FeaturesSection() {
  return (
    <section id="features" className="grid gap-3 pb-8 md:grid-cols-3">
      {FEATURES.map((feature) => (
        <FeatureCard key={feature.title} feature={feature} />
      ))}
    </section>
  );
}
