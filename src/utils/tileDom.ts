import { GridId } from "./types";

export const getTileId = (gridId: GridId, row: number, col: number) => {
  return `${gridId}-${row}-${col}`;
};

export const getTileElement = (gridId: GridId, row: number, col: number) => {
  return document.getElementById(getTileId(gridId, row, col));
};

export const setTileClassName = (
  gridIds: GridId[],
  row: number,
  col: number,
  className: string
) => {
  gridIds.forEach((gridId) => {
    const tileElement = getTileElement(gridId, row, col);
    if (tileElement) {
      tileElement.className = className;
    }
  });
};
