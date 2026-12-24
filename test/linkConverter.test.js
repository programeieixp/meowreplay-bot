const test = require("node:test");
const assert = require("node:assert/strict");
const { convertLink, convertMessageLinks } = require("../src/services/linkConverter");

test("rewrites supported public post URLs to EmbedEZ domains", () => {
  assert.equal(convertLink("https://www.tiktok.com/@cat/video/123").converted, "https://tiktokez.com/@cat/video/123");
  assert.equal(convertLink("https://x.com/cat/status/123").converted, "https://xeezz.com/cat/status/123");
  assert.equal(convertLink("https://www.reddit.com/r/cats/comments/abc/title/").converted, "https://redditez.com/r/cats/comments/abc/title/");
  assert.equal(convertLink("https://www.instagram.com/reel/ABC123/").converted, "https://instagramez.com/reel/ABC123/");
});

test("rewrites TikTok short share links", () => {
  assert.equal(convertLink("https://vt.tiktok.com/ZSGKkvvcM/").converted, "https://tiktokez.com/ZSGKkvvcM/");
  assert.equal(convertLink("https://vm.tiktok.com/ZSGKkvvcM/").converted, "https://tiktokez.com/ZSGKkvvcM/");
});

test("does not rewrite unsupported paths or unrelated domains", () => {
  assert.equal(convertLink("https://www.instagram.com/cat/"), null);
  assert.equal(convertLink("https://vt.tiktok.com/@cat/video/123"), null);
  assert.equal(convertLink("https://example.com/@cat/video/123"), null);
  assert.equal(convertLink("javascript:alert(1)"), null);
});

test("converts multiple links once and ignores trailing punctuation", () => {
  const links = convertMessageLinks("Look https://x.com/cat/status/123! and https://x.com/cat/status/123.");
  assert.equal(links.length, 1);
  assert.equal(links[0].converted, "https://xeezz.com/cat/status/123");
});
