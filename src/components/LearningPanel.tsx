import { useState } from "react";
import { BsInfoCircle } from "react-icons/bs";
import { AlgorithmStatsPanel } from "./AlgorithmStatsPanel";
import { AlgorithmRunStats, AlgorithmType } from "../utils/types";
import { AlgorithmExplanationModal } from "./AlgorithmExplanationModal";

export function LearningPanel({
  algorithm,
  stats,
  stepMessage,
}: {
  algorithm: AlgorithmType;
  stats: AlgorithmRunStats | null;
  stepMessage?: string | null;
}) {
  return (
    <section className="w-full">
      <ExplainableAlgorithmPanel
        label="Selected algorithm"
        algorithm={algorithm}
        stats={stats}
        wideStats
      />
      {stepMessage ? (
        <div className="mt-3 rounded-lg border border-[rgb(var(--color-warning))]/30 bg-[rgb(var(--color-warning))]/10 px-3 py-2">
          <p className="text-xs font-semibold uppercase text-[rgb(var(--color-warning))]">
            Current step
          </p>
          <p className="mt-1 text-sm leading-6 text-[rgb(var(--color-text))]">
            {stepMessage}
          </p>
        </div>
      ) : null}
    </section>
  );
}

export function ExplainableAlgorithmPanel({
  label,
  algorithm,
  stats,
  footer,
  wideStats = false,
}: {
  label: string;
  algorithm: AlgorithmType;
  stats: AlgorithmRunStats | null;
  footer?: React.ReactNode;
  wideStats?: boolean;
}) {
  const [isExplanationOpen, setIsExplanationOpen] = useState(false);

  return (
    <div className="grid w-full gap-3">
      <AlgorithmStatsPanel
        label={label}
        algorithm={algorithm}
        stats={stats}
        wideStats={wideStats}
        action={
          <button
            type="button"
            onClick={() => setIsExplanationOpen(true)}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-md border border-[rgb(var(--color-accent))]/40 bg-[rgb(var(--color-accent))]/15 px-2.5 py-1 text-[11px] font-bold text-[rgb(var(--color-accent))] shadow-sm transition hover:bg-[rgb(var(--color-accent))]/20 focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35"
          >
            <BsInfoCircle className="h-3 w-3" />
            How it works
          </button>
        }
        footer={footer}
      />
      <AlgorithmExplanationModal
        isOpen={isExplanationOpen}
        onClose={() => setIsExplanationOpen(false)}
        label={`${label} explanation`}
        algorithm={algorithm}
      />
    </div>
  );
}
