import { GraphNodeStatus } from "../../../../../../lib/graph/types";

export const NODE_STATUS_CLASSES: Record<GraphNodeStatus, string> = {
  default:
    "border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] text-[rgb(var(--color-text))]",
  start:
    "border-[rgb(var(--tile-start))] bg-[rgb(var(--tile-start))] text-white shadow-green-950/20",
  target:
    "border-[rgb(var(--tile-target))] bg-[rgb(var(--tile-target))] text-white shadow-red-950/20",
  current:
    "border-[rgb(var(--tile-current))] bg-[rgb(var(--tile-current))] text-slate-950 shadow-yellow-950/20",
  frontier:
    "border-[rgb(var(--tile-frontier))] bg-[rgb(var(--tile-frontier))] text-white shadow-violet-950/20",
  visited:
    "border-[rgb(var(--tile-visited))] bg-[rgb(var(--tile-visited))] text-white shadow-cyan-950/20",
  path:
    "border-[rgb(var(--tile-path))] bg-[rgb(var(--tile-path))] text-white shadow-green-950/20",
};
