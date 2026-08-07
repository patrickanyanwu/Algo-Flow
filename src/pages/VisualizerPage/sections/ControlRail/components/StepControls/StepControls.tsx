import {
  BsFillPlayFill,
  BsSkipBackwardFill,
  BsSkipForwardFill,
} from "react-icons/bs";
import { GrPowerReset } from "react-icons/gr";
import { Button } from "../../../../../../components/ui";
import { StepButton } from "../StepButton/StepButton";
import { StepControlsProps } from "./types";

export function StepControls({
  isDisabled,
  stepSession,
  onStart,
  onPrevious,
  onNext,
  onReset,
}: StepControlsProps) {
  const currentStep = stepSession ? stepSession.currentStepIndex + 1 : 0;
  const totalSteps = stepSession?.steps.length ?? 0;
  const canGoPrevious = Boolean(stepSession && stepSession.currentStepIndex >= 0);
  const canGoNext = Boolean(
    stepSession && stepSession.currentStepIndex < stepSession.steps.length - 1
  );

  if (!stepSession) {
    return (
      <div className="grid w-full min-w-0 gap-2">
        <Button
          type="button"
          variant="primary"
          disabled={isDisabled}
          onClick={onStart}
          className="rounded-full"
        >
          <BsFillPlayFill className="h-5 w-5" />
          Start Step
        </Button>
        <div className="min-h-11 min-w-0 truncate rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 text-center text-sm font-semibold text-[rgb(var(--color-text))]">
          Step 0 / 0
        </div>
      </div>
    );
  }

  return (
    <div className="grid w-full min-w-0 grid-cols-3 gap-2">
      <StepButton
        label="Previous step"
        isDisabled={isDisabled || !canGoPrevious}
        onClick={onPrevious}
        repeatOnHold
      >
        <BsSkipBackwardFill className="h-5 w-5" />
      </StepButton>
      <StepButton
        label="Next step"
        isDisabled={isDisabled || !canGoNext}
        onClick={onNext}
        repeatOnHold
      >
        <BsSkipForwardFill className="h-5 w-5" />
      </StepButton>
      <StepButton
        label="Reset step mode"
        isDisabled={isDisabled}
        onClick={onReset}
      >
        <GrPowerReset className="h-5 w-5" />
      </StepButton>
      <div className="col-span-3 min-h-11 min-w-0 truncate rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 text-center text-sm font-semibold text-[rgb(var(--color-text))]">
        Step {currentStep} / {totalSteps}
      </div>
    </div>
  );
}
