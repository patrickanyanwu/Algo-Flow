import { useState } from "react";
import { AlgorithmStatsPanel } from "./AlgorithmStatsPanel";
import { ALGORITHM_METADATA } from "../utils/constants";
import { AlgorithmRunStats, AlgorithmType } from "../utils/types";

const LEGEND_ITEMS = [
  { label: "Start", className: "bg-green-500" },
  { label: "Target", className: "bg-red-600" },
  { label: "Wall", className: "bg-gray-200" },
  { label: "Current", className: "bg-yellow-300" },
  { label: "Frontier", className: "bg-violet-500" },
  { label: "Visited", className: "bg-cyan-500" },
  { label: "Path", className: "bg-green-600" },
];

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
        footer={<ColorKey />}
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
  isExplanationOpen: controlledIsExplanationOpen,
  onExplanationToggle,
}: {
  label: string;
  algorithm: AlgorithmType;
  stats: AlgorithmRunStats | null;
  footer?: React.ReactNode;
  isExplanationOpen?: boolean;
  onExplanationToggle?: () => void;
}) {
  const metadata = ALGORITHM_METADATA[algorithm];
  const [isExplanationOpen, setIsExplanationOpen] = useState(false);
  const isOpen = controlledIsExplanationOpen ?? isExplanationOpen;
  const toggleExplanation =
    onExplanationToggle ?? (() => setIsExplanationOpen((isOpen) => !isOpen));

  return (
    <div className="grid w-full gap-3">
      <AlgorithmStatsPanel
        label={label}
        algorithm={algorithm}
        stats={stats}
        action={
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={toggleExplanation}
            className="rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25 focus:outline-none focus:ring focus:ring-sky-400/40"
          >
            {isOpen ? "Hide explanation" : "How it works"}
          </button>
        }
        footer={footer}
      />
      {isOpen && !onExplanationToggle ? (
        <div className="rounded-md border border-gray-700 bg-[#1b1d21] p-3">
          <p className="text-xs uppercase text-gray-400">
            Detailed explanation
          </p>
          <p className="mt-2 text-sm leading-6 text-gray-100">
            {metadata.explanation}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function ColorKey() {
  return (
    <div className="mt-2 rounded bg-gray-800 px-3 py-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-xs uppercase text-gray-400">Color key</p>
        {LEGEND_ITEMS.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span
              className={`h-3 w-3 shrink-0 rounded-sm border border-sky-200 ${item.className}`}
            />
            <span className="text-sm text-gray-100">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
