import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { chooseMove } from "../src/game.js";
const cells = (page) => page.locator("#board button");
async function moves(page, indices) {
  for (const index of indices) await cells(page).nth(index).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});
test("completed rounds alternate starters while restart, undo and reset stay consistent", async ({
  page,
}) => {
  await moves(page, [0, 3, 1, 4, 2]);
  await page.getByRole("button", { name: "Next round" }).click();
  await expect(page.locator("#turn")).toHaveText("O");
  await cells(page).nth(0).click();
  await expect(cells(page).nth(0)).toHaveText("O");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator("#turn")).toHaveText("O");
  await page.getByRole("button", { name: "Restart round" }).click();
  await expect(page.locator("#turn")).toHaveText("O");
  await page.reload();
  await expect(page.locator("#turn")).toHaveText("O");
  await moves(page, [0, 3, 1, 4, 2]);
  await expect(page.locator("#score-o")).toHaveText("1");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator("#score-o")).toHaveText("0");
  await expect(page.locator("#turn")).toHaveText("O");
  await page.getByRole("button", { name: "Restart round" }).click();
  await moves(page, [0, 1, 2, 4, 3, 5, 7, 6, 8]);
  await page.getByRole("button", { name: "Next round" }).click();
  await expect(page.locator("#turn")).toHaveText("X");
  await expect(page.locator("#score-x")).toHaveText("1");
  await expect(page.locator("#score-draw")).toHaveText("1");
  await page.locator("#reset").click();
  await page.getByRole("button", { name: "Reset match", exact: true }).click();
  await expect(page.locator("#round")).toHaveText("ROUND 01 OF 5");
  await expect(page.locator("#turn")).toHaveText("X");
});
test("win, renamed duplicate players, undo, draw, and next round scores", async ({
  page,
}) => {
  await page.locator("#name-x").fill("Alex");
  await page.locator("#name-o").fill("Alex");
  await moves(page, [0, 3, 1, 4, 2]);
  await expect(page.locator("#status")).toHaveText("Alex wins!");
  await expect(page.locator("#score-x")).toHaveText("1");
  await page.reload();
  await expect(page.locator("#score-x")).toHaveText("1");
  await expect(page.locator("#status")).toHaveText("Alex wins!");
  await page.locator("#name-x").fill("Sam");
  await expect(page.locator("#label-x")).toHaveText("Sam");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator("#score-x")).toHaveText("0");
  await expect(page.locator("#status")).toHaveText("Sam's turn");
  await cells(page).nth(2).click();
  await page.getByRole("button", { name: "Next round" }).click();
  await expect(page.locator("#round")).toHaveText("ROUND 02 OF 5");
  await moves(page, [0, 1, 2, 4, 3, 5, 7, 6, 8]);
  await expect(page.locator("#score-draw")).toHaveText("1");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator("#score-draw")).toHaveText("0");
  await page.reload();
  await expect(page.locator("#score-x")).toHaveText("1");
  await expect(cells(page).nth(8)).toHaveText("");
});
test("computer move, paired undo, and cancellation during thinking", async ({
  page,
}) => {
  await page.locator("#mode").selectOption("computer");
  await expect(page.locator("#name-o")).toBeDisabled();
  await expect(page.locator("#name-o")).toHaveValue("Computer");
  await page.locator("#difficulty").selectOption("hard");
  await cells(page).nth(0).click();
  await expect(page.locator("#board .o")).toHaveCount(1);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator("#board .x, #board .o")).toHaveCount(0);
  await cells(page).nth(0).click();
  await page.getByRole("button", { name: "Restart round" }).click();
  await page.waitForTimeout(650);
  await expect(page.locator("#board .x, #board .o")).toHaveCount(0);
});
test("computer opens alternate rounds and undo retains its opening move", async ({
  page,
}) => {
  await page.locator("#mode").selectOption("computer");
  await page.locator("#difficulty").selectOption("hard");
  // Perfect human play reaches a draw against perfect computer play.
  while (
    await page
      .locator("#next")
      .textContent()
      .then((text) => text.includes("Restart"))
  ) {
    const board = await cells(page).allTextContents();
    const humanMove = chooseMove(
      board.map((mark) => (mark === "X" ? "O" : mark === "O" ? "X" : null)),
    );
    await cells(page).nth(humanMove).click();
    await expect(page.locator("#status")).not.toHaveText(
      "Computer is thinking…",
    );
  }
  await page.getByRole("button", { name: "Next round" }).click();
  await expect(page.locator("#board .o")).toHaveCount(1);
  await expect(page.locator("#board .x")).toHaveCount(0);
  await expect(page.locator("#undo")).toBeDisabled();
  const opening = await cells(page).allTextContents();
  await cells(page)
    .nth(opening.findIndex((mark) => !mark))
    .click();
  await expect(page.locator("#board .o")).toHaveCount(2);
  await page.locator("#undo").click();
  await expect(page.locator("#board .o")).toHaveCount(1);
  await expect(page.locator("#board .x")).toHaveCount(0);
  await page.reload();
  await expect(page.locator("#board .o")).toHaveCount(1);
  await expect(page.locator("#status")).toHaveText("Player one's turn");
  await page.getByRole("button", { name: "Restart round" }).click();
  await expect(page.locator("#board .o")).toHaveCount(1);
  await expect(page.locator("#round")).toHaveText("ROUND 02 OF 5");
});
test("keyboard play, reset dialog dismissal and confirmation", async ({
  page,
}) => {
  await cells(page).nth(0).focus();
  await page.keyboard.press("Enter");
  await expect(cells(page).nth(0)).toHaveText("X");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(cells(page).nth(1)).toHaveText("O");
  await page.getByRole("button", { name: "Reset match & scores" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.locator("#reset")).toBeFocused();
  await page.locator("#reset").click();
  await page.getByRole("button", { name: "Reset match", exact: true }).click();
  await expect(page.locator("#board .x, #board .o")).toHaveCount(0);
  await cells(page).nth(0).click();
  await page.locator("#reset").click();
  await page.keyboard.press("Escape");
  await expect(cells(page).nth(0)).toHaveText("X");
});
test("short mobile viewport, completed board and dialog stay usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await moves(page, [0, 3, 1, 4, 2]);
  await expect(page.locator("#board .winning")).toHaveCount(3);
  await expect(page.locator("#board")).toHaveAccessibleName(
    "Tic-tac-toe board",
  );
  await page.screenshot({
    path: "test-results/mobile-win.png",
    fullPage: true,
  });
  await page.locator("#reset").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Keep playing" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Reset match", exact: true }),
  ).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
test("corrupt or blocked storage does not break play", async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem("little-games.tic-tac-toe.v1", "{broken"),
  );
  await page.reload();
  await cells(page).nth(0).click();
  await expect(cells(page).nth(0)).toHaveText("X");
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    });
  });
  await page.reload();
  await expect(page.locator("#storage-note")).toBeVisible();
  await cells(page).nth(0).click();
  await expect(cells(page).nth(0)).toHaveText("X");
});
for (const width of [320, 390, 768, 1440])
  test(`accessible responsive layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await expect(cells(page)).toHaveCount(9);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const audit = await new AxeBuilder({ page }).analyze();
    expect(audit.violations).toEqual([]);
    await page.screenshot({
      path: `test-results/layout-${width}.png`,
      fullPage: true,
    });
  });
