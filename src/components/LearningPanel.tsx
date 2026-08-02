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
    <section className="w-full max-w-[58rem]">
      <ExplainableAlgorithmPanel
        label="Selected algorithm"
        algorithm={algorithm}
        stats={stats}
      />
      {stepMessage ? (
        <div className="mt-3 rounded-md border border-yellow-300/30 bg-yellow-300/10 px-3 py-2">
          <p className="text-xs uppercase text-yellow-200">Current step</p>
          <p className="mt-1 text-sm leading-6 text-gray-100">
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
}: {
  label: string;
  algorithm: AlgorithmType;
  stats: AlgorithmRunStats | null;
  footer?: React.ReactNode;
}) {
  const [isExplanationOpen, setIsExplanationOpen] = useState(false);

  return (
    <div className="grid w-full gap-3">
      <AlgorithmStatsPanel
        label={label}
        algorithm={algorithm}
        stats={stats}
        action={
          <button
            type="button"
            onClick={() => setIsExplanationOpen(true)}
            className="inline-flex items-center gap-1 rounded-full border border-sky-400/50 bg-sky-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm transition hover:border-sky-300 hover:bg-sky-400 focus:outline-none focus:ring focus:ring-sky-400/40"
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
