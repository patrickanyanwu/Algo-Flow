import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithRouter } from "../../render";
import { LandingPage } from "../../../pages/LandingPage/LandingPage";

describe("LandingPage", () => {
  it("renders hero actions, preview, and feature cards", () => {
    renderWithRouter(<LandingPage />);

    expect(
      screen.getByRole("heading", {
        name: "A modern workbench for understanding pathfinding.",
      })
    ).toBeVisible();
    expect(screen.getByRole("link", { name: /launch grid/i })).toHaveAttribute(
      "href",
      "/visualiser/grid"
    );
    expect(screen.getByRole("link", { name: /build a graph/i })).toHaveAttribute(
      "href",
      "/visualiser/graph"
    );
    expect(screen.getByText("A* searching a maze")).toBeVisible();
    expect(screen.getByText("Animate the search")).toBeVisible();
    expect(screen.getByText("Compare algorithms")).toBeVisible();
    expect(screen.getByText("Learn the tradeoffs")).toBeVisible();
  });
});
