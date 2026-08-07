import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Badge, Button, FieldSelect, IconButton, Panel } from "../../components/ui";
import { Select } from "../../components/Select";
import { PlayButton } from "../../components/PlayButton";
import { Tooltip } from "../../components/Tooltip";

describe("shared UI primitives", () => {
  it("renders button variants and forwards click handlers", () => {
    const onClick = vi.fn();

    render(
      <Button variant="primary" onClick={onClick}>
        Save
      </Button>
    );

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("renders icon buttons, panels, badges, and field selects", () => {
    render(
      <Panel>
        <IconButton aria-label="Icon action">I</IconButton>
        <Badge>Ready</Badge>
        <FieldSelect aria-label="Field">
          <option>One</option>
        </FieldSelect>
      </Panel>
    );

    expect(screen.getByRole("button", { name: "Icon action" })).toBeVisible();
    expect(screen.getByText("Ready")).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Field" })).toHaveValue("One");
  });

  it("renders labeled select options and emits change events", () => {
    const onChange = vi.fn();

    render(
      <Select
        label="Algorithm"
        value="BFS"
        onChange={onChange}
        options={[
          { name: "Breadth-first", value: "BFS" },
          { name: "Depth-first", value: "DFS" },
        ]}
      />
    );

    fireEvent.change(screen.getByLabelText("Algorithm"), {
      target: { value: "DFS" },
    });
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("switches play button labeling between run and reset", () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <PlayButton
        isDisabled={false}
        isGraphVisualized={false}
        handlerRunVisualizer={onClick}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Run visualization" }));
    expect(onClick).toHaveBeenCalledOnce();

    rerender(
      <PlayButton
        isDisabled={false}
        isGraphVisualized
        handlerRunVisualizer={onClick}
      />
    );
    expect(
      screen.getByRole("button", { name: "Reset visualization" })
    ).toBeVisible();
  });

  it("shows and hides tooltip content on hover", () => {
    render(
      <Tooltip content="Helpful explanation">
        <button type="button">Hover me</button>
      </Tooltip>
    );

    const trigger = screen.getByRole("button", { name: "Hover me" });
    fireEvent.mouseEnter(trigger);
    expect(screen.getByRole("tooltip")).toHaveClass("opacity-100");

    fireEvent.mouseLeave(trigger);
    expect(screen.getByRole("tooltip")).toHaveClass("opacity-0");
  });
});
