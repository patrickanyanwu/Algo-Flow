import { describe, expect, it } from "vitest";
import {
  applyFrameToEdges,
  applyFrameToNodes,
  clampEdgeWeight,
  clearEdgeRunState,
  clearNodeRunState,
  getBaseNodeStatus,
  getEdgeWeight,
  getSpeedMultiplier,
  getWeightedEdgeProps,
} from "../../../pages/GraphWorkbenchPage/graphUtils";
import { GraphFlowEdge, GraphFlowNode } from "../../../pages/GraphWorkbenchPage/types";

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
});
