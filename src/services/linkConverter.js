const HOSTS = {
  x: new Set(["x.com", "www.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"]),
  tiktok: new Set(["tiktok.com", "www.tiktok.com", "m.tiktok.com", "vt.tiktok.com", "vm.tiktok.com"]),
  instagram: new Set(["instagram.com", "www.instagram.com"]),
  reddit: new Set(["reddit.com", "www.reddit.com", "old.reddit.com", "new.reddit.com", "redd.it", "www.redd.it"])
};

const REWRITES = {
  x: "fxtwitter.com",
  tiktok: "vxtiktok.com",
  instagram: "ddinstagram.com",
  reddit: "vxreddit.com"
};

const URL_PATTERN = /https?:\/\/[^\s<>]+/gi;

function detectPlatform(url) {
  const host = url.hostname.toLowerCase().replace(/:\d+$/, "");

  for (const [platform, domains] of Object.entries(HOSTS)) {
    if (!domains.has(host)) continue;

    // TikTok short links use an opaque share code instead of /@user/video/id.
    if (platform === "tiktok" && (host === "vt.tiktok.com" || host === "vm.tiktok.com")) {
      return /^\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname) ? platform : null;
    }

    if (platform === "x" && !/\/[^/]+\/status\/\d+/i.test(url.pathname)) return null;
    if (platform === "tiktok" && !/\/@[^/]+\/(video|photo)\/\d+/i.test(url.pathname)) return null;
    if (platform === "instagram" && !/^\/(p|reel|reels|tv)\/[a-zA-Z0-9_-]+/i.test(url.pathname)) return null;
    if (platform === "reddit" && host.includes("redd.it") && !/^\/[a-zA-Z0-9]+/i.test(url.pathname)) return null;
    if (platform === "reddit" && host.includes("reddit.com") && !/^\/r\/[^/]+\/comments\//i.test(url.pathname)) return null;

    return platform;
  }

  return null;
}

function convertLink(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const platform = detectPlatform(url);
  if (!platform) return null;

  url.hostname = REWRITES[platform];
  url.protocol = "https:";
  return { platform, original: raw, converted: url.toString() };
}

function convertMessageLinks(content) {
  const results = [];
  const seen = new Set();

  for (const match of content.matchAll(URL_PATTERN)) {
    const raw = match[0].replace(/[),.!?;:]+$/, "");
    const converted = convertLink(raw);
    if (!converted || seen.has(converted.converted)) continue;
    seen.add(converted.converted);
    results.push(converted);
  }

  return results;
}

module.exports = { convertLink, convertMessageLinks };
