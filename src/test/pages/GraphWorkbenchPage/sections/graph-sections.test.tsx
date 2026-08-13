import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GraphAlgorithmResult } from "../../../../lib/graph/types";
import {
  GraphFlowEdge,
  GraphFlowNode,
} from "../../../../pages/GraphWorkbenchPage/types";
import { GraphCanvasSection } from "../../../../pages/GraphWorkbenchPage/sections/GraphCanvasSection/GraphCanvasSection";
import { GraphControlsSection } from "../../../../pages/GraphWorkbenchPage/sections/GraphControlsSection/GraphControlsSection";
import { GraphNode } from "../../../../pages/GraphWorkbenchPage/sections/GraphCanvasSection/components/GraphNode/GraphNode";
import { GraphSummarySection } from "../../../../pages/GraphWorkbenchPage/sections/GraphSummarySection/GraphSummarySection";
import { GRAPH_ALGORITHM_METADATA } from "../../../../pages/GraphWorkbenchPage/constants";

vi.mock("@xyflow/react", () => ({
  Background: () => <div data-testid="background" />,
  BackgroundVariant: { Dots: "dots" },
  Controls: () => <div data-testid="controls" />,
  MiniMap: () => <div data-testid="minimap" />,
  Handle: ({ type }: { type: string }) => <span data-testid={`handle-${type}`} />,
  Position: { Left: "left", Right: "right" },
  ReactFlow: ({
    children,
    onNodeClick,
    onEdgeClick,
    onPaneClick,
    onConnect,
    onNodesChange,
    onEdgesChange,
  }: {
    children: React.ReactNode;
    onNodeClick: (_event: unknown, node: { id: string }) => void;
    onEdgeClick: (_event: unknown, edge: { id: string }) => void;
    onPaneClick: () => void;
    onConnect: (connection: { source: string; target: string }) => void;
    onNodesChange: (changes: unknown[]) => void;
    onEdgesChange: (changes: unknown[]) => void;
  }) => (
    <div data-testid="react-flow">
      <button type="button" onClick={() => onNodeClick({}, { id: "n1" })}>
        node click
      </button>
      <button type="button" onClick={() => onEdgeClick({}, { id: "e1" })}>
        edge click
      </button>
      <button type="button" onClick={onPaneClick}>
        pane click
      </button>
      <button
        type="button"
        onClick={() => onConnect({ source: "n1", target: "n2" })}
      >
        connect
      </button>
      <button type="button" onClick={() => onNodesChange([])}>
        nodes change
      </button>
      <button type="button" onClick={() => onEdgesChange([])}>
        edges change
      </button>
      {children}
    </div>
  ),
}));

const nodes: GraphFlowNode[] = [
  {
    id: "n1",
    type: "graphNode",
    position: { x: 0, y: 0 },
    data: { label: "A", status: "start" },
  },
];

const edges: GraphFlowEdge[] = [
  {
    id: "e1",
    source: "n1",
    target: "n2",
    type: "straight",
    data: { status: "default", weight: 4 },
  },
];

