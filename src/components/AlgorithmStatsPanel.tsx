import { ReactNode } from "react";
import { ALGORITHM_METADATA, PATHFINDING_ALGORITHMS } from "../utils/constants";
import { AlgorithmRunStats, AlgorithmType } from "../utils/types";
import { Tooltip } from "./Tooltip";
import { Badge } from "./ui";

const COMPLEXITY_TOOLTIP = (
  <span>
    <strong>V</strong> is the number of vertices, which means grid tiles.{" "}
    <strong>E</strong> is the number of edges, which means possible moves between
    neighboring tiles.
  </span>
);

export function AlgorithmStatsPanel({
  label,
  algorithm,
  stats,
  action,
  footer,
  wideStats = false,
}: {
  label: string;
  algorithm: AlgorithmType;
  stats: AlgorithmRunStats | null;
  action?: ReactNode;
  footer?: ReactNode;
  wideStats?: boolean;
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
    <div className="app-surface w-full min-w-0 rounded-lg border p-4 text-sm shadow-sm shadow-slate-950/5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="app-subtle text-xs font-semibold uppercase">
            {label}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <p className="app-heading min-w-0 break-words text-lg font-bold leading-6 text-[rgb(var(--color-text))]">
              {algorithmName}
            </p>
            {action}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Badge
            className={
              guaranteesShortestPath
                ? "border-[rgb(var(--color-success))]/30 bg-[rgb(var(--color-success))]/15 text-[rgb(var(--color-success))]"
                : "border-[rgb(var(--color-warning))]/30 bg-[rgb(var(--color-warning))]/15 text-[rgb(var(--color-warning))]"
            }
          >
            {guaranteesShortestPath
              ? "Shortest path: guaranteed"
              : "Shortest path: not guaranteed"}
          </Badge>
        </div>
      </div>
      <div
        className={`mt-3 grid min-w-0 grid-cols-2 gap-2 text-center sm:grid-cols-3 ${
          wideStats ? "xl:grid-cols-5" : "2xl:grid-cols-5"
        }`}
      >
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
    <div className="min-w-0 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-2 py-2">
      <p className="app-subtle text-xs">
        <span
          className={
            tooltip ? "underline decoration-dotted underline-offset-2" : ""
          }
        >
          {label}
        </span>
      </p>
      <p className="text-sm font-bold leading-5 text-[rgb(var(--color-text))] [overflow-wrap:anywhere]">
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
