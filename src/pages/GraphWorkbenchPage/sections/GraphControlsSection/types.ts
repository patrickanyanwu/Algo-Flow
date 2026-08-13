import { AlgorithmType, RunMode, SpeedType } from "../../../../utils/types";
import {
  GraphFlowEdge,
  GraphFlowNode,
  GraphPresetId,
  GraphStepSession,
  SelectedElement,
} from "../../types";

export type GraphControlsSectionProps = {
  selectedPresetId: string;
  isRunning: boolean;
  isStepModeActive: boolean;
  algorithm: AlgorithmType;
  runMode: RunMode;
  speed: SpeedType;
  runDisabled: boolean;
  stepSession: GraphStepSession | null;
  selectedNode: GraphFlowNode | null;
  selectedEdge: GraphFlowEdge | null;
  selectedElement: SelectedElement;
  onCustomPresetSelect: () => void;
  onPresetApply: (presetId: GraphPresetId) => void;
  onAlgorithmChange: (algorithm: AlgorithmType) => void;
  onRunModeChange: (runMode: RunMode) => void;
  onSpeedChange: (speed: SpeedType) => void;
  onCreateNode: () => void;
  onRun: () => void;
  onStartStepMode: () => void;
  onPreviousStep: () => void;
  onNextStep: () => void;
  onResetStepMode: () => void;
  onUpdateSpecialNode: (nextType: "start" | "target") => void;
  onSelectedEdgeWeightChange: (weight: number) => void;
  onResetRunState: () => void;
  onDeleteSelected: () => void;
  onClearGraph: () => void;
};
