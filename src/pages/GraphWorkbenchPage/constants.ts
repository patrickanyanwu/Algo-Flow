import {
  ALGORITHM_METADATA,
  PATHFINDING_ALGORITHMS,
  SPEEDS,
} from "../../utils/constants";
import { AlgorithmMetadata, AlgorithmType } from "../../utils/types";
import {
  GraphEdgeStatus,
  GraphNodeStatus,
} from "../../lib/graph/types";
import { GraphFlowEdge, GraphFlowNode, GraphPreset } from "./types";

export const GRAPH_PATHFINDING_ALGORITHMS = PATHFINDING_ALGORITHMS;
export const GRAPH_SPEEDS = SPEEDS;

export const INITIAL_NODES: GraphFlowNode[] = [
  {
    id: "node-1",
    type: "graphNode",
    position: { x: 80, y: 160 },
    data: { label: "A", status: "start" },
  },
  {
    id: "node-2",
    type: "graphNode",
    position: { x: 290, y: 70 },
    data: { label: "B", status: "default" },
  },
  {
    id: "node-3",
    type: "graphNode",
    position: { x: 300, y: 250 },
    data: { label: "C", status: "default" },
  },
  {
    id: "node-4",
    type: "graphNode",
    position: { x: 525, y: 155 },
    data: { label: "D", status: "target" },
  },
];

export const INITIAL_EDGES: GraphFlowEdge[] = [
  {
    id: "edge-node-1-node-2",
    source: "node-1",
    target: "node-2",
    type: "straight",
    data: { status: "default", weight: 2 },
  },
  {
    id: "edge-node-1-node-3",
    source: "node-1",
    target: "node-3",
    type: "straight",
    data: { status: "default", weight: 5 },
  },
  {
    id: "edge-node-2-node-4",
    source: "node-2",
    target: "node-4",
    type: "straight",
    data: { status: "default", weight: 3 },
  },
  {
    id: "edge-node-3-node-4",
    source: "node-3",
    target: "node-4",
    type: "straight",
    data: { status: "default", weight: 1 },
  },
];

export const ANIMATION_STEP_MS = 460;
export const PATH_STEP_MS = 250;

export const EDGE_STATUS_STYLES: Record<
  GraphEdgeStatus,
  { stroke: string; strokeWidth: number }
> = {
  default: { stroke: "rgb(var(--color-border))", strokeWidth: 2 },
  traversed: { stroke: "rgb(var(--tile-visited))", strokeWidth: 3 },
  path: { stroke: "rgb(var(--tile-path))", strokeWidth: 4 },
};

export const GRAPH_ALGORITHM_METADATA: Record<
  AlgorithmType,
  AlgorithmMetadata
> = {
  ...ALGORITHM_METADATA,
  DIJKSTRA: {
    ...ALGORITHM_METADATA.DIJKSTRA,
    explanation:
      "Dijkstra uses edge weights as traversal costs and expands the lowest-cost known node first. With positive weights, it guarantees the lowest-cost route.",
  },
  A_STAR: {
    ...ALGORITHM_METADATA.A_STAR,
    guaranteesShortestPath: false,
    explanation:
      "A* combines weighted cost so far with a position-based estimate toward the target. It is useful for visual search, but custom weights can make the estimate imperfect.",
  },
  BFS: {
    ...ALGORITHM_METADATA.BFS,
    explanation:
      "BFS explores outward by edge count. It ignores edge weights, so it finds the path with the fewest edges rather than the lowest total cost.",
  },
  DFS: {
    ...ALGORITHM_METADATA.DFS,
    explanation:
      "DFS follows one branch deeply before backtracking. It ignores edge weights and does not guarantee the shortest or lowest-cost route.",
  },
  GREEDY: {
    ...ALGORITHM_METADATA.GREEDY,
    explanation:
      "Greedy best-first search chases the node that appears closest to the target by position. It ignores the cost already paid, so weights may not shape the final route.",
  },
};

export const MIN_EDGE_WEIGHT = 1;
export const MAX_EDGE_WEIGHT = 99;

const createPresetNode = ({
  id,
  label,
  x,
  y,
  status = "default",
}: {
  id: string;
  label: string;
  x: number;
  y: number;
  status?: GraphNodeStatus;
}): GraphFlowNode => ({
  id,
  type: "graphNode",
  position: { x, y },
  data: { label, status },
});

