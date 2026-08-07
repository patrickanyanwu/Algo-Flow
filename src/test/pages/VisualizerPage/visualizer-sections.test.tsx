import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createTestGrid, bfsStats } from "../../fixtures";
import { AlgorithmType, StepSession } from "../../../utils/types";
import { ComparisonVisualizerSection } from "../../../pages/VisualizerPage/sections/ComparisonVisualizerSection/ComparisonVisualizerSection";
import { SingleVisualizerSection } from "../../../pages/VisualizerPage/sections/SingleVisualizerSection/SingleVisualizerSection";

const pathfindingState = {
  algorithm: "BFS" as AlgorithmType,
  comparisonAlgorithm: "A_STAR" as AlgorithmType,
  grid: createTestGrid(),
  comparisonGridA: createTestGrid(),
  comparisonGridB: createTestGrid(),
  comparisonStatsA: bfsStats,
  comparisonStatsB: { ...bfsStats, algorithm: "A_STAR" as AlgorithmType },
  singleStats: bfsStats,
  stepSession: null as StepSession | null,
};

vi.mock("../../../hooks/usePathfinding", () => ({
  usePathfinding: () => pathfindingState,
}));

describe("visualizer page sections", () => {
  it("renders single visualizer with learning panel and grid", () => {
    const onGridChange = vi.fn();

    const { container } = render(
      <SingleVisualizerSection
        isVisualizationRunningRef={{ current: false }}
        onGridChange={onGridChange}
      />
    );

    expect(screen.getByText("Pathfinding Workbench")).toBeVisible();
    expect(screen.getByText("Selected algorithm")).toBeVisible();

    fireEvent.mouseDown(container.querySelector("#single-1-0")!);
    expect(onGridChange).toHaveBeenCalledOnce();
  });

  it("renders step message and disables single grid during step mode", () => {
    pathfindingState.stepSession = {
      algorithm: "BFS",
      currentStepIndex: 0,
      steps: [
        {
          currentTile: null,
          visitedTiles: [],
          frontierTiles: [],
          pathTiles: [],
          phase: "searching",
          message: "Step detail",
        },
      ],
    };
    const onGridChange = vi.fn();

    const { container } = render(
      <SingleVisualizerSection
        isVisualizationRunningRef={{ current: false }}
        onGridChange={onGridChange}
      />
    );

    expect(screen.getByText("Step detail")).toBeVisible();
    fireEvent.mouseDown(container.querySelector("#single-1-0")!);
    expect(onGridChange).not.toHaveBeenCalled();
    pathfindingState.stepSession = null;
  });

  it("renders comparison grids and labels", () => {
    const onGridChange = vi.fn();

    render(
      <ComparisonVisualizerSection
        isVisualizationRunningRef={{ current: false }}
        onGridChange={onGridChange}
      />
    );

    expect(screen.getByText("Algorithm A")).toBeVisible();
    expect(screen.getByText("Algorithm B")).toBeVisible();
    expect(screen.getByText("A-Star")).toBeVisible();
  });
});
