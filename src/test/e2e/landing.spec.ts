import { expect, test } from "@playwright/test";

test.describe("landing navigation", () => {
  test("loads the landing page and routes to Grid and Graph", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        name: "A modern workbench for understanding pathfinding.",
      })
    ).toBeVisible();
    await expect(page.getByText("A* searching a maze")).toBeVisible();

    await page.getByRole("link", { name: /launch grid/i }).click();
    await expect(page).toHaveURL(/\/visualiser\/grid$/);
    await expect(
      page.getByRole("heading", { name: "Pathfinding Workbench" })
    ).toBeVisible();

    await page.getByRole("link", { name: /home/i }).click();
    await page.getByRole("link", { name: /build a graph/i }).click();
    await expect(page).toHaveURL(/\/visualiser\/graph$/);
    await expect(page.getByRole("button", { name: "Run Graph" })).toBeVisible();
  });
});
