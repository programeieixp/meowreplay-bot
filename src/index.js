require("dotenv").config();

const { Client, GatewayIntentBits, Events, EmbedBuilder } = require("discord.js");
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

const PLATFORM_STYLES = {
  tiktok: { label: "TikTok", emoji: "🎵", color: 0x111111 },
  x: { label: "X / Twitter", emoji: "𝕏", color: 0x202020 },
  twitter: { label: "X / Twitter", emoji: "𝕏", color: 0x202020 },
  instagram: { label: "Instagram", emoji: "📸", color: 0xE1306C },
  reddit: { label: "Reddit", emoji: "👽", color: 0xFF4500 }
};

client.once(Events.ClientReady, (readyClient) => {
  console.log(`meowreplay is online as ${readyClient.user.tag}`);
});

async function getPostedDate(originalUrl) {
  const endpoint = new URL("https://embedez.com/api/v1/providers/combined");
  endpoint.searchParams.set("q", originalUrl);

  const headers = {};
  if (embedEzApiKey) {
    headers.Authorization = `Bearer ${embedEzApiKey}`;
  }

  try {
    const response = await fetch(endpoint, { headers, signal: AbortSignal.timeout(10000) });
    if (!response.ok) return null;

    const result = await response.json();
    const postedDate = result?.data?.content?.postedDate;
    if (!result?.success || !postedDate) return null;

    const date = new Date(Number(postedDate));
    return Number.isNaN(date.getTime()) ? null : Math.floor(date.getTime() / 1000);
  } catch (error) {
    console.warn("Could not retrieve post date from EmbedEZ:", error.message);
    return null;
  }
}

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;

  // Wrapping a URL in Discord's <> syntax is an explicit opt-out.
  if (/<https?:\/\/[^>]+>/i.test(message.content)) return;

  const links = convertMessageLinks(message.content);
  if (links.length === 0) return;

  let processingMessage;

  try {
    processingMessage = await message.reply({
      content: "⏳ กำลังคิด... กำลังแปลงลิงก์ให้มึงอยู่",
      allowedMentions: { parse: [] }
    });

    const embeds = await Promise.all(links.slice(0, 10).map(async ({ platform, original, converted }) => {
      const postedTimestamp = await getPostedDate(original);
      const style = PLATFORM_STYLES[platform.toLowerCase()] || {
        label: platform,
        emoji: "🔗",
        color: 0x5865F2
      };

      const dateText = postedTimestamp
        ? `<t:${postedTimestamp}:D>  ·  <t:${postedTimestamp}:R>`
        : "ไม่พบข้อมูลวันที่โพสต์";

      return new EmbedBuilder()
        .setColor(style.color)
        .setAuthor({ name: `${style.emoji}  ${style.label}` })
        .setDescription(`**วันที่โพสต์**\n${dateText}\n\n[เปิดโพสต์ ↗](${converted})`)
        .setFooter({ text: "meowreplay  •  Social Link Preview" });
    }));

    await processingMessage.edit({
      content: links.slice(0, 10).map(({ converted }) => converted).join("\n"),
      embeds,
      allowedMentions: { parse: [] }
    });
  } catch (error) {
    console.error("Could not send converted link reply:", error);

    if (processingMessage) {
      await processingMessage.edit({
        content: "⚠️ แปลงลิงก์ไม่สำเร็จ ลองใหม่อีกครั้งนะ",
        embeds: []
      }).catch(() => {});
    }
  }
});

client.login(token).catch((error) => {
  console.error("Failed to log in to Discord:", error);
  process.exit(1);
});
