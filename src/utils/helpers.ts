import { MAX_COLS, MAX_ROWS } from "./constants";
import { GridType, TileType } from "./types";

const createRow = (row: number, startTile: TileType, endTile: TileType) => {
  const currentRow = [];
  for (let col = 0; col < MAX_COLS; col++) {
    currentRow.push({
      row,
      col,
      isEnd: row === endTile.row && col === endTile.col,
      isWall: false,
      isPath: false,
      isCurrent: false,
      isFrontier: false,
      distance: Infinity,
      isStart: row === startTile.row && col === startTile.col,
      isTraversed: false,
      parent: null,
    });
  }
  return currentRow;
};

export const createGrid = (startTile: TileType, endTile: TileType) => {
  const grid: GridType = [];
  for (let row = 0; row < MAX_ROWS; row++) {
    grid.push(createRow(row, startTile, endTile));
  }
  return grid;
};

export const cloneGridForRun = (
  baseGrid: GridType,
  startTile: TileType,
  endTile: TileType
) => {
  return baseGrid.map((row) =>
    row.map((tile) => ({
      row: tile.row,
      col: tile.col,
      isEnd: tile.row === endTile.row && tile.col === endTile.col,
      isWall: tile.isWall,
      isPath: false,
      isCurrent: false,
      isFrontier: false,
      distance: Infinity,
      isStart: tile.row === startTile.row && tile.col === startTile.col,
      isTraversed: false,
      parent: null,
    }))
  );
};

export const checkIfStartOrEnd = (tile: TileType) => {
  return tile.isStart || tile.isEnd;
};

export const createNewGrid = (grid: GridType, row: number, col: number) => {
  const newGrid = grid.map((currentRow) => currentRow.slice());
  const newTile = {
    ...newGrid[row][col],
    isWall: !newGrid[row][col].isWall,
  };

  newGrid[row][col] = newTile;
  return newGrid;
};

export const moveSpecialTile = ({
  grid,
  fromTile,
  toRow,
  toCol,
  tileType,
}: {
  grid: GridType;
  fromTile: TileType;
  toRow: number;
  toCol: number;
  tileType: "start" | "end";
}) => {
  const targetTile = grid[toRow][toCol];

  if (
    targetTile.isWall ||
    (tileType === "start" && targetTile.isEnd) ||
    (tileType === "end" && targetTile.isStart)
  ) {
    return grid;
  }

  return grid.map((currentRow) =>
    currentRow.map((tile) => {
      const isOrigin = tile.row === fromTile.row && tile.col === fromTile.col;
      const isTarget = tile.row === toRow && tile.col === toCol;

      if (isOrigin) {
        return {
          ...tile,
          isStart: tileType === "start" ? false : tile.isStart,
          isEnd: tileType === "end" ? false : tile.isEnd,
        };
      }

      if (isTarget) {
        return {
          ...tile,
          isWall: false,
          isPath: false,
          isCurrent: false,
          isFrontier: false,
          isTraversed: false,
          distance: tileType === "start" ? 0 : Infinity,
          parent: null,
          isStart: tileType === "start",
          isEnd: tileType === "end",
        };
      }

      return tile;
    })
  );
};

export const isEqual = (a: TileType, b: TileType) => {
  return a.row === b.row && a.col === b.col;
};

export const isRowColEqual = (row: number, col: number, tile: TileType) => {
  return row === tile.row && col === tile.col;
};

export const sleep = (ms: number) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const getRandInt = (min: number, max: number) => {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min) + min);
};
