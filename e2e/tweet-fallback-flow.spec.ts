import { expect, test } from "@playwright/test";

const api = "https://react-tweet.vercel.app/api/tweet/*";
const widgets = "https://platform.twitter.com/widgets.js";
const gallery = "http://localhost:3000";

test("取得成功時は公式スクリプトを読み込まず通常カードを表示する", async ({ page }) => {
  let widgetRequests = 0;
  await page.route(widgets, route => {
    widgetRequests++;
    return route.abort();
  });
  await page.route(api, route => route.fulfill({ json: { data: {
    id_str: route.request().url().split("/").pop(),
    text: "テスト",
    display_text_range: [0, 3],
    created_at: "2026-01-01T00:00:00Z",
    user: { screen_name: "example" },
    entities: {},
  } } }));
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
      body: `window.twttr = { widgets: { async createTweet(id, host) {
        const article = document.createElement('article');
        article.textContent = '公式表示 ' + id;
        host.append(article);
        return article;
      } } };`,
    });
  });
  await page.goto(gallery);
  const card = page.locator('[data-testid^="tweet-container-"]:not([data-testid="tweet-container-undefined"])').first();
  const id = (await card.getAttribute("data-testid"))!.replace("tweet-container-", "");
  await expect(card.getByText(`公式表示 ${id}`)).toBeVisible();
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
