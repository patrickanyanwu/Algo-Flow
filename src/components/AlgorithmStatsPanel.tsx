import { ReactNode } from "react";
import { ALGORITHM_METADATA, PATHFINDING_ALGORITHMS } from "../utils/constants";
import { AlgorithmRunStats, AlgorithmType } from "../utils/types";
import { Tooltip } from "./Tooltip";

const COMPLEXITY_TOOLTIP = (
  <span>
    <strong>V</strong> is the number of vertices, which means grid tiles in
    AlgoFlow. <strong>E</strong> is the number of edges, which means possible
    moves between neighboring tiles.
  </span>
);

export function AlgorithmStatsPanel({
  label,
  algorithm,
  stats,
  action,
  footer,
}: {
  label: string;
  algorithm: AlgorithmType;
  stats: AlgorithmRunStats | null;
  action?: ReactNode;
  footer?: ReactNode;
}) {
  const metadata = ALGORITHM_METADATA[algorithm];
  const algorithmName =
    PATHFINDING_ALGORITHMS.find((option) => option.value === algorithm)?.name ??
    algorithm;
  const guaranteesShortestPath =
    stats?.guaranteesShortestPath ?? metadata.guaranteesShortestPath;
  const targetStatus = stats
    ? stats.targetStatus ?? (stats.reachedTarget ? "reached" : "blocked")
    : null;
  const targetValue =
    targetStatus === "reached"
      ? "Reached"
      : targetStatus === "blocked"
        ? "Blocked"
        : targetStatus === "searching"
          ? "Searching"
          : "-";
  const hasCompletedRun = Boolean(stats && targetStatus !== "searching");
  const visitedValue =
    hasCompletedRun && stats ? `${stats.visitedTiles} tiles` : "-";
  const pathValue =
    hasCompletedRun && stats ? `${stats.pathLength} tiles` : "-";

  return (
    <div className="w-full min-w-0 rounded-md border border-gray-700 bg-[#1b1d21] p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase text-gray-400">
            {label}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <p className="min-w-0 break-words text-lg font-semibold leading-6 text-gray-100">
              {algorithmName}
            </p>
            {action}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span
            className={
              guaranteesShortestPath
                ? "rounded-full bg-green-500/15 px-3 py-1 text-xs text-green-300"
                : "rounded-full bg-amber-500/15 px-3 py-1 text-xs text-amber-300"
            }
          >
            {guaranteesShortestPath
              ? "Shortest path: guaranteed"
              : "Shortest path: not guaranteed"}
          </span>
        </div>
      </div>
      <div className="mt-3 grid min-w-0 grid-cols-2 gap-2 text-center sm:grid-cols-3 xl:grid-cols-5">
        <StatTile label="Visited" value={visitedValue} />
        <StatTile label="Path" value={pathValue} />
        <StatTile
          label="Target"
          value={targetValue}
        />
        <StatTile
          label="Time"
          value={metadata.timeComplexity}
          tooltip={COMPLEXITY_TOOLTIP}
        />
        <StatTile
          label="Space"
          value={metadata.spaceComplexity}
          tooltip={COMPLEXITY_TOOLTIP}
        />
      </div>
      {footer}
    </div>
  );
}

function StatTile({
  label,
  value,
  tooltip,
}: {
  label: string;
  value: string | number;
  tooltip?: ReactNode;
}) {
  const tile = (
    <div className="min-w-0 rounded bg-gray-800 px-2 py-2">
      <p className="text-xs text-gray-400">
        <span
          className={
            tooltip ? "underline decoration-dotted underline-offset-2" : ""
          }
        >
          {label}
        </span>
      </p>
      <p className="text-sm font-semibold leading-5 text-gray-100 [overflow-wrap:anywhere]">
        {value}
      </p>
    </div>
  );

  if (!tooltip) {
    return tile;
  }

  return (
    <Tooltip content={tooltip} className="block min-w-0">
      <button
        type="button"
        className="block w-full rounded focus:outline-none focus:ring focus:ring-sky-400/40"
      >
        {tile}
      </button>
    </Tooltip>
  );
}
