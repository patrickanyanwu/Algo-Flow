import { MutableRefObject } from "react";
import { GridType } from "../../../../utils/types";

export type SingleVisualizerSectionProps = {
  isVisualizationRunningRef: MutableRefObject<boolean>;
  onGridChange: (nextGrid: GridType) => void;
};
