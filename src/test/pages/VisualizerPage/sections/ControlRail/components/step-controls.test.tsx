import { fireEvent, render, screen } from "@testing-library/react";
import { act } from "react";
import { describe, expect, it, vi } from "vitest";
import { StepButton } from "../../../../../../pages/VisualizerPage/sections/ControlRail/components/StepButton/StepButton";
import { StepControls } from "../../../../../../pages/VisualizerPage/sections/ControlRail/components/StepControls/StepControls";

describe("visualizer step controls", () => {
  it("starts step mode before a session exists", () => {
    const onStart = vi.fn();

    render(
      <StepControls
        isDisabled={false}
        stepSession={null}
        onStart={onStart}
        onPrevious={vi.fn()}
        onNext={vi.fn()}
        onReset={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /start step/i }));
    expect(onStart).toHaveBeenCalledOnce();
    expect(screen.getByText("Step 0 / 0")).toBeVisible();
  });

  it("moves through an active step session and resets", () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    const onReset = vi.fn();

    render(
      <StepControls
        isDisabled={false}
        stepSession={{
          algorithm: "BFS",
          currentStepIndex: 0,
          steps: [
            {
              currentTile: null,
              visitedTiles: [],
              frontierTiles: [],
              pathTiles: [],
              phase: "searching",
              message: "first",
            },
            {
              currentTile: null,
              visitedTiles: [],
              frontierTiles: [],
              pathTiles: [],
              phase: "path",
              message: "second",
            },
          ],
        }}
        onStart={vi.fn()}
        onPrevious={onPrevious}
        onNext={onNext}
        onReset={onReset}
      />
    );

    expect(screen.getByText("Step 1 / 2")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset step mode" }));
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(onNext).toHaveBeenCalledOnce();
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("repeats step button action while held", () => {
    vi.useFakeTimers();
    const onClick = vi.fn();

    render(
      <StepButton
        label="Next step"
        isDisabled={false}
        onClick={onClick}
        repeatOnHold
      >
        Next
      </StepButton>
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Next step" }), {
      pointerType: "mouse",
      button: 0,
      pointerId: 1,
    });
    act(() => vi.advanceTimersByTime(400));
    fireEvent.pointerUp(screen.getByRole("button", { name: "Next step" }));

    expect(onClick).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("fires normal step button clicks and ignores non-primary hold attempts", () => {
    const onClick = vi.fn();

    render(
      <StepButton
        label="Next step"
        isDisabled={false}
        onClick={onClick}
        repeatOnHold
      >
        Next
      </StepButton>
    );

    const button = screen.getByRole("button", { name: "Next step" });
    fireEvent.pointerDown(button, {
      pointerType: "mouse",
      button: 2,
      pointerId: 1,
    });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not start hold repeat when repeatOnHold is false", () => {
    vi.useFakeTimers();
    const onClick = vi.fn();

    render(
      <StepButton label="Plain" isDisabled={false} onClick={onClick}>
        Plain
      </StepButton>
    );

    const button = screen.getByRole("button", { name: "Plain" });
    fireEvent.pointerDown(button, {
      pointerType: "mouse",
      button: 0,
      pointerId: 1,
    });
    act(() => vi.advanceTimersByTime(400));
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });

  it("does not fire disabled step buttons", () => {
    const onClick = vi.fn();

    render(
      <StepButton label="Disabled" isDisabled onClick={onClick}>
        Disabled
      </StepButton>
    );

    fireEvent.click(screen.getByRole("button", { name: "Disabled" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
