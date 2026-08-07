import { Panel } from "../../../../../../components/ui";
import { Feature } from "../../types";

export function FeatureCard({ feature }: { feature: Feature }) {
  return (
    <Panel className="p-4">
      <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[rgb(var(--color-accent))]/15 text-[rgb(var(--color-accent))]">
        {feature.icon}
      </div>
      <h3 className="app-heading mt-4 text-base font-bold">{feature.title}</h3>
      <p className="app-muted mt-2 text-sm leading-6">{feature.copy}</p>
    </Panel>
  );
}
