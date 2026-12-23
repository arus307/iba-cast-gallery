import type { Page } from "@playwright/test";

export const tweetApi = "https://react-tweet.vercel.app/api/tweet/";
export const widgetScript = "https://platform.twitter.com/widgets.js";

export async function mockTweet(page: Page, id: string) {
  await page.route(tweetApi + id, route => route.fulfill({
    json: { data: {
      id_str: new URL(route.request().url()).pathname.split("/").pop(),
      text: "テスト",
      display_text_range: [0, 3],
      created_at: "2026-01-01T00:00:00Z",
      user: { screen_name: "example" },
      entities: {},
    } },
  }));
}

export const widgetStub = `window.twttr = { widgets: { async createTweet(id, host, options) {
  const article = document.createElement('article');
  article.dataset.theme = options.theme;
  article.textContent = '公式表示 ' + id;
  host.append(article);
  return article;
} } };`;
