import { AlgorithmType } from "../../utils/types";
import {
  GraphAlgorithmEdge,
  GraphAlgorithmNode,
  GraphAlgorithmResult,
  GraphAnimationFrame,
} from "./types";

type Neighbor = {
  id: string;
  edgeId: string;
  weight: number;
};

type QueuedNode = {
  id: string;
  priority: number;
  distance: number;
};

const getDistance = (
  current: GraphAlgorithmNode | undefined,
  target: GraphAlgorithmNode | undefined
) => {
  if (!current || !target) {
    return 0;
  }

  return Math.hypot(
    current.position.x - target.position.x,
    current.position.y - target.position.y
  );
};

const buildAdjacency = (
  nodeIds: string[],
  edges: GraphAlgorithmEdge[]
): Map<string, Neighbor[]> => {
  const adjacency = new Map<string, Neighbor[]>();
  nodeIds.forEach((nodeId) => adjacency.set(nodeId, []));

  edges.forEach((edge) => {
    const weight = Number.isFinite(edge.weight) && edge.weight > 0 ? edge.weight : 1;
    adjacency
      .get(edge.source)
      ?.push({ id: edge.target, edgeId: edge.id, weight });
    adjacency
      .get(edge.target)
      ?.push({ id: edge.source, edgeId: edge.id, weight });
  });

  return adjacency;
};

const createFrame = ({
  currentNodeId,
  visited,
  frontier,
  traversedEdges,
}: {
  currentNodeId: string | null;
  visited: Set<string>;
  frontier: string[];
  traversedEdges: Set<string>;
}): GraphAnimationFrame => ({
  currentNodeId,
  visitedNodeIds: Array.from(visited),
  frontierNodeIds: Array.from(new Set(frontier)).filter(
    (nodeId) => !visited.has(nodeId)
  ),
  traversedEdgeIds: Array.from(traversedEdges),
});

const reconstructPath = ({
  startNodeId,
  targetNodeId,
  parent,
  parentEdge,
  reachedTarget,
}: {
  startNodeId: string;
  targetNodeId: string;
  parent: Map<string, string | null>;
  parentEdge: Map<string, string>;
  reachedTarget: boolean;
}) => {
  if (!reachedTarget) {
    return { pathNodeIds: [], pathEdgeIds: [] };
  }

  const pathNodeIds: string[] = [];
  const pathEdgeIds: string[] = [];
  let currentNodeId: string | null = targetNodeId;

  while (currentNodeId) {
    pathNodeIds.unshift(currentNodeId);
    const edgeId = parentEdge.get(currentNodeId);
    if (edgeId) {
      pathEdgeIds.unshift(edgeId);
    }

    currentNodeId = parent.get(currentNodeId) ?? null;
  }

  if (pathNodeIds[0] !== startNodeId) {
    return { pathNodeIds: [], pathEdgeIds: [] };
  }

  return { pathNodeIds, pathEdgeIds };
};

const getSortedOpenSet = (openSet: QueuedNode[]) =>
  [...openSet].sort((a, b) => {
    if (a.priority === b.priority) {
      return a.distance - b.distance;
    }

    return a.priority - b.priority;
  });

