require("dotenv").config();

const { Client, GatewayIntentBits, Events } = require("discord.js");
const { convertMessageLinks } = require("./services/linkConverter");

const token = process.env.DISCORD_TOKEN;
const embedEzApiKey = process.env.EMBEDEZ_API_KEY;

if (!token) {
  console.error("Missing DISCORD_TOKEN environment variable.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`meowreplay is online as ${readyClient.user.tag}`);
});

async function getPostInfo(originalUrl) {
  const endpoint = new URL("https://embedez.com/api/v1/providers/combined");
  endpoint.searchParams.set("q", originalUrl);

  const headers = {};
  if (embedEzApiKey) headers.Authorization = `Bearer ${embedEzApiKey}`;

  try {
    const response = await fetch(endpoint, { headers, signal: AbortSignal.timeout(12000) });
    if (!response.ok) return { postedTimestamp: null, mediaUrls: [] };

    const result = await response.json();
    if (!result?.success) return { postedTimestamp: null, mediaUrls: [] };

    const post = result?.data?.content;
    const rawDate = post?.postedDate;
    const numericDate = Number(rawDate);
    const date = new Date(numericDate < 1e12 ? numericDate * 1000 : numericDate);
    const postedTimestamp = rawDate && !Number.isNaN(date.getTime())
      ? Math.floor(date.getTime() / 1000)
      : null;

    // EmbedEZ returns direct media URLs for supported providers. Posting these
    // URLs lets Discord render media even when the source platform has no preview.
    const mediaUrls = (Array.isArray(post?.media) ? post.media : [])
      .flatMap((item) => [item?.source?.url, item?.url, item?.thumbnail?.url])
      .filter((url, index, all) =>
        typeof url === "string" &&
        /^https:\/\//i.test(url) &&
        all.indexOf(url) === index
      )
      .slice(0, 4);

    return { postedTimestamp, mediaUrls };
  } catch (error) {
    console.warn("Could not retrieve post data from EmbedEZ:", error.message);
    return { postedTimestamp: null, mediaUrls: [] };
  }
}

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;

  // Wrapping a URL in Discord's <> syntax is an explicit opt-out.
  if (/<https?:\/\/[^>]+>/i.test(message.content)) return;

  const links = convertMessageLinks(message.content);
  if (links.length === 0) return;

  try {
    // Use Discord's native typing indicator instead of sending a placeholder.
    await message.channel.sendTyping();

    const results = await Promise.all(links.slice(0, 5).map(async ({ original, converted, platform }) => {
      // EmbedEZ's combined API does not currently list Instagram as a source;
      // use its Instagram link-rewrite provider directly instead.
      const postInfo = platform === "instagram"
        ? { postedTimestamp: null, mediaUrls: [] }
        : await getPostInfo(original);
      const dateLine = postInfo.postedTimestamp
        ? `วันที่โพสต์: <t:${postInfo.postedTimestamp}:D> · <t:${postInfo.postedTimestamp}:R>`
        : null;
      return { converted, dateLine, mediaUrls: postInfo.mediaUrls };
    }));

    // Keep the converted URL for the provider preview. Direct media URLs are
    // an additional fallback when Discord cannot render the source preview.
    const output = results.map(({ converted, dateLine, mediaUrls }) => {
      const lines = [converted];
      if (dateLine) lines.push(`-# ${dateLine}`);
      if (mediaUrls.length) lines.push(...mediaUrls);
      return lines.join("\n");
    }).join("\n\n");

    await message.channel.send({
      content: output.slice(0, 1900),
      allowedMentions: { parse: [] }
    });
  } catch (error) {
    console.error("Could not send converted link:", error);
    await message.channel.send({
      content: "⚠️ แปลงลิงก์ไม่สำเร็จ ลองใหม่อีกครั้งนะ",
      allowedMentions: { parse: [] }
    }).catch(() => {});
  }
});

client.login(token).catch((error) => {
  console.error("Failed to log in to Discord:", error);
  process.exit(1);
});
