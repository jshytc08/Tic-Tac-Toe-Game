import { test, expect } from "@playwright/test";

test("production assets and a complete match work at the GitHub Pages project path", async ({
  page,
  request,
}) => {
  const failed = [],
    errors = [],
    assets = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("requestfailed", (req) => failed.push(req.url()));
  page.on("response", (response) => {
    if (response.status() >= 400) failed.push(response.url());
  });
  page.on("request", (req) => {
    if (["script", "stylesheet", "image"].includes(req.resourceType()))
      assets.push(req.url());
  });
  await page.goto("./");
  await expect(page.locator("#board button")).toHaveCount(9);
  await expect(page.locator("#board")).toHaveCSS("display", "grid");
  await expect(page.locator(".brand img")).toHaveJSProperty("naturalWidth", 48);
  const favicon = await page.locator('link[rel="icon"]').getAttribute("href");
  expect((await request.get(new URL(favicon, page.url()).href)).ok()).toBe(
    true,
  );
  expect((await request.get("/logo.svg")).status()).toBe(404);
  expect(assets.some((url) => url.endsWith(".js"))).toBe(true);
  expect(assets.some((url) => url.endsWith(".css"))).toBe(true);
  for (const url of assets)
    expect(new URL(url).pathname).toMatch(/^\/Tic-Tac-Toe-Game\//);
  await page.getByLabel("Rounds per match").fill("1");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  for (const index of [0, 3, 1, 4, 2])
    await page.locator("#board button").nth(index).click();
  await expect(page.locator("#status")).toHaveText(
    "Player one wins the match!",
  );
  await page.reload();
  await expect(page.locator("#status")).toHaveText(
    "Player one wins the match!",
  );
  await expect(page.locator("#undo")).toBeDisabled();
  await page.getByRole("button", { name: "Play again" }).click();
  await expect(page.locator("#score-x")).toHaveText("0");
  await page.getByRole("link", { name: "Tic Tac Toe home" }).click();
  await expect(page).toHaveURL(/\/Tic-Tac-Toe-Game\/$/);
  await expect(page.locator("#round")).toHaveText("ROUND 01 OF 1");
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);
});

test("computer play and mobile layout work from the project subdirectory", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.locator("#mode").selectOption("computer");
  await page.locator("#difficulty").selectOption("hard");
  await page.locator("#board button").nth(0).press("Enter");
  await expect(page.locator("#board .o")).toHaveCount(1);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator("#board .x, #board .o")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
