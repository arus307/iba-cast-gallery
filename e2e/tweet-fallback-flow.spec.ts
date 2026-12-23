import { expect, test } from "@playwright/test";

import { mockTweet, tweetApi, widgetScript as widgets, widgetStub } from "./lib/mock-tweet";

const api = tweetApi + "*";
const gallery = "http://localhost:3000";

test("取得成功時は公式スクリプトを読み込まず通常カードを表示する", async ({ page }) => {
  let widgetRequests = 0;
  await page.route(widgets, route => {
    widgetRequests++;
    return route.abort();
  });
  await mockTweet(page, "*");
  await page.goto(gallery);
  await expect(page.getByRole("button", { name: "詳細表示" }).first()).toBeVisible();
  expect(widgetRequests).toBe(0);
});

test("取得失敗時は同じ投稿を公式表示に切り替え、お気に入りを維持する", async ({ page }) => {
  let widgetRequests = 0;
  await page.route(api, route => route.fulfill({ status: 400, json: { error: "Forbidden." } }));
  await page.route(widgets, route => {
    widgetRequests++;
    return route.fulfill({
      contentType: "application/javascript",
      body: widgetStub,
    });
  });
  await page.goto(gallery);
  const card = page.locator('[data-testid^="tweet-container-"]:not([data-testid="tweet-container-undefined"])').first();
  const id = (await card.getAttribute("data-testid"))!.replace("tweet-container-", "");
  await expect(card.getByText(`公式表示 ${id}`)).toBeVisible();
  await expect(card.getByText(`公式表示 ${id}`)).toHaveAttribute("data-theme", "dark");
  await expect(card.getByRole("button", { name: "favorite", exact: true })).toBeVisible();
  await expect(card.getByRole("link", { name: "Xで投稿を見る" })).toHaveCount(0);
  expect(widgetRequests).toBe(1);
});

test("公式スクリプトも読み込めない場合は元の投稿リンクを残す", async ({ page }) => {
  await page.route(api, route => route.fulfill({ json: { data: null } }));
  await page.route(widgets, route => route.abort());
  await page.goto(gallery);
  const card = page.locator('[data-testid^="tweet-container-"]:not([data-testid="tweet-container-undefined"])').first();
  const id = (await card.getAttribute("data-testid"))!.replace("tweet-container-", "");
  await expect(card.getByRole("link", { name: "Xで投稿を見る" })).toHaveAttribute("href", `https://x.com/i/status/${id}`);
});

test.describe("管理画面の投稿プレビュー", () => {
  const admin = "http://localhost:3001";
  const id = "2134597180291977597";

  test.beforeEach(async ({ page }) => {
    await page.request.post(admin + "/api/auth/e2e-login");
  });

  test("取得成功時は公式ウィジェットを使わず通常プレビューを表示する", async ({ page }) => {
    await mockTweet(page, id);
    let widgetRequests = 0;
    await page.route(widgets, route => {
      widgetRequests++;
      return route.abort();
    });
    await page.goto(admin);
    await page.getByTestId("tweet-id-input").fill(id);
    const card = page.getByTestId(`tweet-container-${id}`);
    await expect(card.getByRole("button", { name: "詳細表示" })).toBeVisible();
    expect(widgetRequests).toBe(0);
  });

  test("取得失敗時は入力した投稿を公式ウィジェットで表示する", async ({ page }) => {
    await page.route(tweetApi + id, route =>
      route.fulfill({ status: 400, json: { error: "Forbidden." } }));
    await page.route(widgets, route =>
      route.fulfill({ contentType: "application/javascript", body: widgetStub }));
    await page.goto(admin);
    await page.getByTestId("tweet-id-input").fill(id);
    const card = page.getByTestId(`tweet-container-${id}`);
    await expect(card.getByText(`公式表示 ${id}`, { exact: true })).toBeVisible();
    await expect(card.getByText(`公式表示 ${id}`, { exact: true })).toHaveAttribute("data-theme", "dark");
    await expect(card.getByRole("button", { name: "詳細表示" })).toHaveCount(0);
  });
});
