import { expect, test } from "@playwright/test";

test.describe("graph workbench workflow", () => {
  test("loads a preset, runs it, resets it, and clears it", async ({ page }) => {
    await page.goto("/visualiser/graph");

    await page.getByLabel("Preset").selectOption("WEIGHTED_3");
    await expect(page.getByText("Selected: nothing")).toBeVisible();

    await page.getByLabel("Algorithm").selectOption("DIJKSTRA");
    await page.getByLabel("Speed").selectOption("0.5");
    await page.getByRole("button", { name: "Run Graph" }).click();

    await expect(page.getByRole("heading", { name: "Target reached" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/nodes visited.*total cost/i)).toBeVisible();

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(
      page.getByRole("heading", { name: "Freeform Graph Workbench" })
    ).toBeVisible();

    await page.getByRole("button", { name: "Clear Graph" }).click();
    await expect(page.getByRole("button", { name: "Run Graph" })).toBeDisabled();
  });

  test("steps through a graph algorithm manually", async ({ page }) => {
    await page.goto("/visualiser/graph");

    await page.getByLabel("Preset").selectOption("WEIGHTED_3");
    await page.getByLabel("Run Mode").selectOption("STEP");
    await page.getByRole("button", { name: "Start Step" }).click();
    await expect(page.getByText(/Step 0 \/ \d+/)).toBeVisible();

    await page.getByRole("button", { name: "Next step" }).click();
    await expect(page.getByText(/Step 1 \/ \d+/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Stepping traversal" })).toBeVisible();
    await expect(page.getByText("Current step")).toBeVisible();
    await expect(page.getByText(/BFS is checking/i)).toBeVisible();

    await page.getByRole("button", { name: "Previous step" }).click();
    await expect(page.getByText(/Step 0 \/ \d+/)).toBeVisible();

    await page.getByRole("button", { name: "Reset step mode" }).click();
    await page.getByLabel("Run Mode").selectOption("ANIMATE");
    await expect(page.getByRole("button", { name: "Run Graph" })).toBeVisible();
  });
});
