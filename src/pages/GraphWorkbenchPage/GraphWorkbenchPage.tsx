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
import { AlgorithmType, RunMode, SpeedType } from "../../utils/types";
import { runGraphAlgorithm } from "../../lib/graph/runGraphAlgorithm";
import { GraphAlgorithmResult, GraphEdgeStatus } from "../../lib/graph/types";
import { GraphCanvasSection } from "./sections/GraphCanvasSection/GraphCanvasSection";
import { GraphControlsSection } from "./sections/GraphControlsSection/GraphControlsSection";
import { GraphSummarySection } from "./sections/GraphSummarySection/GraphSummarySection";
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
} from "./graphUtils";
import {
  GraphFlowEdge,
  GraphFlowNode,
  GraphPresetId,
  GraphStepSession,
  SelectedElement,
} from "./types";

function GraphWorkbenchInner() {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    INITIAL_EDGES.map(clearEdgeRunState)
  );
  const [algorithm, setAlgorithm] = useState<AlgorithmType>("BFS");
  const [runMode, setRunMode] = useState<RunMode>("ANIMATE");
  const [speed, setSpeed] = useState<SpeedType>(1);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("CUSTOM");
  const [selectedElement, setSelectedElement] = useState<SelectedElement>(null);
  const [startNodeId, setStartNodeId] = useState<string | null>("node-1");
  const [targetNodeId, setTargetNodeId] = useState<string | null>("node-4");
  const [isRunning, setIsRunning] = useState(false);
  const [lastResult, setLastResult] = useState<GraphAlgorithmResult | null>(
    null
  );
  const [stepSession, setStepSession] = useState<GraphStepSession | null>(null);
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
    setStepSession(null);
    setIsRunning(false);
  }, [clearAnimationTimeouts, setEdges, setNodes, startNodeId, targetNodeId]);

  const getGraphAlgorithmResult = useCallback(
    ({
      cleanNodes,
      cleanEdges,
    }: {
      cleanNodes: GraphFlowNode[];
      cleanEdges: GraphFlowEdge[];
    }) =>
      runGraphAlgorithm({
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
        startNodeId: startNodeId!,
        targetNodeId: targetNodeId!,
      }),
    [algorithm, startNodeId, targetNodeId]
  );

  const updateSpecialNode = useCallback(
    (nextType: "start" | "target") => {
      if (!selectedNode || isRunning || stepSession) {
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
      setStepSession(null);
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
      stepSession,
      targetNodeId,
    ]
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target || isRunning || stepSession) {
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
      setStepSession(null);
      markCustomGraph();
    },
    [edges, isRunning, markCustomGraph, setEdges, stepSession]
  );

  const handleSelectedEdgeWeightChange = (weight: number) => {
    if (!selectedEdge || isRunning || stepSession) {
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
    setStepSession(null);
    markCustomGraph();
  };

  const applyGraphPreset = (presetId: GraphPresetId) => {
    if (isRunning || stepSession) {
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
    setStepSession(null);
    setIsRunning(false);
    setSelectedPresetId(preset.id);
    nodeCounterRef.current = 1;
    window.setTimeout(() => fitView({ padding: 0.2, duration: 220 }), 0);
  };

  const handleCreateNode = useCallback(
    () => {
      if (isRunning || stepSession) {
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
      setStepSession(null);
      markCustomGraph();
    },
    [isRunning, markCustomGraph, screenToFlowPosition, setNodes, stepSession]
  );

  const handleDeleteSelected = () => {
    if (!selectedElement || isRunning || stepSession) {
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
    setStepSession(null);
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
    setStepSession(null);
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
    setStepSession(null);

    const cleanNodes = nodes.map((node) =>
      clearNodeRunState(node, startNodeId, targetNodeId)
    );
    const cleanEdges = edges.map(clearEdgeRunState);
    setNodes(cleanNodes);
    setEdges(cleanEdges);

    const result = getGraphAlgorithmResult({ cleanNodes, cleanEdges });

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

  const handleRunModeChange = (nextRunMode: RunMode) => {
    resetRunState();
    setRunMode(nextRunMode);
  };

  const handleStartStepMode = () => {
    if (isRunning || !startNodeId || !targetNodeId || nodes.length === 0) {
      return;
    }

    clearAnimationTimeouts();
    const cleanNodes = nodes.map((node) =>
      clearNodeRunState(node, startNodeId, targetNodeId)
    );
    const cleanEdges = edges.map(clearEdgeRunState);
    const result = getGraphAlgorithmResult({ cleanNodes, cleanEdges });
    const nodeLabels = Object.fromEntries(
      cleanNodes.map((node) => [node.id, node.data.label])
    );

    setNodes(cleanNodes);
    setEdges(cleanEdges);
    setLastResult(null);
    setStepSession({
      algorithm,
      steps: buildGraphAlgorithmSteps(result, nodeLabels),
      currentStepIndex: -1,
    });
    setIsRunning(false);
  };

  const handleApplyStep = (nextStepIndex: number) => {
    if (!stepSession || !startNodeId || !targetNodeId) {
      return;
    }

    const stepIndex = Math.max(
      -1,
      Math.min(nextStepIndex, stepSession.steps.length - 1)
    );

    if (stepIndex === -1) {
      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          clearNodeRunState(node, startNodeId, targetNodeId)
        )
      );
      setEdges((currentEdges) => currentEdges.map(clearEdgeRunState));
      setLastResult(null);
      setStepSession({ ...stepSession, currentStepIndex: stepIndex });
      return;
    }

    const step = stepSession.steps[stepIndex];
    setNodes((currentNodes) =>
      applyGraphStepToNodes({
        nodes: currentNodes,
        step,
        startNodeId,
        targetNodeId,
      })
    );
    setEdges((currentEdges) =>
      applyGraphStepToEdges({ edges: currentEdges, step })
    );
    setLastResult(step.result);
    setStepSession({ ...stepSession, currentStepIndex: stepIndex });
  };

  const handleResetStepMode = () => {
    resetRunState();
  };

  const runDisabled =
    isRunning || !startNodeId || !targetNodeId || startNodeId === targetNodeId;
  const activeStep =
    stepSession && stepSession.currentStepIndex >= 0
      ? stepSession.steps[stepSession.currentStepIndex]
      : null;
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
          isStepModeActive={Boolean(stepSession)}
          algorithm={algorithm}
          runMode={runMode}
          speed={speed}
          runDisabled={runDisabled}
          stepSession={stepSession}
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          selectedElement={selectedElement}
          onCustomPresetSelect={() => setSelectedPresetId("CUSTOM")}
          onPresetApply={applyGraphPreset}
          onAlgorithmChange={(nextAlgorithm) => {
            resetRunState();
            setAlgorithm(nextAlgorithm);
          }}
          onRunModeChange={handleRunModeChange}
          onSpeedChange={setSpeed}
          onCreateNode={handleCreateNode}
          onRun={handleRun}
          onStartStepMode={handleStartStepMode}
          onPreviousStep={() =>
            handleApplyStep((stepSession?.currentStepIndex ?? 0) - 1)
          }
          onNextStep={() =>
            handleApplyStep((stepSession?.currentStepIndex ?? -1) + 1)
          }
          onResetStepMode={handleResetStepMode}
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
            isRunning={isRunning || Boolean(stepSession)}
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
            stepSession={stepSession}
            activeStep={activeStep}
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
