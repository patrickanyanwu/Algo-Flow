import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Grid } from "../../components/Grid";
import { Tile } from "../../components/Tile";
import { createTestGrid, createTile } from "../fixtures";
import { MAX_ROWS } from "../../utils/constants";

describe("grid and tile components", () => {
  it("renders tile ids and calls pointer handlers with row and col", () => {
    const handleMouseDown = vi.fn();
    const handleMouseUp = vi.fn();
    const handleMouseEnter = vi.fn();

    const { container } = render(
      <Tile
        row={0}
        col={1}
        gridId="single"
        isStart={false}
        isEnd={false}
        isTraversed={false}
        isWall={false}
        isPath={false}
        isCurrent={false}
        isFrontier={false}
        handleMouseDown={handleMouseDown}
        handleMouseUp={handleMouseUp}
        handleMouseEnter={handleMouseEnter}
      />
    );

    const tile = container.querySelector("#single-0-1");
    expect(tile).not.toBeNull();
    fireEvent.mouseDown(tile!);
    fireEvent.mouseEnter(tile!);
    fireEvent.mouseUp(tile!);
    expect(handleMouseDown).toHaveBeenCalledWith(0, 1);
    expect(handleMouseEnter).toHaveBeenCalledWith(0, 1);
    expect(handleMouseUp).toHaveBeenCalledWith(0, 1);
  });

  it("toggles walls when dragging over empty grid tiles", () => {
    const onGridChange = vi.fn();
    const runningRef = { current: false };
    const grid = createTestGrid();

    const { container } = render(
      <Grid
        grid={grid}
        gridId="single"
        isVisualizationRunningRef={runningRef}
        onGridChange={onGridChange}
      />
    );

    const emptyTile = container.querySelector("#single-1-0");
    fireEvent.mouseDown(emptyTile!);
    expect(onGridChange).toHaveBeenCalledOnce();
    expect(onGridChange.mock.calls[0][0][1][0].isWall).toBe(true);

    const otherEmptyTile = container.querySelector("#single-0-1");
    fireEvent.mouseEnter(otherEmptyTile!);
    expect(onGridChange).toHaveBeenCalledTimes(2);
  });

  it("does not edit grid while disabled or running", () => {
    const onGridChange = vi.fn();
    const { container, rerender } = render(
      <Grid
        grid={createTestGrid()}
        gridId="single"
        isVisualizationRunningRef={{ current: true }}
        onGridChange={onGridChange}
      />
    );

    fireEvent.mouseDown(container.querySelector("#single-1-0")!);
    expect(onGridChange).not.toHaveBeenCalled();

    rerender(
      <Grid
        grid={createTestGrid()}
        gridId="single"
        isVisualizationRunningRef={{ current: false }}
        onGridChange={onGridChange}
        isDisabled
      />
    );
    fireEvent.mouseDown(container.querySelector("#single-1-0")!);
    expect(onGridChange).not.toHaveBeenCalled();
  });

  it("moves start and end tiles by dragging to empty tiles", () => {
    const onGridChange = vi.fn();
    const { container, rerender } = render(
      <Grid
        grid={createTestGrid()}
        gridId="single"
        isVisualizationRunningRef={{ current: false }}
        onGridChange={onGridChange}
      />
    );

    fireEvent.mouseDown(container.querySelector("#single-0-0")!);
    fireEvent.mouseEnter(container.querySelector("#single-1-0")!);
    expect(onGridChange.mock.calls[0][0][1][0].isStart).toBe(true);

    rerender(
      <Grid
        grid={createTestGrid()}
        gridId="single"
        isVisualizationRunningRef={{ current: false }}
        onGridChange={onGridChange}
      />
    );
    fireEvent.mouseDown(container.querySelector("#single-1-1")!);
    fireEvent.mouseEnter(container.querySelector("#single-0-1")!);
    expect(onGridChange.mock.calls[1][0][0][1].isEnd).toBe(true);
  });

  it("clears drag state on mouse leave and mouse up", () => {
    const onGridChange = vi.fn();
    const { container } = render(
      <Grid
        grid={createTestGrid()}
        gridId="single"
        isVisualizationRunningRef={{ current: false }}
        onGridChange={onGridChange}
      />
    );

    const gridWrapper = container.firstElementChild!;
    fireEvent.mouseDown(container.querySelector("#single-1-0")!);
    fireEvent.mouseLeave(gridWrapper);
    fireEvent.mouseEnter(container.querySelector("#single-0-1")!);
    fireEvent.mouseUp(container.querySelector("#single-0-1")!);
    expect(onGridChange).toHaveBeenCalledOnce();
  });

  it("does not drag special tiles onto another special tile", () => {
    const onGridChange = vi.fn();
    const { container } = render(
      <Grid
        grid={createTestGrid()}
        gridId="single"
        isVisualizationRunningRef={{ current: false }}
        onGridChange={onGridChange}
      />
    );

    fireEvent.mouseDown(container.querySelector("#single-0-0")!);
    fireEvent.mouseEnter(container.querySelector("#single-1-1")!);
    expect(onGridChange).not.toHaveBeenCalled();
  });

  it("renders each tile status style branch", () => {
    const states = [
      { isStart: true },
      { isEnd: true },
      { isWall: true },
      { isCurrent: true },
      { isPath: true },
      { isFrontier: true },
      { isTraversed: true },
      {},
    ];

    const { container } = render(
      <>
        {states.map((state, index) => (
          <Tile
            key={index}
            {...createTile({ row: index, col: 0, ...state })}
            gridId="single"
            handleMouseDown={vi.fn()}
            handleMouseUp={vi.fn()}
            handleMouseEnter={vi.fn()}
          />
        ))}
      </>
    );

    expect(container.querySelectorAll("div[id^='single-']")).toHaveLength(8);
  });

  it("renders bottom-left tile edge borders", () => {
    const { container } = render(
      <Tile
        {...createTile({ row: MAX_ROWS - 1, col: 0 })}
        gridId="single"
        handleMouseDown={vi.fn()}
        handleMouseUp={vi.fn()}
        handleMouseEnter={vi.fn()}
      />
    );

    expect(container.querySelector(`#single-${MAX_ROWS - 1}-0`)).toHaveClass(
      "border-l"
    );
  });
});
