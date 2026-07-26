import { SPEEDS, TILE_STYLE } from "./constants";
import { sleep } from "./helpers";
import { setTileClassName } from "./tileDom";
import { GridId, GridType, SpeedType } from "./types";

export const destroyWall = async (
  grid: GridType,
  row: number,
  col: number,
  isRight: number,
  speed: SpeedType,
  gridIds: GridId[] = ["single"]
) => {
  if (isRight && grid[row][col + 1]) {
    grid[row][col + 1].isWall = false;
    setTileClassName(gridIds, row, col + 1, TILE_STYLE);
    await sleep(20 * SPEEDS.find((s) => s.value === speed)!.value - 5);
  } else if (grid[row + 1]) {
    grid[row + 1][col].isWall = false;
    setTileClassName(gridIds, row + 1, col, TILE_STYLE);
    await sleep(20 * SPEEDS.find((s) => s.value === speed)!.value - 5);
  } else {
    grid[row][col].isWall = false;
    setTileClassName(gridIds, row, col, TILE_STYLE);
    await sleep(20 * SPEEDS.find((s) => s.value === speed)!.value - 5);
  }
};
