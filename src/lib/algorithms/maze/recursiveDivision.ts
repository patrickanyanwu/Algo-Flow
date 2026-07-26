import { GridId, GridType, SpeedType, TileType } from "../../../utils/types";
import { horizontalDivision } from "./horizontalDivision";
import { verticalDivision } from "./verticalDivision";

export default async function recursiveDivision({
  grid,
  startTile,
  endTile,
  row,
  col,
  height,
  width,
  setIsDisabled,
  speed,
  gridIds = ["single"],
}: {
  grid: GridType;
  startTile: TileType;
  endTile: TileType;
  row: number;
  col: number;
  height: number;
  width: number;
  setIsDisabled: (disabled: boolean) => void;
  speed: SpeedType;
  gridIds?: GridId[];
}) {
  if (height <= 1 || width <= 1) {
    return; // Base case: if the section is too small, stop recursion
  }

  if (height > width) {
    await horizontalDivision({
      // Divide horizontally if height is greater than width
      grid,
      startTile,
      endTile,
      row,
      col,
      height,
      width,
      setIsDisabled,
      speed,
      gridIds,
    });
  } else {
    await verticalDivision({
      // Divide vertically if width is greater than or equal to height
      grid,
      startTile,
      endTile,
      row,
      col,
      height,
      width,
      setIsDisabled,
      speed,
      gridIds,
    });
  }
}
