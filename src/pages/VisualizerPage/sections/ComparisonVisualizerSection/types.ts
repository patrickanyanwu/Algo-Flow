import { MutableRefObject } from "react";
import { GridType } from "../../../../utils/types";

export type ComparisonVisualizerSectionProps = {
  isVisualizationRunningRef: MutableRefObject<boolean>;
  onGridChange: (nextGrid: GridType) => void;
};
