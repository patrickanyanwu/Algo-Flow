type StepControlsSession = {
  algorithm?: unknown;
  currentStepIndex: number;
  steps: unknown[];
};

export type StepControlsProps = {
  isDisabled: boolean;
  stepSession: StepControlsSession | null;
  onStart: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
};
