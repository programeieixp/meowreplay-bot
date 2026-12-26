const PROVIDERS = {
  x: {
    hosts: ["x.com", "www.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"],
    rewrite: "xeezz.com",
    match: (url) => /\/[^/]+\/status\/\d+/i.test(url.pathname)
  },
  tiktok: {
    hosts: ["tiktok.com", "www.tiktok.com", "m.tiktok.com", "vt.tiktok.com", "vm.tiktok.com"],
    rewrite: "tiktokez.com",
    match: (url) => /\/@[^/]+\/(video|photo)\/\d+/i.test(url.pathname) ||
      /^(vt|vm)\.tiktok\.com$/i.test(url.hostname)
  },
  instagram: {
    hosts: ["instagram.com", "www.instagram.com"],
    rewrite: "instagramez.com",
    // Accept posts, Reels, carousel posts, and shared story URLs.
    match: (url) => /^\/(p|reel|reels|tv|stories)\//i.test(url.pathname)
  },
  reddit: {
    hosts: ["reddit.com", "www.reddit.com", "old.reddit.com", "new.reddit.com", "redd.it", "www.redd.it"],
    rewrite: "redditez.com",
    match: (url) => /(^redd\.it$|^www\.redd\.it$)/i.test(url.hostname) ||
      /^\/r\/[^/]+\/comments\//i.test(url.pathname) ||
      /^\/comments\//i.test(url.pathname)
  },
  ifunny: { hosts: ["ifunny.co", "www.ifunny.co"], rewrite: "ifunnyez.co" },
  snapchat: { hosts: ["snapchat.com", "www.snapchat.com", "t.snapchat.com"], rewrite: "snapchatez.com" },
  imgur: { hosts: ["imgur.com", "www.imgur.com", "i.imgur.com"], rewrite: "imgurez.com" },
  bilibili: { hosts: ["bilibili.com", "www.bilibili.com", "m.bilibili.com", "b23.tv"], rewrite: "bilibiliez.com" },
  weibo: { hosts: ["weibo.com", "www.weibo.com", "m.weibo.cn"], rewrite: "weiboez.com" },
  pinterest: { hosts: ["pinterest.com", "www.pinterest.com", "pin.it"], rewrite: "pinterestez.com" },
  newgrounds: { hosts: ["newgrounds.com", "www.newgrounds.com"], rewrite: "newgroundsez.com" },
  douyin: { hosts: ["douyin.com", "www.douyin.com", "v.douyin.com"] },
  xiaohongshu: { hosts: ["xiaohongshu.com", "www.xiaohongshu.com", "xhslink.com"] },
  bluesky: { hosts: ["bsky.app", "www.bsky.app"] },
  twitch: { hosts: ["twitch.tv", "www.twitch.tv", "clips.twitch.tv"] },
  pixiv: { hosts: ["pixiv.net", "www.pixiv.net"] },
  kick: { hosts: ["kick.com", "www.kick.com"] },
  deviantart: { hosts: ["deviantart.com", "www.deviantart.com"] },
  tumblr: { hosts: ["tumblr.com", "www.tumblr.com"] },
  coub: { hosts: ["coub.com", "www.coub.com"] },
  dumpert: { hosts: ["dumpert.nl", "www.dumpert.nl"] },
  fediverse: { hosts: [] }
};

const URL_PATTERN = /https?:\/\/[^\s<>]+/gi;

function normalizeHost(hostname) {
  return hostname.toLowerCase().replace(/^www\./, "").replace(/:\d+$/, "");
}

function detectProvider(url) {
  const host = normalizeHost(url.hostname);

  for (const [platform, provider] of Object.entries(PROVIDERS)) {
    const hosts = provider.hosts.map(normalizeHost);
    const isFediverse = platform === "fediverse" &&
      !hosts.includes(host) &&
      (/^\/@[^/]+\/\d+/.test(url.pathname) ||
       /^\/users\/[^/]+\/statuses\/\d+/.test(url.pathname));
    if (!hosts.includes(host) && !isFediverse) continue;
    // TikTok and Instagram have many share URL shapes; let their provider
    // validate the post instead of rejecting unfamiliar paths in our bot.
    if (provider.match && !provider.match(url) &&
        platform !== "instagram" && platform !== "tiktok") continue;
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

  const platform = detectProvider(url);
  if (!platform) return null;

  const rewrite = PROVIDERS[platform].rewrite;
  if (rewrite) {
    // Instagram tracking/share query parameters (for example jplx, igsh)
    // are not needed to identify a Reel/Post and can trigger unwanted redirects.
    if (platform === "instagram") {
      url.search = "";
      url.hash = "";
    }
    // Keep the post path while rewriting to the EmbedEZ provider.
    url.hostname = rewrite;
    url.protocol = "https:";
    url.port = "";
  }

  return { platform, original: raw, converted: rewrite ? url.toString() : raw };
}

function convertMessageLinks(content) {
  const results = [];
  const seen = new Set();

  for (const match of content.matchAll(URL_PATTERN)) {
    const raw = match[0].replace(/[),.!?;:]+$/, "");
    const converted = convertLink(raw);
    if (!converted || seen.has(converted.original)) continue;
    seen.add(converted.original);
    results.push(converted);
  }

  return results;
}

module.exports = { convertLink, convertMessageLinks, detectProvider };
