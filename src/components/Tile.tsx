import { twMerge } from "tailwind-merge";
import {
  CURRENT_TILE_STYLE,
  END_TILE_STYLE,
  FRONTIER_TILE_STYLE,
  MAX_ROWS,
  PATH_TILE_STYLE,
  START_TILE_STYLE,
  TILE_STYLE,
  TRAVERSED_TILE_STYLE,
  WALL_TILE_STYLE,
} from "../utils/constants";
import { getTileId } from "../utils/tileDom";
import { GridId } from "../utils/types";

interface MouseFunction {
  (row: number, col: number): void;
}

export function Tile({
  row,
  col,
  gridId,
  isStart,
  isEnd,
  isTraversed,
  isWall,
  isPath,
  isCurrent,
  isFrontier,
  handleMouseDown,
  handleMouseUp,
  handleMouseEnter,
}: {
  row: number;
  col: number;
  gridId: GridId;
  isStart: boolean;
  isEnd: boolean;
  isTraversed: boolean;
  isWall: boolean;
  isPath: boolean;
  isCurrent: boolean;
  isFrontier: boolean;
  handleMouseDown: MouseFunction;
  handleMouseUp: MouseFunction;
  handleMouseEnter: MouseFunction;
}) {
  let tileTyleStyle;

  if (isStart) {
    tileTyleStyle = START_TILE_STYLE;
  } else if (isEnd) {
    tileTyleStyle = END_TILE_STYLE;
  } else if (isWall) {
    tileTyleStyle = WALL_TILE_STYLE;
  } else if (isCurrent) {
    tileTyleStyle = CURRENT_TILE_STYLE;
  } else if (isPath) {
    tileTyleStyle = PATH_TILE_STYLE;
  } else if (isFrontier) {
    tileTyleStyle = FRONTIER_TILE_STYLE;
  } else if (isTraversed) {
    tileTyleStyle = TRAVERSED_TILE_STYLE;
  } else {
    tileTyleStyle = TILE_STYLE;
  }

  const borderStyle =
    row === MAX_ROWS - 1 ? "border-b" : col === 0 ? "border-l" : "";
  const edgeStyle = row === MAX_ROWS - 1 && col === 0 ? "border-l" : "";

  return (
    <div
      className={twMerge(
        tileTyleStyle,
        borderStyle,
        edgeStyle,
        (isStart || isEnd) && "cursor-grab active:cursor-grabbing"
      )}
      id={getTileId(gridId, row, col)}
      onMouseDown={() => handleMouseDown(row, col)}
      onMouseUp={() => handleMouseUp(row, col)}
      onMouseEnter={() => handleMouseEnter(row, col)}
    />
  );
}
