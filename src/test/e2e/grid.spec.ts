import { expect, test } from "@playwright/test";

test.describe("grid visualizer workflows", () => {
  test("runs and resets a single grid visualization", async ({ page }) => {
    await page.goto("/visualiser/grid");

    await page.getByLabel("Algorithm").selectOption("DFS");
    await page.getByLabel("Speed").selectOption("0.5");
    await page.getByRole("button", { name: "Run visualization" }).click();

    await expect(page.getByText("Searching")).toBeVisible();
    const resetVisualization = page.getByRole("button", {
      name: "Reset visualization",
    });
    await expect(resetVisualization).toBeVisible({ timeout: 30_000 });

    await resetVisualization.click();
    await expect(page.getByRole("button", { name: "Run visualization" })).toBeVisible();
  });

  test("uses step mode controls", async ({ page }) => {
    await page.goto("/visualiser/grid");

    await page.getByLabel("Run Mode").selectOption("STEP");
    await page.getByRole("button", { name: "Start Step" }).click();
    await expect(page.getByText("Step 0 /")).toBeVisible();

    await page.getByRole("button", { name: "Next step" }).click();
    await expect(page.getByText("Current step")).toBeVisible();
    await expect(page.getByText(/Step 1 \//)).toBeVisible();

    await page.getByRole("button", { name: "Previous step" }).click();
    await expect(page.getByText("Step 0 /")).toBeVisible();

    await page.getByRole("button", { name: "Reset step mode" }).click();
    await expect(page.getByRole("button", { name: "Start Step" })).toBeVisible();
  });

  test("runs comparison mode on two grids", async ({ page }) => {
    await page.goto("/visualiser/grid");

    await page.getByLabel("Mode", { exact: true }).selectOption("COMPARE");
    await page.getByLabel("Algorithm A").selectOption("BFS");
    await page.getByLabel("Algorithm B").selectOption("A_STAR");
    await page.getByLabel("Speed").selectOption("0.5");
    await page.getByRole("button", { name: "Run visualization" }).click();

    await expect(page.getByLabel("Algorithm A")).toBeVisible();
    await expect(page.getByLabel("Algorithm B")).toBeVisible();
    await expect(page.getByRole("button", { name: "Reset visualization" })).toBeVisible({
      timeout: 20_000,
    });
  });
});
