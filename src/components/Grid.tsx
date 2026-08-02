import { twMerge } from "tailwind-merge";
import { MAX_COLS, MAX_ROWS } from "../utils/constants";
import { Tile } from "./Tile";
import { MutableRefObject, useState } from "react";
import { checkIfStartOrEnd, createNewGrid } from "../utils/helpers";
import { GridId, GridType } from "../utils/types";

export function Grid({
  isVisualizationRunningRef,
  grid,
  gridId,
  onGridChange,
  isCompact = false,
  isDisabled = false,
}: {
  isVisualizationRunningRef: MutableRefObject<boolean>;
  grid: GridType;
  gridId: GridId;
  onGridChange: (grid: GridType, row: number, col: number) => void;
  isCompact?: boolean;
  isDisabled?: boolean;
}) {
  const [isMouseDown, setIsMouseDown] = useState(false);

  const handleMouseDown = (row: number, col: number) => {
    if (
      isDisabled ||
      isVisualizationRunningRef.current ||
      checkIfStartOrEnd(row, col)
    ) {
      return;
    }

    setIsMouseDown(true);
    const newGrid = createNewGrid(grid, row, col);
    onGridChange(newGrid, row, col);
  };

  const handleMouseUp = (row: number, col: number) => {
    if (
      isDisabled ||
      isVisualizationRunningRef.current ||
      checkIfStartOrEnd(row, col)
    ) {
      return;
    }

    setIsMouseDown(false);
  };

  const handleMouseEnter = (row: number, col: number) => {
    if (
      isDisabled ||
      isVisualizationRunningRef.current ||
      checkIfStartOrEnd(row, col)
    ) {
      return;
    }

    if (isMouseDown) {
      const newGrid = createNewGrid(grid, row, col);
      onGridChange(newGrid, row, col);
    }
  };

  return (
    <div
      className={twMerge(
        "flex items-center flex-col justify-center border-sky-300",
        isCompact
          ? "lg:[&>div>div]:h-[15px] lg:[&>div>div]:w-[15px] md:[&>div>div]:h-[14px] md:[&>div>div]:w-[14px] lg:min-h-[585px] lg:w-[735px] md:min-h-[546px] md:w-[686px]"
          : `lg:min-h-[${MAX_ROWS * 17}px] md:min-h-[${
              MAX_ROWS * 15
            }px] xs:min-h-[${MAX_ROWS * 8}px] min-h-[${
              MAX_ROWS * 7
            }px] lg:w-[${MAX_COLS * 17}px] md:w-[${
              MAX_COLS * 15
            }px] xs:w-[${MAX_COLS * 8}px] w-[${MAX_COLS * 7}px]`
      )}
    >
      {grid.map((r, rowIndex) => (
        <div key={rowIndex} className="flex">
          {r.map((tile, tileIndex) => {
            const {
              row,
              col,
              isEnd,
              isStart,
              isPath,
              isTraversed,
              isWall,
              isCurrent,
              isFrontier,
            } = tile;
            return (
              <Tile
                key={tileIndex}
                row={tile.row}
                col={tile.col}
                gridId={gridId}
                isEnd={isEnd}
                isStart={isStart}
                isPath={isPath}
                isCurrent={isCurrent}
                isFrontier={isFrontier}
                isTraversed={isTraversed}
                isWall={isWall}
                handleMouseDown={() => handleMouseDown(row, col)}
                handleMouseUp={() => handleMouseUp(row, col)}
                handleMouseEnter={() => handleMouseEnter(row, col)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
