import { GraphEdgeStatus, GraphNodeStatus } from "../../lib/graph/types";
import {
  EDGE_STATUS_STYLES,
  MAX_EDGE_WEIGHT,
  MIN_EDGE_WEIGHT,
} from "./constants";
import { GraphFlowEdge, GraphFlowNode } from "./types";

export const getEdgeWeight = (edge: GraphFlowEdge) => edge.data?.weight ?? 1;

export const clampEdgeWeight = (weight: number) =>
  Math.min(
    MAX_EDGE_WEIGHT,
    Math.max(MIN_EDGE_WEIGHT, Math.round(Number.isFinite(weight) ? weight : 1))
  );

const getEdgeLabel = (weight: number) => `w ${weight}`;

export const getWeightedEdgeProps = (
  status: GraphEdgeStatus,
  weight: number
): Pick<
  GraphFlowEdge,
  | "animated"
  | "data"
  | "label"
  | "labelBgPadding"
  | "labelBgBorderRadius"
  | "labelBgStyle"
  | "labelStyle"
  | "style"
> => ({
  animated: status === "traversed" || status === "path",
  data: { status, weight },
  label: getEdgeLabel(weight),
  labelBgPadding: [8, 4],
  labelBgBorderRadius: 6,
  labelBgStyle: {
    fill: "rgb(var(--color-surface))",
    fillOpacity: 0.92,
  },
  labelStyle: {
    fill: "rgb(var(--color-text))",
    fontSize: 12,
    fontWeight: 800,
  },
  style: EDGE_STATUS_STYLES[status],
});

export const getSpeedMultiplier = (speed: number) => speed;

export const getBaseNodeStatus = (
  nodeId: string,
  startNodeId: string | null,
  targetNodeId: string | null
): GraphNodeStatus => {
  if (nodeId === startNodeId) {
    return "start";
  }

  if (nodeId === targetNodeId) {
    return "target";
  }

  return "default";
};

export const clearNodeRunState = (
  node: GraphFlowNode,
  startNodeId: string | null,
  targetNodeId: string | null
): GraphFlowNode => ({
  ...node,
  data: {
    ...node.data,
    status: getBaseNodeStatus(node.id, startNodeId, targetNodeId),
  },
});

export const clearEdgeRunState = (edge: GraphFlowEdge): GraphFlowEdge => ({
  ...edge,
  ...getWeightedEdgeProps("default", getEdgeWeight(edge)),
});

export const applyFrameToNodes = ({
  nodes,
  currentNodeId,
  visitedNodeIds,
  frontierNodeIds,
  startNodeId,
  targetNodeId,
}: {
  nodes: GraphFlowNode[];
  currentNodeId: string | null;
  visitedNodeIds: string[];
  frontierNodeIds: string[];
  startNodeId: string;
  targetNodeId: string;
}) => {
  const visited = new Set(visitedNodeIds);
  const frontier = new Set(frontierNodeIds);

  return nodes.map((node) => {
    let status = getBaseNodeStatus(node.id, startNodeId, targetNodeId);

    if (visited.has(node.id)) {
      status = "visited";
    }

    if (frontier.has(node.id)) {
      status = "frontier";
    }

    if (node.id === currentNodeId) {
      status = "current";
    }

    if (node.id === startNodeId) {
      status = "start";
    }

    if (node.id === targetNodeId && node.id !== currentNodeId) {
      status = "target";
    }

    return { ...node, data: { ...node.data, status } };
  });
};

export const applyFrameToEdges = ({
  edges,
  traversedEdgeIds,
}: {
  edges: GraphFlowEdge[];
  traversedEdgeIds: string[];
}) => {
  const traversed = new Set(traversedEdgeIds);

  return edges.map((edge) => {
    const status: GraphEdgeStatus = traversed.has(edge.id)
      ? "traversed"
      : "default";

    return {
      ...edge,
      ...getWeightedEdgeProps(status, getEdgeWeight(edge)),
    };
  });
};
