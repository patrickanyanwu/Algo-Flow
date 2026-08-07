import { PREVIEW_CELL_STYLES, PREVIEW_GRID } from "./constants";

export function PreviewGrid() {
  return (
    <div className="grid aspect-[1.35] grid-cols-12 gap-1 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-3">
      {PREVIEW_GRID.flatMap((row, rowIndex) =>
        [...row].map((cell, colIndex) => {
          const className = PREVIEW_CELL_STYLES[cell];

          return (
            <span
              key={`${rowIndex}-${colIndex}`}
              className={`rounded-sm border border-[rgb(var(--tile-border))] ${className}`}
            />
          );
        })
      )}
    </div>
  );
}
