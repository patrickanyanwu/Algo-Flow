import { usePathfinding } from "../../../../../../hooks/usePathfinding";

export type StepControlsProps = {
  isDisabled: boolean;
  stepSession: ReturnType<typeof usePathfinding>["stepSession"];
  onStart: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
};
