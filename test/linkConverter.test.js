const test = require("node:test");
const assert = require("node:assert/strict");
const { convertLink, convertMessageLinks } = require("../src/services/linkConverter");

test("rewrites supported public post URLs to EmbedEZ domains", () => {
  assert.equal(convertLink("https://www.tiktok.com/@cat/video/123").converted, "https://tiktokez.com/@cat/video/123");
  assert.equal(convertLink("https://x.com/cat/status/123").converted, "https://xeezz.com/cat/status/123");
  assert.equal(convertLink("https://www.reddit.com/r/cats/comments/abc/title/").converted, "https://redditez.com/r/cats/comments/abc/title/");
  assert.equal(convertLink("https://www.instagram.com/reel/ABC123/").converted, "https://instagramez.com/reel/ABC123/");
  assert.equal(
    convertLink("https://www.instagram.com/reel/De_6hhOhgqm/?jplx=dGI4NDExc3RmeGF6").converted,
    "https://instagramez.com/reel/De_6hhOhgqm/"
  );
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

test("recognizes additional EmbedEZ-supported platforms", () => {
  const cases = [
    ["https://www.ifunny.co/video/abc", "ifunny"],
    ["https://www.snapchat.com/spotlight/abc", "snapchat"],
    ["https://imgur.com/gallery/abc", "imgur"],
    ["https://www.bilibili.com/video/BVabc", "bilibili"],
    ["https://weibo.com/123/abc", "weibo"],
    ["https://www.pinterest.com/pin/123/", "pinterest"],
    ["https://www.newgrounds.com/portal/view/123", "newgrounds"],
    ["https://www.douyin.com/video/123", "douyin"],
    ["https://www.xiaohongshu.com/explore/abc", "xiaohongshu"],
    ["https://bsky.app/profile/example.com/post/abc", "bluesky"],
    ["https://www.twitch.tv/videos/123", "twitch"],
    ["https://www.pixiv.net/artworks/123", "pixiv"],
    ["https://kick.com/example", "kick"],
    ["https://www.tumblr.com/example/123", "tumblr"],
    ["https://coub.com/view/abc", "coub"],
    ["https://www.dumpert.nl/item/123", "dumpert"]
  ];

  for (const [url, platform] of cases) {
    assert.equal(convertLink(url)?.platform, platform, url);
  }
});

test("accepts alternate TikTok and Instagram share URL paths", () => {
  assert.equal(convertLink("https://www.tiktok.com/t/ZT123/")?.platform, "tiktok");
  assert.equal(convertLink("https://www.instagram.com/share/reel/ABC123/")?.platform, "instagram");
});
