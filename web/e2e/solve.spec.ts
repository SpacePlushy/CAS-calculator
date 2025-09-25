import { test, expect } from "@playwright/test";

const positiveCases = [
  { expression: "2x + 3 = 11", roots: ["4"] },
  { expression: "x^2 - 5x + 6 = 0", roots: ["3", "2"] },
  { expression: "2(x + 3) = 11", roots: ["5/2"] },
  { expression: "-x + 4 = 0", roots: ["4"] },
  { expression: "0.5x - 1 = 0", roots: ["2"] },
];

const negativeCases = [
  {
    expression: "x = 1 = 0",
    message: "more than one '='",
  },
  {
    expression: "x/(x+1) = 0",
    message: "Division only supported by constants",
  },
  {
    expression: "y + 1 = 0",
    message: "Unsupported symbol",
  },
];

async function submitExpression(page: import("@playwright/test").Page, expression: string) {
  const input = page.getByLabel(/Enter a transmission/i);
  await input.fill(expression);
  await page.getByRole("button", { name: /solve/i }).click();
}

test.describe("Holotable CAS solver", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("solves canonical expressions", async ({ page }) => {
    for (const { expression, roots } of positiveCases) {
      await submitExpression(page, expression);
      await expect(page.getByTestId("result-expression")).toHaveText(expression);
      for (const root of roots) {
        await expect(page.getByTestId("result-roots")).toContainText(root);
      }
    }
  });

  test("surfaces parser errors gracefully", async ({ page }) => {
    for (const { expression, message } of negativeCases) {
      await submitExpression(page, expression);
      await expect(page.locator('[role="alert"]').filter({ hasText: message })).toBeVisible();
    }
  });
});