export const runGraphAlgorithm = ({
  algorithm,
  nodes,
  edges,
  startNodeId,
  targetNodeId,
}: {
  algorithm: AlgorithmType;
  nodes: GraphAlgorithmNode[];
  edges: GraphAlgorithmEdge[];
  startNodeId: string;
  targetNodeId: string;
}): GraphAlgorithmResult => {
  const nodeIds = nodes.map((node) => node.id);
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const edgeWeightById = new Map(
    edges.map((edge) => [
      edge.id,
      Number.isFinite(edge.weight) && edge.weight > 0 ? edge.weight : 1,
    ])
  );
  const adjacency = buildAdjacency(nodeIds, edges);
  const frames: GraphAnimationFrame[] = [];
  const visited = new Set<string>();
  const discovered = new Set<string>([startNodeId]);
  const parent = new Map<string, string | null>([[startNodeId, null]]);
  const parentEdge = new Map<string, string>();
  const traversedEdges = new Set<string>();
  let reachedTarget = false;

  if (algorithm === "BFS") {
    const queue = [startNodeId];

    while (queue.length > 0) {
      const currentNodeId = queue.shift()!;
      if (visited.has(currentNodeId)) {
        continue;
      }

      visited.add(currentNodeId);

      if (currentNodeId === targetNodeId) {
        reachedTarget = true;
        frames.push(
          createFrame({
            currentNodeId,
            visited,
            frontier: queue,
            traversedEdges,
          })
        );
        break;
      }

      adjacency.get(currentNodeId)?.forEach((neighbor) => {
        if (!discovered.has(neighbor.id)) {
          discovered.add(neighbor.id);
          parent.set(neighbor.id, currentNodeId);
          parentEdge.set(neighbor.id, neighbor.edgeId);
          traversedEdges.add(neighbor.edgeId);
          queue.push(neighbor.id);
        }
      });

      frames.push(
        createFrame({
          currentNodeId,
          visited,
          frontier: queue,
          traversedEdges,
        })
      );
    }
  } else if (algorithm === "DFS") {
    const stack = [startNodeId];

    while (stack.length > 0) {
      const currentNodeId = stack.pop()!;
      if (visited.has(currentNodeId)) {
        continue;
      }

      visited.add(currentNodeId);

      if (currentNodeId === targetNodeId) {
        reachedTarget = true;
        frames.push(
          createFrame({
            currentNodeId,
            visited,
            frontier: stack,
            traversedEdges,
          })
        );
        break;
      }

      [...(adjacency.get(currentNodeId) ?? [])].reverse().forEach((neighbor) => {
        if (!discovered.has(neighbor.id)) {
          discovered.add(neighbor.id);
          parent.set(neighbor.id, currentNodeId);
          parentEdge.set(neighbor.id, neighbor.edgeId);
          traversedEdges.add(neighbor.edgeId);
          stack.push(neighbor.id);
        }
      });

      frames.push(
        createFrame({
          currentNodeId,
          visited,
          frontier: stack,
          traversedEdges,
        })
      );
    }
  } else {
    const distance = new Map<string, number>(
      nodeIds.map((nodeId) => [nodeId, Infinity])
    );
    const openSet: QueuedNode[] = [
      { id: startNodeId, priority: 0, distance: 0 },
    ];
    distance.set(startNodeId, 0);

    while (openSet.length > 0) {
      const sortedOpenSet = getSortedOpenSet(openSet);
      const current = sortedOpenSet[0];
      const currentIndex = openSet.findIndex(
        (queued) =>
          queued.id === current.id &&
          queued.priority === current.priority &&
          queued.distance === current.distance
      );
      openSet.splice(currentIndex, 1);

      if (visited.has(current.id)) {
        continue;
      }

      visited.add(current.id);

      if (current.id === targetNodeId) {
        reachedTarget = true;
        frames.push(
          createFrame({
            currentNodeId: current.id,
            visited,
            frontier: openSet.map((queued) => queued.id),
            traversedEdges,
          })
        );
        break;
      }

      adjacency.get(current.id)?.forEach((neighbor) => {
        if (visited.has(neighbor.id)) {
          return;
        }

        const nextDistance =
          (distance.get(current.id) ?? Infinity) + neighbor.weight;
        if (nextDistance >= (distance.get(neighbor.id) ?? Infinity)) {
          return;
        }

        distance.set(neighbor.id, nextDistance);
        parent.set(neighbor.id, current.id);
        parentEdge.set(neighbor.id, neighbor.edgeId);
        traversedEdges.add(neighbor.edgeId);

        const heuristic = getDistance(
          nodeById.get(neighbor.id),
          nodeById.get(targetNodeId)
        );
        const priority =
          algorithm === "GREEDY"
            ? heuristic
            : algorithm === "A_STAR"
              ? nextDistance + heuristic
              : nextDistance;

        openSet.push({
          id: neighbor.id,
          priority,
          distance: nextDistance,
        });
      });

      frames.push(
        createFrame({
          currentNodeId: current.id,
          visited,
          frontier: openSet.map((queued) => queued.id),
          traversedEdges,
        })
      );
    }
  }

  const { pathNodeIds, pathEdgeIds } = reconstructPath({
    startNodeId,
    targetNodeId,
    parent,
    parentEdge,
    reachedTarget,
  });

  return {
    algorithm,
    frames,
    pathNodeIds,
    pathEdgeIds,
    pathCost: pathEdgeIds.reduce(
      (total, edgeId) => total + (edgeWeightById.get(edgeId) ?? 1),
      0
    ),
    visitedNodeIds: Array.from(visited),
    reachedTarget,
  };
};