const createPresetEdge = (
  source: string,
  target: string,
  weight: number
): GraphFlowEdge => ({
  id: `preset-edge-${source}-${target}`,
  source,
  target,
  type: "straight",
  data: { status: "default", weight },
});

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: "WEIGHTED_3",
    name: "3 nodes weighted",
    startNodeId: "preset-3-a",
    targetNodeId: "preset-3-c",
    nodes: [
      createPresetNode({
        id: "preset-3-a",
        label: "A",
        x: 80,
        y: 170,
        status: "start",
      }),
      createPresetNode({ id: "preset-3-b", label: "B", x: 315, y: 70 }),
      createPresetNode({
        id: "preset-3-c",
        label: "C",
        x: 550,
        y: 170,
        status: "target",
      }),
    ],
    edges: [
      createPresetEdge("preset-3-a", "preset-3-b", 2),
      createPresetEdge("preset-3-b", "preset-3-c", 3),
      createPresetEdge("preset-3-a", "preset-3-c", 8),
    ],
  },
  {
    id: "WEIGHTED_5",
    name: "5 nodes routes",
    startNodeId: "preset-5-a",
    targetNodeId: "preset-5-e",
    nodes: [
      createPresetNode({
        id: "preset-5-a",
        label: "A",
        x: 60,
        y: 185,
        status: "start",
      }),
      createPresetNode({ id: "preset-5-b", label: "B", x: 245, y: 70 }),
      createPresetNode({ id: "preset-5-c", label: "C", x: 255, y: 285 }),
      createPresetNode({ id: "preset-5-d", label: "D", x: 475, y: 110 }),
      createPresetNode({
        id: "preset-5-e",
        label: "E",
        x: 650,
        y: 210,
        status: "target",
      }),
    ],
    edges: [
      createPresetEdge("preset-5-a", "preset-5-b", 1),
      createPresetEdge("preset-5-a", "preset-5-c", 4),
      createPresetEdge("preset-5-b", "preset-5-d", 6),
      createPresetEdge("preset-5-c", "preset-5-d", 2),
      createPresetEdge("preset-5-c", "preset-5-e", 9),
      createPresetEdge("preset-5-d", "preset-5-e", 3),
    ],
  },
  {
    id: "WEIGHTED_10",
    name: "10 nodes network",
    startNodeId: "preset-10-a",
    targetNodeId: "preset-10-j",
    nodes: [
      createPresetNode({
        id: "preset-10-a",
        label: "A",
        x: 40,
        y: 200,
        status: "start",
      }),
      createPresetNode({ id: "preset-10-b", label: "B", x: 180, y: 70 }),
      createPresetNode({ id: "preset-10-c", label: "C", x: 190, y: 210 }),
      createPresetNode({ id: "preset-10-d", label: "D", x: 185, y: 350 }),
      createPresetNode({ id: "preset-10-e", label: "E", x: 365, y: 95 }),
      createPresetNode({ id: "preset-10-f", label: "F", x: 380, y: 245 }),
      createPresetNode({ id: "preset-10-g", label: "G", x: 390, y: 390 }),
      createPresetNode({ id: "preset-10-h", label: "H", x: 585, y: 130 }),
      createPresetNode({ id: "preset-10-i", label: "I", x: 590, y: 320 }),
      createPresetNode({
        id: "preset-10-j",
        label: "J",
        x: 760,
        y: 230,
        status: "target",
      }),
    ],
    edges: [
      createPresetEdge("preset-10-a", "preset-10-b", 3),
      createPresetEdge("preset-10-a", "preset-10-c", 2),
      createPresetEdge("preset-10-a", "preset-10-d", 7),
      createPresetEdge("preset-10-b", "preset-10-e", 4),
      createPresetEdge("preset-10-c", "preset-10-e", 5),
      createPresetEdge("preset-10-c", "preset-10-f", 2),
      createPresetEdge("preset-10-d", "preset-10-f", 3),
      createPresetEdge("preset-10-d", "preset-10-g", 4),
      createPresetEdge("preset-10-e", "preset-10-h", 6),
      createPresetEdge("preset-10-f", "preset-10-h", 2),
      createPresetEdge("preset-10-f", "preset-10-i", 5),
      createPresetEdge("preset-10-g", "preset-10-i", 1),
      createPresetEdge("preset-10-h", "preset-10-j", 3),
      createPresetEdge("preset-10-i", "preset-10-j", 2),
      createPresetEdge("preset-10-e", "preset-10-j", 12),
    ],
  },
];

export const GRAPH_PRESET_OPTIONS = [
  { name: "Custom graph", value: "CUSTOM" },
  ...GRAPH_PRESETS.map((preset) => ({
    name: preset.name,
    value: preset.id,
  })),
];
