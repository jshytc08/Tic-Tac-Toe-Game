import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const cells = (page) => page.locator("#board button");
const play = async (page, indices) => {
  for (const index of indices) await cells(page).nth(index).click();
};
async function setLimit(page, limit) {
  await page.getByLabel("Rounds per match").fill(String(limit));
  await page.getByRole("button", { name: "Apply", exact: true }).click();
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
});
test("custom length ends with a locked final result; replay retains preferences", async ({
  page,
}) => {
  await page.getByLabel("X Player one", { exact: true }).fill("Alex");
  await setLimit(page, 1);
  await play(page, [0, 3, 1, 4, 2]);
  await expect(page.locator("#status")).toHaveText("Alex wins the match!");
  await expect(page.locator("#match-result")).toBeVisible();
  await expect(page.locator("#undo")).toBeDisabled();
  await expect(page.locator("#next")).toHaveText("Play again ↗");
  await expect(cells(page).nth(8)).toHaveAttribute("aria-disabled", "true");
  await cells(page).nth(8).press("Enter");
  await expect(cells(page).nth(8)).toHaveText("");
  await expect(page.locator("#score-x")).toHaveText("1");
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Alex wins the match!");
  await page.setViewportSize({ width: 390, height: 844 });
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.screenshot({
    path: "test-results/match-finish-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Play again" }).click();
  await expect(page.locator("#round")).toHaveText("ROUND 01 OF 1");
  await expect(page.locator("#score-x")).toHaveText("0");
  await expect(page.locator("#name-x")).toHaveValue("Alex");
  await expect(page.locator("#match-result")).toBeHidden();
});
test("applying a new limit cancels a pending computer reply", async ({
  page,
}) => {
  await page.locator("#mode").selectOption("computer");
  await cells(page).nth(0).click();
  await setLimit(page, 2);
  await page.waitForTimeout(650);
  await expect(page.locator("#board .x, #board .o")).toHaveCount(0);
  await expect(page.locator("#round")).toHaveText("ROUND 01 OF 2");
  await page.reload();
  await expect(page.locator("#round-limit")).toHaveValue("2");
  await expect(page.locator("#mode")).toHaveValue("computer");
});
test("drawn rounds count, ties finish, and invalid limits do not reset a match", async ({
  page,
}) => {
  await setLimit(page, 2);
  await play(page, [0, 1, 2, 4, 3, 5, 7, 6, 8]);
  await page.getByRole("button", { name: "Next round" }).click();
  await expect(page.locator("#round")).toHaveText("ROUND 02 OF 2");
  await play(page, [0, 1, 2, 4, 3, 5, 7, 6, 8]);
  await expect(page.locator("#status")).toHaveText("Match drawn.");
  await expect(page.locator("#score-draw")).toHaveText("2");
  for (const value of ["", "0", "100", "2.5"]) {
    await setLimit(page, value);
    expect(
      await page
        .locator("#round-limit")
        .evaluate((input) => input.validity.valid),
    ).toBe(false);
    await expect(page.locator("#score-draw")).toHaveText("2");
    await expect(page.locator("#status")).toHaveText("Match drawn.");
  }
  await setLimit(page, 99);
  await expect(page.locator("#round")).toHaveText("ROUND 01 OF 99");
  await expect(page.locator("#score-draw")).toHaveText("0");
});
test("a clinched match ends early and the header uses the new name and logo", async ({
  page,
}) => {
  await expect(page.getByRole("link", { name: "Tic Tac Toe home" })).toHaveText(
    "Tic Tac Toe",
  );
  await expect(page.locator(".brand img")).toHaveJSProperty("naturalWidth", 48);
  await setLimit(page, 3);
  await play(page, [0, 3, 1, 4, 2]);
  await page.getByRole("button", { name: "Next round" }).click();
  await play(page, [0, 3, 1, 4, 8, 5]);
  await expect(page.locator("#status")).toHaveText(
    "Player one wins the match!",
  );
  await expect(page.locator("#match-summary")).toContainText(
    "2 of 3 rounds played — lead secured early",
  );
  await expect(page.locator("#undo")).toBeDisabled();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({
    path: "test-results/match-finish-desktop.png",
    fullPage: true,
  });
});
