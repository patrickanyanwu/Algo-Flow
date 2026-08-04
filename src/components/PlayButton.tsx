import { MouseEventHandler } from "react";
import { BsFillPlayFill } from "react-icons/bs";
import { GrPowerReset } from "react-icons/gr";
import { IconButton } from "./ui";

export function PlayButton({
  handlerRunVisualizer,
  isDisabled,
  isGraphVisualized,
}: {
  isDisabled: boolean;
  isGraphVisualized: boolean;
  handlerRunVisualizer: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <IconButton
      disabled={isDisabled}
      onClick={handlerRunVisualizer}
      className="rounded-full border-none bg-[rgb(var(--color-success))] text-white shadow-md shadow-emerald-950/15 hover:opacity-90 focus:ring-[rgb(var(--color-success))]/35"
      aria-label={isGraphVisualized ? "Reset visualization" : "Run visualization"}
      title={isGraphVisualized ? "Reset visualization" : "Run visualization"}
    >
      {isGraphVisualized ? (
        <GrPowerReset className="h-5 w-5" />
      ) : (
        <BsFillPlayFill className="h-5 w-5" />
      )}
    </IconButton>
  );
}
