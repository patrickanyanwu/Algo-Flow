import {
  Connection,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  ANIMATION_STEP_MS,
  GRAPH_ALGORITHM_METADATA,
  GRAPH_PRESETS,
  INITIAL_EDGES,
  INITIAL_NODES,
  PATH_STEP_MS,
} from "./constants";
import { SiteNav } from "../../components/SiteNav";
import { AlgorithmType, SpeedType } from "../../utils/types";
import { runGraphAlgorithm } from "../../lib/graph/runGraphAlgorithm";
import { GraphAlgorithmResult, GraphEdgeStatus } from "../../lib/graph/types";
import { GraphCanvasSection } from "./sections/GraphCanvasSection/GraphCanvasSection";
import { GraphControlsSection } from "./sections/GraphControlsSection/GraphControlsSection";
import { GraphSummarySection } from "./sections/GraphSummarySection/GraphSummarySection";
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
} from "./graphUtils";
import {
  GraphFlowEdge,
  GraphFlowNode,
  GraphPresetId,
  SelectedElement,
} from "./types";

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
        <GraphControlsSection
          selectedPresetId={selectedPresetId}
          isRunning={isRunning}
          algorithm={algorithm}
          speed={speed}
          runDisabled={runDisabled}
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          selectedElement={selectedElement}
          onCustomPresetSelect={() => setSelectedPresetId("CUSTOM")}
          onPresetApply={applyGraphPreset}
          onAlgorithmChange={(nextAlgorithm) => {
            resetRunState();
            setAlgorithm(nextAlgorithm);
          }}
          onSpeedChange={setSpeed}
          onCreateNode={handleCreateNode}
          onRun={handleRun}
          onUpdateSpecialNode={updateSpecialNode}
          onSelectedEdgeWeightChange={handleSelectedEdgeWeightChange}
          onResetRunState={resetRunState}
          onDeleteSelected={handleDeleteSelected}
          onClearGraph={handleClearGraph}
        />

        <section className="grid min-h-0 gap-4 lg:h-[calc(100dvh-5.5rem)] lg:grid-rows-[minmax(0,1fr)_auto]">
          <GraphCanvasSection
            canvasRef={canvasRef}
            nodes={nodes}
            edges={edges}
            selectedLabel={selectedLabel ?? "nothing"}
            isRunning={isRunning}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={handleConnect}
            onMarkCustomGraph={markCustomGraph}
            onSelectedElementChange={setSelectedElement}
          />
          <GraphSummarySection
            lastResult={lastResult}
            isRunning={isRunning}
            metadata={metadata}
          />
        </section>
      </div>
    </main>
  );
}

export function GraphWorkbenchPage() {
  return (
    <ReactFlowProvider>
      <GraphWorkbenchInner />
    </ReactFlowProvider>
  );
}
