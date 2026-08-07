import { AlgorithmType, SpeedType } from "../../../../utils/types";
import { GraphFlowEdge, GraphFlowNode, GraphPresetId, SelectedElement } from "../../types";

export type GraphControlsSectionProps = {
  selectedPresetId: string;
  isRunning: boolean;
  algorithm: AlgorithmType;
  speed: SpeedType;
  runDisabled: boolean;
  selectedNode: GraphFlowNode | null;
  selectedEdge: GraphFlowEdge | null;
  selectedElement: SelectedElement;
  onCustomPresetSelect: () => void;
  onPresetApply: (presetId: GraphPresetId) => void;
  onAlgorithmChange: (algorithm: AlgorithmType) => void;
  onSpeedChange: (speed: SpeedType) => void;
  onCreateNode: () => void;
  onRun: () => void;
  onUpdateSpecialNode: (nextType: "start" | "target") => void;
  onSelectedEdgeWeightChange: (weight: number) => void;
  onResetRunState: () => void;
  onDeleteSelected: () => void;
  onClearGraph: () => void;
};
