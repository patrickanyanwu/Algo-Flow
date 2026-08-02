import { ReactNode } from "react";
import { ALGORITHM_METADATA, PATHFINDING_ALGORITHMS } from "../utils/constants";
import { AlgorithmRunStats, AlgorithmType } from "../utils/types";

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

  return (
    <div className="w-full rounded-md border border-gray-700 bg-[#1b1d21] p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase text-gray-400">{label}</p>
          <p className="text-lg font-semibold leading-6 text-gray-100">
            {algorithmName}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {action}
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
      <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-3 xl:grid-cols-5">
        <StatTile label="Visited" value={stats ? stats.visitedTiles : "-"} />
        <StatTile label="Path" value={stats ? stats.pathLength : "-"} />
        <StatTile
          label="Target"
          value={stats ? (stats.reachedTarget ? "Reached" : "Blocked") : "-"}
        />
        <StatTile label="Time" value={metadata.timeComplexity} />
        <StatTile label="Space" value={metadata.spaceComplexity} />
      </div>
      {footer}
    </div>
  );
}

function StatTile({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="min-w-0 rounded bg-gray-800 px-2 py-2">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="break-words text-sm font-semibold leading-5 text-gray-100">
        {value}
      </p>
    </div>
  );
}
