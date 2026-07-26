import { PATHFINDING_ALGORITHMS } from "../utils/constants";
import { ComparisonStats } from "../utils/types";

export function ComparisonStatsPanel({
  label,
  stats,
}: {
  label: string;
  stats: ComparisonStats | null;
}) {
  const algorithmName = stats
    ? PATHFINDING_ALGORITHMS.find(
        (algorithm) => algorithm.value === stats.algorithm
      )?.name ?? stats.algorithm
    : "Not run";

  return (
    <div className="w-full rounded-md border border-gray-700 bg-[#1b1d21] p-3 text-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase text-gray-400">{label}</p>
          <p className="font-semibold text-gray-100">{algorithmName}</p>
        </div>
        <span
          className={
            !stats
              ? "rounded-full bg-gray-700 px-2 py-1 text-xs text-gray-300"
              : stats.guaranteesShortestPath
                ? "rounded-full bg-green-500/15 px-2 py-1 text-xs text-green-300"
                : "rounded-full bg-amber-500/15 px-2 py-1 text-xs text-amber-300"
          }
        >
          {!stats
            ? "Pending"
            : stats.guaranteesShortestPath
              ? "Shortest path: guaranteed"
              : "Shortest path: not guaranteed"}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded bg-gray-800 px-2 py-2">
          <p className="text-xs text-gray-400">Visited</p>
          <p className="font-semibold text-gray-100">
            {stats ? stats.visitedTiles : "-"}
          </p>
        </div>
        <div className="rounded bg-gray-800 px-2 py-2">
          <p className="text-xs text-gray-400">Path</p>
          <p className="font-semibold text-gray-100">
            {stats ? stats.pathLength : "-"}
          </p>
        </div>
        <div className="rounded bg-gray-800 px-2 py-2">
          <p className="text-xs text-gray-400">Target</p>
          <p className="font-semibold text-gray-100">
            {stats ? (stats.reachedTarget ? "Reached" : "Blocked") : "-"}
          </p>
        </div>
      </div>
    </div>
  );
}
