import { fireEvent, render, screen } from "@testing-library/react";
import { act } from "react";
import { describe, expect, it, vi } from "vitest";
import { AlgorithmExplanationModal } from "../../components/AlgorithmExplanationModal";
import { AlgorithmStatsPanel } from "../../components/AlgorithmStatsPanel";
import {
  ExplainableAlgorithmPanel,
  LearningPanel,
} from "../../components/LearningPanel";
import { bfsStats } from "../fixtures";

describe("algorithm explanation and stats panels", () => {
  it("shows completed stats and metadata", () => {
    render(
      <AlgorithmStatsPanel
        label="Selected algorithm"
        algorithm="BFS"
        stats={bfsStats}
        footer={<p>Footer copy</p>}
      />
    );

    expect(screen.getByText("Selected algorithm")).toBeVisible();
    expect(screen.getByText("Breadth First Search")).toBeVisible();
    expect(screen.getByText("4 tiles")).toBeVisible();
    expect(screen.getByText("3 tiles")).toBeVisible();
    expect(screen.getByText("Reached")).toBeVisible();
    expect(screen.getByText("Footer copy")).toBeVisible();
  });

  it("shows placeholder stats while searching", () => {
    render(
      <AlgorithmStatsPanel
        label="Algorithm"
        algorithm="DFS"
        stats={{
          ...bfsStats,
          algorithm: "DFS",
          guaranteesShortestPath: false,
          targetStatus: "searching",
        }}
      />
    );

    expect(screen.getByText("Searching")).toBeVisible();
    expect(screen.getAllByText("-")).toHaveLength(2);
    expect(screen.getByText("Shortest path: not guaranteed")).toBeVisible();
  });

  it("opens and closes explanation modal", () => {
    vi.useFakeTimers();

    render(
      <ExplainableAlgorithmPanel
        label="Selected algorithm"
        algorithm="DIJKSTRA"
        stats={null}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /how it works/i }));
    expect(screen.getByRole("dialog")).toBeVisible();
    expect(screen.getAllByText("Dijkstra")).toHaveLength(2);

    fireEvent.click(
      screen.getByRole("button", { name: "Close algorithm explanation" })
    );
    act(() => vi.runOnlyPendingTimers());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    vi.useRealTimers();
  });

  it("renders learning panel step messages", () => {
    render(
      <LearningPanel
        algorithm="A_STAR"
        stats={bfsStats}
        stepMessage="Checking nearest frontier"
      />
    );

    expect(screen.getByText("Current step")).toBeVisible();
    expect(screen.getByText("Checking nearest frontier")).toBeVisible();
  });

  it("does not render closed modal and closes open modal on Escape", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { rerender } = render(
      <AlgorithmExplanationModal
        isOpen={false}
        onClose={onClose}
        label="Closed"
        algorithm="BFS"
      />
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <AlgorithmExplanationModal
        isOpen
        onClose={onClose}
        label="Open"
        algorithm="BFS"
      />
    );
    fireEvent.keyDown(window, { key: "Escape" });
    act(() => vi.runOnlyPendingTimers());
    expect(onClose).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });

  it("ignores duplicate close attempts while explanation modal is closing", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    render(
      <AlgorithmExplanationModal
        isOpen
        onClose={onClose}
        label="Open"
        algorithm="BFS"
      />
    );

    const closeButton = screen.getByRole("button", {
      name: "Close algorithm explanation",
    });
    fireEvent.click(closeButton);
    fireEvent.click(closeButton);
    act(() => vi.runOnlyPendingTimers());

    expect(onClose).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
});
