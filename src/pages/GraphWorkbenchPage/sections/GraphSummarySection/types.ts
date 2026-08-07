import { AlgorithmMetadata } from "../../../../utils/types";
import { GraphAlgorithmResult } from "../../../../lib/graph/types";

export type GraphSummarySectionProps = {
  lastResult: GraphAlgorithmResult | null;
  isRunning: boolean;
  metadata: AlgorithmMetadata;
};
