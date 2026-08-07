export const PREVIEW_GRID = [
  "............",
  ".SPP#.......",
  ".vvP#.......",
  "..vP#..###..",
  "..vPPPPvvvv.",
  "....v#PPPPT.",
  "....v#vvvv..",
  "............",
] as const;

export const PREVIEW_CELL_STYLES: Record<string, string> = {
  S: "bg-[rgb(var(--tile-start))]",
  T: "bg-[rgb(var(--tile-target))]",
  P: "bg-[rgb(var(--tile-path))]",
  "#": "bg-[rgb(var(--tile-wall))]",
  v: "bg-[rgb(var(--tile-visited))]",
  ".": "bg-[rgb(var(--tile-empty))]",
};
