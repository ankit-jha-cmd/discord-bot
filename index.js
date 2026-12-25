require("dotenv").config(); // loads .env
const { Client, GatewayIntentBits } = require("discord.js");
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once("clientReady", () => {
  console.log(`connected as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.content) return; // skip bots and empty messages

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: message.content,
    });
    await message.reply((response.text || "No answer.").slice(0, 2000)); // Discord's limit
  } catch (error) {
    console.error(error);
  }
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName === "ping") await interaction.reply("pong");
});

client.login(process.env.DISCORD_TOKEN);