describe("graph page sections", () => {
  it("renders graph controls and forwards actions", () => {
    const handlers = {
      onCustomPresetSelect: vi.fn(),
      onPresetApply: vi.fn(),
      onAlgorithmChange: vi.fn(),
      onRunModeChange: vi.fn(),
      onSpeedChange: vi.fn(),
      onCreateNode: vi.fn(),
      onRun: vi.fn(),
      onStartStepMode: vi.fn(),
      onPreviousStep: vi.fn(),
      onNextStep: vi.fn(),
      onResetStepMode: vi.fn(),
      onUpdateSpecialNode: vi.fn(),
      onSelectedEdgeWeightChange: vi.fn(),
      onResetRunState: vi.fn(),
      onDeleteSelected: vi.fn(),
      onClearGraph: vi.fn(),
    };

    render(
      <GraphControlsSection
        selectedPresetId="CUSTOM"
        isRunning={false}
        isStepModeActive={false}
        algorithm="BFS"
        runMode="ANIMATE"
        speed={1}
        runDisabled={false}
        stepSession={null}
        selectedNode={nodes[0]}
        selectedEdge={edges[0]}
        selectedElement={{ type: "edge", id: "e1" }}
        {...handlers}
      />
    );

    fireEvent.change(screen.getByLabelText("Preset"), {
      target: { value: "WEIGHTED_3" },
    });
    fireEvent.change(screen.getByLabelText("Algorithm"), {
      target: { value: "DFS" },
    });
    fireEvent.change(screen.getByLabelText("Run Mode"), {
      target: { value: "STEP" },
    });
    fireEvent.change(screen.getByLabelText("Speed"), {
      target: { value: "0.5" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create node/i }));
    fireEvent.click(screen.getByRole("button", { name: /run graph/i }));
    fireEvent.click(screen.getByRole("button", { name: /^start/i }));
    fireEvent.click(screen.getByRole("button", { name: /^target/i }));
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: { value: "9" },
    });
    fireEvent.click(screen.getByRole("button", { name: /reset/i }));
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    fireEvent.click(screen.getByRole("button", { name: /clear graph/i }));

    expect(handlers.onPresetApply).toHaveBeenCalledWith("WEIGHTED_3");
    expect(handlers.onAlgorithmChange).toHaveBeenCalledWith("DFS");
    expect(handlers.onRunModeChange).toHaveBeenCalledWith("STEP");
    expect(handlers.onSpeedChange).toHaveBeenCalledWith(0.5);
    expect(handlers.onCreateNode).toHaveBeenCalledOnce();
    expect(handlers.onRun).toHaveBeenCalledOnce();
    expect(handlers.onUpdateSpecialNode).toHaveBeenCalledWith("start");
    expect(handlers.onUpdateSpecialNode).toHaveBeenCalledWith("target");
    expect(handlers.onSelectedEdgeWeightChange).toHaveBeenCalledWith(9);
    expect(handlers.onResetRunState).toHaveBeenCalledOnce();
    expect(handlers.onDeleteSelected).toHaveBeenCalledOnce();
    expect(handlers.onClearGraph).toHaveBeenCalledOnce();
  });

  it("handles choosing the custom graph preset", () => {
    const onCustomPresetSelect = vi.fn();

    render(
      <GraphControlsSection
        selectedPresetId="WEIGHTED_3"
        isRunning={false}
        isStepModeActive={false}
        algorithm="BFS"
        runMode="ANIMATE"
        speed={1}
        runDisabled={false}
        stepSession={null}
        selectedNode={nodes[0]}
        selectedEdge={edges[0]}
        selectedElement={{ type: "edge", id: "e1" }}
        onCustomPresetSelect={onCustomPresetSelect}
        onPresetApply={vi.fn()}
        onAlgorithmChange={vi.fn()}
        onRunModeChange={vi.fn()}
        onSpeedChange={vi.fn()}
        onCreateNode={vi.fn()}
        onRun={vi.fn()}
        onStartStepMode={vi.fn()}
        onPreviousStep={vi.fn()}
        onNextStep={vi.fn()}
        onResetStepMode={vi.fn()}
        onUpdateSpecialNode={vi.fn()}
        onSelectedEdgeWeightChange={vi.fn()}
        onResetRunState={vi.fn()}
        onDeleteSelected={vi.fn()}
        onClearGraph={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText("Preset"), {
      target: { value: "CUSTOM" },
    });
    expect(onCustomPresetSelect).toHaveBeenCalledOnce();
  });

  it("renders disabled graph controls while running", () => {
    render(
      <GraphControlsSection
        selectedPresetId="CUSTOM"
        isRunning
        isStepModeActive={false}
        algorithm="BFS"
        runMode="ANIMATE"
        speed={1}
        runDisabled
        stepSession={null}
        selectedNode={null}
        selectedEdge={null}
        selectedElement={null}
        onCustomPresetSelect={vi.fn()}
        onPresetApply={vi.fn()}
        onAlgorithmChange={vi.fn()}
        onRunModeChange={vi.fn()}
        onSpeedChange={vi.fn()}
        onCreateNode={vi.fn()}
        onRun={vi.fn()}
        onStartStepMode={vi.fn()}
        onPreviousStep={vi.fn()}
        onNextStep={vi.fn()}
        onResetStepMode={vi.fn()}
        onUpdateSpecialNode={vi.fn()}
        onSelectedEdgeWeightChange={vi.fn()}
        onResetRunState={vi.fn()}
        onDeleteSelected={vi.fn()}
        onClearGraph={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: /run graph/i })).toBeDisabled();
    expect(screen.getByRole("spinbutton")).toBeDisabled();
  });

  it("renders graph step controls and forwards step actions", () => {
    const handlers = {
      onStartStepMode: vi.fn(),
      onPreviousStep: vi.fn(),
      onNextStep: vi.fn(),
      onResetStepMode: vi.fn(),
    };

    const { rerender } = render(
      <GraphControlsSection
        selectedPresetId="CUSTOM"
        isRunning={false}
        isStepModeActive={false}
        algorithm="BFS"
        runMode="STEP"
        speed={1}
        runDisabled={false}
        stepSession={null}
        selectedNode={nodes[0]}
        selectedEdge={edges[0]}
        selectedElement={{ type: "edge", id: "e1" }}
        onCustomPresetSelect={vi.fn()}
        onPresetApply={vi.fn()}
        onAlgorithmChange={vi.fn()}
        onRunModeChange={vi.fn()}
        onSpeedChange={vi.fn()}
        onCreateNode={vi.fn()}
        onRun={vi.fn()}
        onUpdateSpecialNode={vi.fn()}
        onSelectedEdgeWeightChange={vi.fn()}
        onResetRunState={vi.fn()}
        onDeleteSelected={vi.fn()}
        onClearGraph={vi.fn()}
        {...handlers}
      />
    );

    expect(screen.queryByLabelText("Speed")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /start step/i }));
    expect(handlers.onStartStepMode).toHaveBeenCalledOnce();

    rerender(
      <GraphControlsSection
        selectedPresetId="CUSTOM"
        isRunning={false}
        isStepModeActive
        algorithm="BFS"
        runMode="STEP"
        speed={1}
        runDisabled={false}
        stepSession={{
          algorithm: "BFS",
          currentStepIndex: 0,
          steps: [
            {
              currentNodeId: "n1",
              visitedNodeIds: ["n1"],
              frontierNodeIds: ["n2"],
              traversedEdgeIds: ["e1"],
              pathNodeIds: [],
              pathEdgeIds: [],
              result: null,
              message: "Checking A.",
            },
            {
              currentNodeId: "n2",
              visitedNodeIds: ["n1", "n2"],
              frontierNodeIds: [],
              traversedEdgeIds: ["e1"],
              pathNodeIds: ["n1", "n2"],
              pathEdgeIds: ["e1"],
              result: null,
              message: "Tracing B.",
            },
          ],
        }}
        selectedNode={nodes[0]}
        selectedEdge={edges[0]}
        selectedElement={{ type: "edge", id: "e1" }}
        onCustomPresetSelect={vi.fn()}
        onPresetApply={vi.fn()}
        onAlgorithmChange={vi.fn()}
        onRunModeChange={vi.fn()}
        onSpeedChange={vi.fn()}
        onCreateNode={vi.fn()}
        onRun={vi.fn()}
        onUpdateSpecialNode={vi.fn()}
        onSelectedEdgeWeightChange={vi.fn()}
        onResetRunState={vi.fn()}
        onDeleteSelected={vi.fn()}
        onClearGraph={vi.fn()}
        {...handlers}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset step mode" }));

    expect(handlers.onPreviousStep).toHaveBeenCalledOnce();
    expect(handlers.onNextStep).toHaveBeenCalledOnce();
    expect(handlers.onResetStepMode).toHaveBeenCalledOnce();
  });

  it("renders graph canvas and forwards graph events", () => {
    const onSelectedElementChange = vi.fn();
    const onMarkCustomGraph = vi.fn();
    const onConnect = vi.fn();

    render(
      <GraphCanvasSection
        canvasRef={{ current: null }}
        nodes={nodes}
        edges={edges}
        selectedLabel="A"
        isRunning={false}
        onNodesChange={vi.fn()}
        onEdgesChange={vi.fn()}
        onConnect={onConnect}
        onMarkCustomGraph={onMarkCustomGraph}
        onSelectedElementChange={onSelectedElementChange}
      />
    );

    expect(screen.getByText("Selected: A")).toBeVisible();
    fireEvent.click(screen.getByText("node click"));
    fireEvent.click(screen.getByText("edge click"));
    fireEvent.click(screen.getByText("pane click"));
    fireEvent.click(screen.getByText("connect"));
    fireEvent.click(screen.getByText("nodes change"));
    fireEvent.click(screen.getByText("edges change"));

    expect(onSelectedElementChange).toHaveBeenCalledWith({
      type: "node",
      id: "n1",
    });
    expect(onSelectedElementChange).toHaveBeenCalledWith({
      type: "edge",
      id: "e1",
    });
    expect(onSelectedElementChange).toHaveBeenCalledWith(null);
    expect(onConnect).toHaveBeenCalledWith({ source: "n1", target: "n2" });
    expect(onMarkCustomGraph).toHaveBeenCalledTimes(2);
  });

  it("renders graph node handles and selected ring", () => {
    const { rerender } = render(
      <GraphNode
        {...({
          id: "n1",
          type: "graphNode",
          data: nodes[0].data,
          selected: true,
        } as React.ComponentProps<typeof GraphNode>)}
      />
    );

    expect(screen.getByText("A")).toBeVisible();
    expect(screen.getByTestId("handle-target")).toBeVisible();
    expect(screen.getByTestId("handle-source")).toBeVisible();

    rerender(
      <GraphNode
        {...({
          id: "n1",
          type: "graphNode",
          data: nodes[0].data,
          selected: false,
        } as React.ComponentProps<typeof GraphNode>)}
      />
    );
    expect(screen.getByText("A")).toBeVisible();
  });

  it("renders summary states for idle, running, and result", () => {
    const { rerender } = render(
      <GraphSummarySection
        lastResult={null}
        isRunning={false}
        metadata={GRAPH_ALGORITHM_METADATA.BFS}
      />
    );

    expect(screen.getByText("Freeform Graph Workbench")).toBeVisible();

    rerender(
      <GraphSummarySection
        lastResult={null}
        isRunning
        metadata={GRAPH_ALGORITHM_METADATA.BFS}
      />
    );
    expect(screen.getByText("Animating traversal")).toBeVisible();

    rerender(
      <GraphSummarySection
        lastResult={null}
        isRunning={false}
        metadata={GRAPH_ALGORITHM_METADATA.BFS}
        stepSession={{
          algorithm: "BFS",
          currentStepIndex: 0,
          steps: [
            {
              currentNodeId: "a",
              visitedNodeIds: ["a"],
              frontierNodeIds: ["b"],
              traversedEdgeIds: ["e"],
              pathNodeIds: [],
              pathEdgeIds: [],
              result: null,
              message: "Checking A.",
            },
          ],
        }}
        activeStep={{
          currentNodeId: "a",
          visitedNodeIds: ["a"],
          frontierNodeIds: ["b"],
          traversedEdgeIds: ["e"],
          pathNodeIds: [],
          pathEdgeIds: [],
          result: null,
          message: "BFS is checking A.",
        }}
      />
    );
    expect(screen.getByText("Stepping traversal")).toBeVisible();
    expect(screen.getByText("Current step")).toBeVisible();
    expect(screen.getByText("BFS is checking A.")).toBeVisible();
    expect(screen.getByText(/1 nodes visited so far/i)).toBeVisible();

    const result: GraphAlgorithmResult = {
      algorithm: "BFS",
      frames: [],
      visitedNodeIds: ["a", "b"],
      pathNodeIds: ["a", "b"],
      pathEdgeIds: ["e"],
      reachedTarget: true,
      pathCost: 4,
    };

    rerender(
      <GraphSummarySection
        lastResult={result}
        isRunning={false}
        metadata={GRAPH_ALGORITHM_METADATA.BFS}
      />
    );
    expect(screen.getByText("Target reached")).toBeVisible();
    expect(
      screen.getByText("2 nodes visited, 2 nodes in the final path, total cost 4.")
    ).toBeVisible();

    rerender(
      <GraphSummarySection
        lastResult={{ ...result, reachedTarget: false }}
        isRunning={false}
        metadata={GRAPH_ALGORITHM_METADATA.BFS}
      />
    );
    expect(screen.getByText("Target blocked")).toBeVisible();
  });
});
