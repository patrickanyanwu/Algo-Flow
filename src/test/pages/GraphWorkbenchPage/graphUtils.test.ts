import { describe, expect, it } from "vitest";
import {
  applyGraphStepToEdges,
  applyGraphStepToNodes,
  applyFrameToEdges,
  applyFrameToNodes,
  buildGraphAlgorithmSteps,
  clampEdgeWeight,
  clearEdgeRunState,
  clearNodeRunState,
  getBaseNodeStatus,
  getEdgeWeight,
  getSpeedMultiplier,
  getWeightedEdgeProps,
} from "../../../pages/GraphWorkbenchPage/graphUtils";
import { GraphFlowEdge, GraphFlowNode } from "../../../pages/GraphWorkbenchPage/types";
import { GraphAlgorithmResult } from "../../../lib/graph/types";

const node = (
  id: string,
  status: GraphFlowNode["data"]["status"] = "default"
): GraphFlowNode => ({
  id,
  type: "graphNode",
  position: { x: 0, y: 0 },
  data: { label: id, status },
});

const edge = (
  id: string,
  source = "a",
  target = "b",
  weight = 2
): GraphFlowEdge => ({
  id,
  source,
  target,
  type: "straight",
  data: { status: "default", weight },
});

describe("graphUtils", () => {
  it("reads, clamps, and labels edge weights", () => {
    expect(getEdgeWeight(edge("e1", "a", "b", 7))).toBe(7);
    expect(getEdgeWeight({ ...edge("e2"), data: undefined })).toBe(1);
    expect(clampEdgeWeight(0)).toBe(1);
    expect(clampEdgeWeight(1000)).toBe(99);
    expect(clampEdgeWeight(Number.NaN)).toBe(1);
    expect(getWeightedEdgeProps("path", 5)).toMatchObject({
      animated: true,
      data: { status: "path", weight: 5 },
      label: "w 5",
    });
  });

  it("clears node and edge run state to start, target, and defaults", () => {
    expect(getBaseNodeStatus("a", "a", "c")).toBe("start");
    expect(getBaseNodeStatus("c", "a", "c")).toBe("target");
    expect(getBaseNodeStatus("b", "a", "c")).toBe("default");
    expect(clearNodeRunState(node("a", "visited"), "a", "c").data.status).toBe(
      "start"
    );
    expect(clearEdgeRunState({ ...edge("e"), data: { status: "path", weight: 4 } }).data?.status).toBe(
      "default"
    );
  });

  it("applies animation frames to nodes and edges", () => {
    const framedNodes = applyFrameToNodes({
      nodes: [node("a"), node("b"), node("c"), node("d")],
      currentNodeId: "c",
      visitedNodeIds: ["b"],
      frontierNodeIds: ["d"],
      startNodeId: "a",
      targetNodeId: "c",
    });

    expect(framedNodes.map((item) => item.data.status)).toEqual([
      "start",
      "visited",
      "current",
      "frontier",
    ]);

    const framedEdges = applyFrameToEdges({
      edges: [edge("e1"), edge("e2")],
      traversedEdgeIds: ["e2"],
    });
    expect(framedEdges[0].data?.status).toBe("default");
    expect(framedEdges[1].data?.status).toBe("traversed");
    expect(getSpeedMultiplier(0.5)).toBe(0.5);
  });

  it("builds and applies graph path steps", () => {
    const result: GraphAlgorithmResult = {
      algorithm: "BFS",
      frames: [
        {
          currentNodeId: "a",
          visitedNodeIds: ["a"],
          frontierNodeIds: ["b"],
          traversedEdgeIds: ["ab"],
        },
      ],
      pathNodeIds: ["a", "b", "c"],
      pathEdgeIds: ["ab", "bc"],
      pathCost: 3,
      visitedNodeIds: ["a", "b", "c"],
      reachedTarget: true,
    };
    const steps = buildGraphAlgorithmSteps(result, {
      a: "A",
      b: "B",
      c: "C",
    });

    expect(steps).toHaveLength(4);
    expect(steps[0]).toMatchObject({
      currentNodeId: "a",
      pathNodeIds: [],
      result: null,
      message: "BFS is checking A. 1 nodes have been visited. Frontier: B.",
    });
    expect(steps[3]).toMatchObject({
      currentNodeId: "c",
      pathNodeIds: ["a", "b", "c"],
      pathEdgeIds: ["ab", "bc"],
      result,
      message: "BFS is tracing the final path through C.",
    });

    const steppedNodes = applyGraphStepToNodes({
      nodes: [node("a"), node("b"), node("c")],
      step: steps[3],
      startNodeId: "a",
      targetNodeId: "c",
    });
    expect(steppedNodes.map((item) => item.data.status)).toEqual([
      "start",
      "path",
      "target",
    ]);

    const steppedEdges = applyGraphStepToEdges({
      edges: [edge("ab"), edge("bc")],
      step: steps[3],
    });
    expect(steppedEdges.map((item) => item.data?.status)).toEqual([
      "path",
      "path",
    ]);
  });

  it("adds a final blocked step without path highlights", () => {
    const result: GraphAlgorithmResult = {
      algorithm: "DFS",
      frames: [
        {
          currentNodeId: "a",
          visitedNodeIds: ["a"],
          frontierNodeIds: [],
          traversedEdgeIds: [],
        },
      ],
      pathNodeIds: [],
      pathEdgeIds: [],
      pathCost: 0,
      visitedNodeIds: ["a"],
      reachedTarget: false,
    };

    const steps = buildGraphAlgorithmSteps(result);
    expect(steps[steps.length - 1]).toMatchObject({
      currentNodeId: null,
      frontierNodeIds: [],
      pathNodeIds: [],
      pathEdgeIds: [],
      result,
      message:
        "The search is complete, but the target could not be reached from the start.",
    });
  });
});
