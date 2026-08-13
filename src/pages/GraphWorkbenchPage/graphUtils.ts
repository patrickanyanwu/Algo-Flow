import {
  GraphAlgorithmResult,
  GraphEdgeStatus,
  GraphNodeStatus,
} from "../../lib/graph/types";
import {
  EDGE_STATUS_STYLES,
  MAX_EDGE_WEIGHT,
  MIN_EDGE_WEIGHT,
} from "./constants";
import { GraphAlgorithmStep, GraphFlowEdge, GraphFlowNode } from "./types";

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

const getAlgorithmName = (algorithm: GraphAlgorithmResult["algorithm"]) => {
  switch (algorithm) {
    case "DIJKSTRA":
      return "Dijkstra";
    case "A_STAR":
      return "A*";
    case "GREEDY":
      return "Greedy best-first search";
    case "DFS":
      return "DFS";
    case "BFS":
    default:
      return "BFS";
  }
};

const formatNodeLabel = (
  nodeId: string | null,
  nodeLabelById: Map<string, string>
) => {
  if (!nodeId) {
    return "the graph";
  }

  return nodeLabelById.get(nodeId) ?? nodeId;
};

const formatFrontier = (
  frontierNodeIds: string[],
  nodeLabelById: Map<string, string>
) => {
  if (frontierNodeIds.length === 0) {
    return "The frontier is empty.";
  }

  return `Frontier: ${frontierNodeIds
    .map((nodeId) => formatNodeLabel(nodeId, nodeLabelById))
    .join(", ")}.`;
};

const createSearchMessage = ({
  result,
  currentNodeId,
  visitedNodeIds,
  frontierNodeIds,
  nodeLabelById,
}: {
  result: GraphAlgorithmResult;
  currentNodeId: string | null;
  visitedNodeIds: string[];
  frontierNodeIds: string[];
  nodeLabelById: Map<string, string>;
}) =>
  `${getAlgorithmName(result.algorithm)} is checking ${formatNodeLabel(
    currentNodeId,
    nodeLabelById
  )}. ${visitedNodeIds.length} nodes have been visited. ${formatFrontier(
    frontierNodeIds,
    nodeLabelById
  )}`;

export const buildGraphAlgorithmSteps = (
  result: GraphAlgorithmResult,
  nodeLabels: Record<string, string> = {}
): GraphAlgorithmStep[] => {
  const nodeLabelById = new Map(Object.entries(nodeLabels));
  const steps: GraphAlgorithmStep[] = result.frames.map((frame) => ({
    ...frame,
    pathNodeIds: [],
    pathEdgeIds: [],
    result: null,
    message: createSearchMessage({
      result,
      currentNodeId: frame.currentNodeId,
      visitedNodeIds: frame.visitedNodeIds,
      frontierNodeIds: frame.frontierNodeIds,
      nodeLabelById,
    }),
  }));

  const lastFrame = result.frames[result.frames.length - 1] ?? {
    currentNodeId: null,
    visitedNodeIds: result.visitedNodeIds,
    frontierNodeIds: [],
    traversedEdgeIds: [],
  };

  if (!result.reachedTarget) {
    return steps.concat({
      ...lastFrame,
      currentNodeId: null,
      frontierNodeIds: [],
      pathNodeIds: [],
      pathEdgeIds: [],
      result,
      message:
        "The search is complete, but the target could not be reached from the start.",
    });
  }

  return steps.concat(
    result.pathNodeIds.map((nodeId, index) => ({
      ...lastFrame,
      currentNodeId: nodeId,
      frontierNodeIds: [],
      pathNodeIds: result.pathNodeIds.slice(0, index + 1),
      pathEdgeIds: result.pathEdgeIds.slice(0, index),
      result: index === result.pathNodeIds.length - 1 ? result : null,
      message: `${getAlgorithmName(
        result.algorithm
      )} is tracing the final path through ${formatNodeLabel(
        nodeId,
        nodeLabelById
      )}.`,
    }))
  );
};

export const applyGraphStepToNodes = ({
  nodes,
  step,
  startNodeId,
  targetNodeId,
}: {
  nodes: GraphFlowNode[];
  step: GraphAlgorithmStep;
  startNodeId: string;
  targetNodeId: string;
}) => {
  const pathNodes = new Set(step.pathNodeIds);

  return applyFrameToNodes({
    nodes,
    currentNodeId: step.currentNodeId,
    visitedNodeIds: step.visitedNodeIds,
    frontierNodeIds: step.frontierNodeIds,
    startNodeId,
    targetNodeId,
  }).map((node) => {
    if (!pathNodes.has(node.id)) {
      return node;
    }

    const status: GraphNodeStatus =
      node.id === startNodeId
        ? "start"
        : node.id === targetNodeId
          ? "target"
          : "path";

    return {
      ...node,
      data: {
        ...node.data,
        status,
      },
    };
  });
};

export const applyGraphStepToEdges = ({
  edges,
  step,
}: {
  edges: GraphFlowEdge[];
  step: GraphAlgorithmStep;
}) => {
  const traversedEdges = new Set(step.traversedEdgeIds);
  const pathEdges = new Set(step.pathEdgeIds);

  return edges.map((edge) => {
    const status: GraphEdgeStatus = pathEdges.has(edge.id)
      ? "path"
      : traversedEdges.has(edge.id)
        ? "traversed"
        : "default";

    return {
      ...edge,
      ...getWeightedEdgeProps(status, getEdgeWeight(edge)),
    };
  });
};
