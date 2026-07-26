import { binaryTree } from "../lib/algorithms/maze/binaryTree";
import recursiveDivision from "../lib/algorithms/maze/recursiveDivision";
import { MAX_COLS, MAX_ROWS, SPEEDS } from "./constants";
import { constructBorder } from "./constructBorder";
import { getRandInt } from "./helpers";
import { resetGrid } from "./resetGrid";
import { GridId, GridType, MazeType, SpeedType, TileType } from "./types";

export const runMazeAlgorithm = async ({
  maze,
  grid,
  startTile,
  endTile,
  setIsDisabled,
  speed,
  gridIds = ["single"],
}: {
  maze: MazeType;
  grid: GridType;
  startTile: TileType;
  endTile: TileType;
  setIsDisabled: (isDisabled: boolean) => void;
  speed: SpeedType;
  gridIds?: GridId[];
}) => {
  resetGrid({ grid, startTile, endTile, gridIds });
  let random: number | undefined;
  if (maze === "RANDOM") {
    random = getRandInt(1, 3);
  }
  if (maze == "BINARY_TREE" || random === 1) {
    await binaryTree(grid, startTile, endTile, setIsDisabled, speed, gridIds);
  } else if (maze === "RECURSIVE_DIVISION" || random === 2) {
    const currentSpeed = SPEEDS.find((s) => s.value === speed)!.value ?? 2;
    await constructBorder(grid, startTile, endTile, gridIds);
    await recursiveDivision({
      grid,
      startTile,
      endTile,
      row: 1,
      col: 1,
      height: Math.floor((MAX_ROWS - 1) / 2),
      width: Math.floor((MAX_COLS - 1) / 2),
      setIsDisabled,
      speed,
      gridIds,
    });
    setTimeout(() => {
      setIsDisabled(false);
    }, 800 * currentSpeed);
  }
};
