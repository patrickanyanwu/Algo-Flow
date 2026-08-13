import { AlgorithmMetadata } from "../../../../utils/types";
import { GraphAlgorithmResult } from "../../../../lib/graph/types";
import {
  GraphAlgorithmStep,
  GraphStepSession,
} from "../../types";

export type GraphSummarySectionProps = {
  lastResult: GraphAlgorithmResult | null;
  isRunning: boolean;
  metadata: AlgorithmMetadata;
  stepSession?: GraphStepSession | null;
  activeStep?: GraphAlgorithmStep | null;
};
