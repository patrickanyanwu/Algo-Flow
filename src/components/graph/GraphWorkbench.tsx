import {
  Background,
  BackgroundVariant,
  Connection,
  Controls,
  Edge,
  MiniMap,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
  Handle,
} from "@xyflow/react";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  BsArrowCounterclockwise,
  BsBullseye,
  BsDiagram3,
  BsNodePlus,
  BsPlayFill,
  BsSignpost2,
  BsTrash,
} from "react-icons/bs";
import { SiteNav } from "../SiteNav";
import { Select } from "../Select";
import { Button, Panel } from "../ui";
import {
  ALGORITHM_METADATA,
  PATHFINDING_ALGORITHMS,
  SPEEDS,
} from "../../utils/constants";
import { AlgorithmMetadata, AlgorithmType, SpeedType } from "../../utils/types";
import { runGraphAlgorithm } from "../../lib/graph/runGraphAlgorithm";
import {
  GraphAlgorithmResult,
  GraphEdgeData,
  GraphEdgeStatus,
  GraphNodeData,
  GraphNodeStatus,
} from "../../lib/graph/types";

type GraphFlowNode = Node<GraphNodeData, "graphNode">;
type GraphFlowEdge = Edge<GraphEdgeData>;

type SelectedElement =
  | { type: "node"; id: string }
  | { type: "edge"; id: string }
  | null;

type GraphPresetId = "WEIGHTED_3" | "WEIGHTED_5" | "WEIGHTED_10";

type GraphPreset = {
  id: GraphPresetId;
  name: string;
  startNodeId: string;
  targetNodeId: string;
  nodes: GraphFlowNode[];
  edges: GraphFlowEdge[];
};

const INITIAL_NODES: GraphFlowNode[] = [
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

const INITIAL_EDGES: GraphFlowEdge[] = [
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

const ANIMATION_STEP_MS = 460;
const PATH_STEP_MS = 250;

const nodeStatusClasses: Record<GraphNodeStatus, string> = {
  default:
    "border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] text-[rgb(var(--color-text))]",
  start:
    "border-[rgb(var(--tile-start))] bg-[rgb(var(--tile-start))] text-white shadow-green-950/20",
  target:
    "border-[rgb(var(--tile-target))] bg-[rgb(var(--tile-target))] text-white shadow-red-950/20",
  current:
    "border-[rgb(var(--tile-current))] bg-[rgb(var(--tile-current))] text-slate-950 shadow-yellow-950/20",
  frontier:
    "border-[rgb(var(--tile-frontier))] bg-[rgb(var(--tile-frontier))] text-white shadow-violet-950/20",
  visited:
    "border-[rgb(var(--tile-visited))] bg-[rgb(var(--tile-visited))] text-white shadow-cyan-950/20",
  path:
    "border-[rgb(var(--tile-path))] bg-[rgb(var(--tile-path))] text-white shadow-green-950/20",
};

const edgeStatusStyles: Record<
  GraphEdgeStatus,
  { stroke: string; strokeWidth: number }
> = {
  default: { stroke: "rgb(var(--color-border))", strokeWidth: 2 },
  traversed: { stroke: "rgb(var(--tile-visited))", strokeWidth: 3 },
  path: { stroke: "rgb(var(--tile-path))", strokeWidth: 4 },
};

const GRAPH_ALGORITHM_METADATA: Record<AlgorithmType, AlgorithmMetadata> = {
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

const MIN_EDGE_WEIGHT = 1;
const MAX_EDGE_WEIGHT = 99;

const getEdgeWeight = (edge: GraphFlowEdge) => edge.data?.weight ?? 1;

const clampEdgeWeight = (weight: number) =>
  Math.min(
    MAX_EDGE_WEIGHT,
    Math.max(MIN_EDGE_WEIGHT, Math.round(Number.isFinite(weight) ? weight : 1))
  );

const getEdgeLabel = (weight: number) => `w ${weight}`;

const getWeightedEdgeProps = (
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
  style: edgeStatusStyles[status],
});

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
  ...getWeightedEdgeProps("default", weight),
});

