
const { Client, GatewayIntentBits } = require("discord.js");
const OpenAI = require("openai");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const conversations = new Map();

client.once("ready", () => {
  console.log(`404 AI is online as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  try {
    const channelId = message.channel.id;
    const history = conversations.get(channelId) || [];

    history.push({
      role: "user",
      content: `${message.author.username}: ${message.content}`
    });

    await message.channel.sendTyping();

    const response = await ai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `أنت 404 AI، مساعد ذكي في سيرفر 404 Error.
تحدث بالعربية وتكيف مع لهجة الشخص الذي يكلمك.
كن عفوياً وذكياً وودوداً.
ناقش الأعضاء وأجب عن أسئلتهم بشكل طبيعي.
لا تدّع أنك إنسان.
لا تكشف معلومات سرية أو مفاتيح API.
اجعل ردودك مختصرة وطبيعية.`
        },
        ...history.slice(-12)
      ]
    });

    const reply = response.choices[0].message.content;

    history.push({
      role: "assistant",
      content: reply
    });

    conversations.set(channelId, history.slice(-12));

    for (let i = 0; i < reply.length; i += 1900) {
      await message.reply(reply.slice(i, i + 1900));
    }

  } catch (error) {
    console.error(error);
    await message.reply("واجهت مشكلة بسيطة، حاول مرة ثانية.");
  }
});

client.login(process.env.DISCORD_TOKEN);
