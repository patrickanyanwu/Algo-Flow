import {
  MouseEvent,
  PointerEvent,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { STEP_HOLD_DELAY_MS, STEP_HOLD_REPEAT_MS } from "./constants";
import { StepButtonProps } from "./types";

export function StepButton({
  label,
  isDisabled,
  onClick,
  children,
  repeatOnHold = false,
}: StepButtonProps) {
  const holdDelayRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);
  const didRepeatRef = useRef(false);
  const onClickRef = useRef(onClick);

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  const stopHoldRepeat = useCallback((resetRepeatFlag = false) => {
    if (holdDelayRef.current) {
      window.clearTimeout(holdDelayRef.current);
      holdDelayRef.current = null;
    }

    if (holdIntervalRef.current) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }

    if (resetRepeatFlag) {
      didRepeatRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (isDisabled) {
      stopHoldRepeat(true);
    }
  }, [isDisabled, stopHoldRepeat]);

  useEffect(() => {
    return () => stopHoldRepeat(true);
  }, [stopHoldRepeat]);

  const startHoldRepeat = (event: PointerEvent<HTMLButtonElement>) => {
    if (
      !repeatOnHold ||
      isDisabled ||
      (event.pointerType === "mouse" && event.button !== 0)
    ) {
      return;
    }

    stopHoldRepeat(true);
    event.currentTarget.setPointerCapture(event.pointerId);

    holdDelayRef.current = window.setTimeout(() => {
      didRepeatRef.current = true;
      onClickRef.current();
      holdIntervalRef.current = window.setInterval(() => {
        onClickRef.current();
      }, STEP_HOLD_REPEAT_MS);
    }, STEP_HOLD_DELAY_MS);
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (didRepeatRef.current) {
      event.preventDefault();
      didRepeatRef.current = false;
      return;
    }

    onClick();
  };

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={isDisabled}
      onClick={handleClick}
      onPointerDown={startHoldRepeat}
      onPointerUp={() => stopHoldRepeat()}
      onPointerLeave={() => stopHoldRepeat(true)}
      onPointerCancel={() => stopHoldRepeat(true)}
      className="mx-auto inline-flex h-11 w-11 touch-none items-center justify-center rounded-full bg-[rgb(var(--color-accent))] p-0 text-white transition hover:bg-[rgb(var(--color-accent-strong))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35 disabled:pointer-events-none disabled:opacity-50"
    >
      {children}
    </button>
  );
}