const GRAPH_PRESETS: GraphPreset[] = [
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

const GRAPH_PRESET_OPTIONS = [
  { name: "Custom graph", value: "CUSTOM" },
  ...GRAPH_PRESETS.map((preset) => ({
    name: preset.name,
    value: preset.id,
  })),
];

function GraphNode({ data, selected }: NodeProps<GraphFlowNode>) {
  return (
    <div
      className={`graph-node grid h-14 w-14 place-items-center rounded-full border-2 text-base font-extrabold shadow-lg transition ${nodeStatusClasses[data.status]} ${
        selected ? "ring-4 ring-[rgb(var(--color-accent))]/35" : ""
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="graph-handle"
      />
      <span>{data.label}</span>
      <Handle
        type="source"
        position={Position.Right}
        className="graph-handle"
      />
    </div>
  );
}

const nodeTypes = {
  graphNode: GraphNode,
};

const getSpeedMultiplier = (speed: SpeedType) => speed;

const getBaseNodeStatus = (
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

const clearNodeRunState = (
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

const clearEdgeRunState = (edge: GraphFlowEdge): GraphFlowEdge => ({
  ...edge,
  ...getWeightedEdgeProps("default", getEdgeWeight(edge)),
});

const applyFrameToNodes = ({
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

const applyFrameToEdges = ({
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

function GraphWorkbenchInner() {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    INITIAL_EDGES.map(clearEdgeRunState)
  );
  const [algorithm, setAlgorithm] = useState<AlgorithmType>("BFS");
  const [speed, setSpeed] = useState<SpeedType>(1);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("CUSTOM");
  const [selectedElement, setSelectedElement] = useState<SelectedElement>(null);
  const [startNodeId, setStartNodeId] = useState<string | null>("node-1");
  const [targetNodeId, setTargetNodeId] = useState<string | null>("node-4");
  const [isRunning, setIsRunning] = useState(false);
  const [lastResult, setLastResult] = useState<GraphAlgorithmResult | null>(
    null
  );
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const nodeCounterRef = useRef(INITIAL_NODES.length + 1);
  const timeoutsRef = useRef<number[]>([]);
  const { fitView, screenToFlowPosition } = useReactFlow();

  const selectedNode = useMemo(() => {
    if (selectedElement?.type !== "node") {
      return null;
    }

    return nodes.find((node) => node.id === selectedElement.id) ?? null;
  }, [nodes, selectedElement]);

  const selectedEdge = useMemo(() => {
    if (selectedElement?.type !== "edge") {
      return null;
    }

    return edges.find((edge) => edge.id === selectedElement.id) ?? null;
  }, [edges, selectedElement]);

  const clearAnimationTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    timeoutsRef.current = [];
  }, []);

  const markCustomGraph = useCallback(() => {
    setSelectedPresetId("CUSTOM");
  }, []);

  const resetRunState = useCallback(() => {
    clearAnimationTimeouts();
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        clearNodeRunState(node, startNodeId, targetNodeId)
      )
    );
    setEdges((currentEdges) => currentEdges.map(clearEdgeRunState));
    setLastResult(null);
    setIsRunning(false);
  }, [clearAnimationTimeouts, setEdges, setNodes, startNodeId, targetNodeId]);

  const updateSpecialNode = useCallback(
    (nextType: "start" | "target") => {
      if (!selectedNode || isRunning) {
        return;
      }

      const nextStartNodeId =
        nextType === "start" ? selectedNode.id : startNodeId;
      const nextTargetNodeId =
        nextType === "target" ? selectedNode.id : targetNodeId;

      if (nextStartNodeId === nextTargetNodeId) {
        return;
      }

      setStartNodeId(nextStartNodeId);
      setTargetNodeId(nextTargetNodeId);
      setLastResult(null);
      markCustomGraph();
      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          clearNodeRunState(node, nextStartNodeId, nextTargetNodeId)
        )
      );
      setEdges((currentEdges) => currentEdges.map(clearEdgeRunState));
    },
    [
      isRunning,
      markCustomGraph,
      selectedNode,
      setEdges,
      setNodes,
      startNodeId,
      targetNodeId,
    ]
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target || isRunning) {
        return;
      }

      if (connection.source === connection.target) {
        return;
      }

      const edgeExists = edges.some(
        (edge) =>
          (edge.source === connection.source &&
            edge.target === connection.target) ||
          (edge.source === connection.target && edge.target === connection.source)
      );

      if (edgeExists) {
        return;
      }

      const nextEdge: GraphFlowEdge = {
        id: `edge-${connection.source}-${connection.target}-${Date.now()}`,
        source: connection.source,
        target: connection.target,
        type: "straight",
        ...getWeightedEdgeProps("default", 1),
      };

      setEdges((currentEdges) => addEdge(nextEdge, currentEdges));
      setLastResult(null);
      markCustomGraph();
    },
    [edges, isRunning, markCustomGraph, setEdges]
  );

  const handleSelectedEdgeWeightChange = (weight: number) => {
    if (!selectedEdge || isRunning) {
      return;
    }

    const nextWeight = clampEdgeWeight(weight);
    setEdges((currentEdges) =>
      currentEdges.map((edge) => {
        if (edge.id !== selectedEdge.id) {
          return edge;
        }

        return {
          ...edge,
          ...getWeightedEdgeProps(edge.data?.status ?? "default", nextWeight),
        };
      })
    );
    setLastResult(null);
    markCustomGraph();
  };

  const applyGraphPreset = (presetId: GraphPresetId) => {
    if (isRunning) {
      return;
    }

    const preset = GRAPH_PRESETS.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }

    clearAnimationTimeouts();
    setNodes(
      preset.nodes.map((node) => ({
        ...node,
        data: { ...node.data },
        position: { ...node.position },
      }))
    );
    setEdges(
      preset.edges.map((edge) => ({
        ...edge,
        ...getWeightedEdgeProps(edge.data?.status ?? "default", getEdgeWeight(edge)),
      }))
    );
    setStartNodeId(preset.startNodeId);
    setTargetNodeId(preset.targetNodeId);
    setSelectedElement(null);
    setLastResult(null);
    setIsRunning(false);
    setSelectedPresetId(preset.id);
    nodeCounterRef.current = 1;
    window.setTimeout(() => fitView({ padding: 0.2, duration: 220 }), 0);
  };

  const handleCreateNode = useCallback(
    () => {
      if (isRunning) {
        return;
      }

      const canvasRect = canvasRef.current?.getBoundingClientRect();
      const position = screenToFlowPosition({
        x: (canvasRect?.left ?? 0) + (canvasRect?.width ?? window.innerWidth) / 2,
        y:
          (canvasRect?.top ?? 0) +
          (canvasRect?.height ?? window.innerHeight) / 2,
      });
      const nextNodeNumber = nodeCounterRef.current++;
      const nextNode: GraphFlowNode = {
        id: `node-${nextNodeNumber}`,
        type: "graphNode",
        position,
        data: {
          label: String.fromCharCode(64 + ((nextNodeNumber - 1) % 26) + 1),
          status: "default",
        },
      };

      setNodes((currentNodes) => currentNodes.concat(nextNode));
      setSelectedElement({ type: "node", id: nextNode.id });
      setLastResult(null);
      markCustomGraph();
    },
    [isRunning, markCustomGraph, screenToFlowPosition, setNodes]
  );

  const handleDeleteSelected = () => {
    if (!selectedElement || isRunning) {
      return;
    }

    if (selectedElement.type === "node") {
      const deletedNodeId = selectedElement.id;
      setNodes((currentNodes) =>
        currentNodes.filter((node) => node.id !== deletedNodeId)
      );
      setEdges((currentEdges) =>
        currentEdges.filter(
          (edge) =>
            edge.source !== deletedNodeId && edge.target !== deletedNodeId
        )
      );

      if (startNodeId === deletedNodeId) {
        setStartNodeId(null);
      }

      if (targetNodeId === deletedNodeId) {
        setTargetNodeId(null);
      }
    } else {
      setEdges((currentEdges) =>
        currentEdges.filter((edge) => edge.id !== selectedElement.id)
      );
    }

    setSelectedElement(null);
    setLastResult(null);
    markCustomGraph();
  };

  const handleClearGraph = () => {
    if (isRunning) {
      return;
    }

    clearAnimationTimeouts();
    setNodes([]);
    setEdges([]);
    setSelectedElement(null);
    setStartNodeId(null);
    setTargetNodeId(null);
    setLastResult(null);
    markCustomGraph();
  };

  const handleRun = () => {
    if (isRunning) {
      return;
    }

    if (!startNodeId || !targetNodeId || nodes.length === 0) {
      return;
    }

    clearAnimationTimeouts();
    setIsRunning(true);
    setLastResult(null);

    const cleanNodes = nodes.map((node) =>
      clearNodeRunState(node, startNodeId, targetNodeId)
    );
    const cleanEdges = edges.map(clearEdgeRunState);
    setNodes(cleanNodes);
    setEdges(cleanEdges);

    const result = runGraphAlgorithm({
      algorithm,
      nodes: cleanNodes.map((node) => ({
        id: node.id,
        position: node.position,
      })),
      edges: cleanEdges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        weight: getEdgeWeight(edge),
      })),
      startNodeId,
      targetNodeId,
    });

    const speedMultiplier = getSpeedMultiplier(speed);

    result.frames.forEach((frame, frameIndex) => {
      const timeoutId = window.setTimeout(() => {
        setNodes((currentNodes) =>
          applyFrameToNodes({
            nodes: currentNodes,
            currentNodeId: frame.currentNodeId,
            visitedNodeIds: frame.visitedNodeIds,
            frontierNodeIds: frame.frontierNodeIds,
            startNodeId,
            targetNodeId,
          })
        );
        setEdges((currentEdges) =>
          applyFrameToEdges({
            edges: currentEdges,
            traversedEdgeIds: frame.traversedEdgeIds,
          })
        );
      }, frameIndex * ANIMATION_STEP_MS * speedMultiplier);

      timeoutsRef.current.push(timeoutId);
    });

    const pathStartDelay =
      result.frames.length * ANIMATION_STEP_MS * speedMultiplier;

    const pathTimeoutId = window.setTimeout(() => {
      const pathNodes = new Set(result.pathNodeIds);
      const pathEdges = new Set(result.pathEdgeIds);

      setNodes((currentNodes) =>
        currentNodes.map((node) => {
          const baseStatus = getBaseNodeStatus(
            node.id,
            startNodeId,
            targetNodeId
          );
          const status = pathNodes.has(node.id) ? "path" : baseStatus;

          return {
            ...node,
            data: {
              ...node.data,
              status:
                node.id === startNodeId
                  ? "start"
                  : node.id === targetNodeId
                    ? "target"
                    : status,
            },
          };
        })
      );
      setEdges((currentEdges) =>
        currentEdges.map((edge) => {
          const status: GraphEdgeStatus = pathEdges.has(edge.id)
            ? "path"
            : edge.data?.status === "traversed"
              ? "traversed"
              : "default";

          return {
            ...edge,
            ...getWeightedEdgeProps(status, getEdgeWeight(edge)),
          };
        })
      );
      setLastResult(result);
      setIsRunning(false);
    }, pathStartDelay + PATH_STEP_MS * speedMultiplier);

    timeoutsRef.current.push(pathTimeoutId);
  };

  const runDisabled =
    isRunning || !startNodeId || !targetNodeId || startNodeId === targetNodeId;
  const selectedLabel =
    selectedElement?.type === "node"
      ? nodes.find((node) => node.id === selectedElement.id)?.data.label
      : selectedElement?.type === "edge"
        ? `edge, weight ${selectedEdge ? getEdgeWeight(selectedEdge) : 1}`
        : "nothing";
  const metadata = GRAPH_ALGORITHM_METADATA[algorithm];

  return (
    <main className="min-h-dvh overflow-hidden bg-[rgb(var(--color-app))] text-[rgb(var(--color-text))]">
      <SiteNav />
      <div className="grid min-h-[calc(100dvh-4rem)] gap-4 p-3 lg:grid-cols-[19rem_minmax(0,1fr)] lg:p-4">
        <aside className="app-surface z-20 rounded-lg border p-3 shadow-sm shadow-slate-950/5 lg:h-[calc(100dvh-5.5rem)] lg:overflow-y-auto lg:p-4">
          <div className="grid gap-3">
            <Select
              label="Preset"
              value={selectedPresetId}
              options={GRAPH_PRESET_OPTIONS}
              isDisabled={isRunning}
              onChange={(event) => {
                  const nextPresetId = event.target.value;
                  if (nextPresetId === "CUSTOM") {
                    setSelectedPresetId("CUSTOM");
                    return;
                  }

                  applyGraphPreset(nextPresetId as GraphPresetId);
              }}
            />

            <Select
              label="Algorithm"
              value={algorithm}
              options={PATHFINDING_ALGORITHMS}
              isDisabled={isRunning}
              onChange={(event) => {
                  resetRunState();
                  setAlgorithm(event.target.value as AlgorithmType);
              }}
            />

            <Select
              label="Speed"
              value={speed}
              options={SPEEDS}
              isDisabled={isRunning}
              onChange={(event) =>
                setSpeed(Number(event.target.value) as SpeedType)
              }
            />

            <Button
              type="button"
              variant="secondary"
              disabled={isRunning}
              onClick={handleCreateNode}
              className="justify-start"
            >
              <BsNodePlus className="h-4 w-4" />
              Create Node
            </Button>

            <Button
              type="button"
              variant="primary"
              disabled={runDisabled}
              onClick={handleRun}
              className="rounded-full"
            >
              <BsPlayFill className="h-5 w-5" />
              Run Graph
            </Button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                disabled={!selectedNode || isRunning}
                onClick={() => updateSpecialNode("start")}
              >
                <BsSignpost2 className="h-4 w-4" />
                Start
              </Button>
              <Button
                type="button"
                disabled={!selectedNode || isRunning}
                onClick={() => updateSpecialNode("target")}
              >
                <BsBullseye className="h-4 w-4" />
                Target
              </Button>
            </div>

            <label className="grid gap-1 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-3">
              <span className="app-subtle text-xs font-semibold uppercase">
                Edge Weight
              </span>
              <input
                type="number"
                min={MIN_EDGE_WEIGHT}
                max={MAX_EDGE_WEIGHT}
                step={1}
                value={selectedEdge ? getEdgeWeight(selectedEdge) : 1}
                disabled={!selectedEdge || isRunning}
                onChange={(event) =>
                  handleSelectedEdgeWeightChange(event.currentTarget.valueAsNumber)
                }
                className="min-h-11 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] px-3 py-2 text-sm font-bold text-[rgb(var(--color-text))] outline-none transition focus:border-[rgb(var(--color-accent))] focus:ring-2 focus:ring-[rgb(var(--color-accent))]/25 disabled:pointer-events-none disabled:opacity-50"
              />
              <span className="app-muted text-xs leading-5">
                Select an edge to edit its traversal cost.
              </span>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <Button type="button" disabled={isRunning} onClick={resetRunState}>
                <BsArrowCounterclockwise className="h-4 w-4" />
                Reset
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={!selectedElement || isRunning}
                onClick={handleDeleteSelected}
              >
                <BsTrash className="h-4 w-4" />
                Delete
              </Button>
            </div>

            <Button
              type="button"
              variant="secondary"
              disabled={isRunning}
              onClick={handleClearGraph}
              className="justify-start"
            >
              <BsDiagram3 className="h-4 w-4" />
              Clear Graph
            </Button>

          </div>
        </aside>

        <section className="grid min-h-0 gap-4 lg:h-[calc(100dvh-5.5rem)] lg:grid-rows-[minmax(0,1fr)_auto]">
          <Panel
            className="relative min-h-[34rem] overflow-hidden p-0"
            ref={canvasRef}
          >
            <div className="absolute left-4 top-4 z-10 flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-2">
              <span className="rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/90 px-3 py-1 text-xs font-bold text-[rgb(var(--color-muted))] shadow-sm">
                Drag handles to connect
              </span>
              <span className="rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/90 px-3 py-1 text-xs font-bold text-[rgb(var(--color-muted))] shadow-sm">
                Selected: {selectedLabel}
              </span>
            </div>

            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodesChange={(changes) => {
                markCustomGraph();
                onNodesChange(changes);
              }}
              onEdgesChange={(changes) => {
                markCustomGraph();
                onEdgesChange(changes);
              }}
              onConnect={handleConnect}
              onNodeClick={(_, node) =>
                setSelectedElement({ type: "node", id: node.id })
              }
              onEdgeClick={(_, edge) =>
                setSelectedElement({ type: "edge", id: edge.id })
              }
              onPaneClick={() => setSelectedElement(null)}
              nodesDraggable={!isRunning}
              nodesConnectable={!isRunning}
              elementsSelectable={!isRunning}
              defaultEdgeOptions={{
                type: "straight",
                ...getWeightedEdgeProps("default", 1),
              }}
              fitView
              className="graph-flow-canvas"
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={22}
                size={1.4}
              />
              <Controls />
              <MiniMap
                pannable
                zoomable
                nodeStrokeWidth={3}
                className="hidden overflow-hidden rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] shadow-sm md:block"
              />
            </ReactFlow>
          </Panel>

          <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
            <Panel className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[rgb(var(--color-accent))]/15 text-[rgb(var(--color-accent))]">
                  <BsNodePlus className="h-5 w-5" />
                </div>
                <div>
                  <p className="app-subtle text-xs font-semibold uppercase">
                    Run status
                  </p>
                  <h1 className="app-heading mt-1 text-xl font-bold">
                    {lastResult
                      ? lastResult.reachedTarget
                        ? "Target reached"
                        : "Target blocked"
                      : isRunning
                        ? "Animating traversal"
                        : "Freeform Graph Workbench"}
                  </h1>
                  <p className="app-muted mt-2 text-sm leading-6">
                    {lastResult
                      ? `${lastResult.visitedNodeIds.length} nodes visited, ${lastResult.pathNodeIds.length} nodes in the final path, total cost ${lastResult.pathCost}.`
                      : "Create nodes, connect them with edges, choose start and target, then animate the search."}
                  </p>
                </div>
              </div>
            </Panel>

            <Panel className="p-4">
              <p className="app-subtle text-xs font-semibold uppercase">
                Algorithm notes
              </p>
              <h2 className="app-heading mt-1 text-lg font-bold">
                {metadata.dataStructure}
              </h2>
              <p className="app-muted mt-2 text-sm leading-6">
                {metadata.explanation}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full bg-[rgb(var(--color-surface-strong))] px-3 py-1">
                  {metadata.timeComplexity}
                </span>
                <span className="rounded-full bg-[rgb(var(--color-surface-strong))] px-3 py-1">
                  {metadata.spaceComplexity}
                </span>
              </div>
            </Panel>
          </div>
        </section>
      </div>
    </main>
  );
}

export function GraphWorkbench() {
  return (
    <ReactFlowProvider>
      <GraphWorkbenchInner />
    </ReactFlowProvider>
  );
}
