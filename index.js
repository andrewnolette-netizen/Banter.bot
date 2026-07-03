require("dotenv").config();

const { App } = require("@slack/bolt");
const axios = require("axios");

const commands = [
  { name: "/banterbot-help", desc: "Show this menu", category: "General" },
  { name: "/banterbot-ping", desc: "Check if the bot is alive and see latency", category: "General" },
  { name: "/banterbot-qotd", desc: "Get the quote of the day", category: "General" },
  { name: "/banterbot-trivia", desc: "Get a random trivia question", category: "General" },
  { name: "/banterbot-joke", desc: "Get a random joke", category: "General" },
  { name: "/banterbot-catfact", desc: "Get a random cat fact", category: "General" },

  { name: "/banterbot-urban", desc: "Look up a term on Urban Dictionary", category: "Utility" },
  { name: "/banterbot-weather", desc: "Get weather info for a city", category: "Utility" },
  { name: "/banterbot-poll", desc: "Create a quick poll", category: "Utility" },

  { name: "/banterbot-hackerize", desc: "Turn your text into l33t hacker speak", category: "Fun & Banter" },
  { name: "/banterbot-rate", desc: "Get something rated out of 10", category: "Fun & Banter" },
  { name: "/banterbot-fight", desc: "Pit two things against each other", category: "Fun & Banter" },
  { name: "/banterbot-fortune", desc: "Get a random fortune", category: "Fun & Banter" }
];



const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  appToken: process.env.SLACK_APP_TOKEN,
  socketMode: true
});

app.command("/banterbot-ping", async ({ command, ack, respond }) => {
  const start = Date.now();
  await ack();
  const latency = Date.now() - start;
  await respond({ text: `Pong!\nLatency: ${latency}ms` });
});

(async () => {
  await app.start();
  console.log("bot is running!");
})();

app.command("/banterbot-catfact", async ({ ack, respond }) => {
  await ack();

  try {
    const response = await axios.get("https://catfact.ninja/fact");
    await respond({ text: `Cat Fact:\n${response.data.fact}` });
  } catch (err) {
    await respond({ text: "Failed to fetch a cat fact." });
  }
});

app.command("/banterbot-joke", async ({ ack, respond }) => {
  await ack();

  try {
    const response = await axios.get("https://official-joke-api.appspot.com/random_joke");
    await respond({
      text:
`${response.data.setup}

${response.data.punchline}`
    });
  } catch (err) {
    await respond({ text: "Failed to fetch a joke." });
  }
});

app.command("/banterbot-hackerize", async ({ command, ack, respond }) => {
  await ack();

  const leetMap = {
    a: ["4", "@"], b: ["8"], e: ["3"], g: ["9"],
    i: ["1", "!"], l: ["1"], o: ["0"], s: ["5", "$"],
    t: ["7"], z: ["2"]
  };

  const input = command.text?.trim() || "hello world";

  const hacked = input
    .toLowerCase()
    .split("")
    .map(char => {
      const options = leetMap[char];
      if (!options) return char;
      return options[Math.floor(Math.random() * options.length)];
    })
    .join("");

  await respond({ text: `👨‍💻 \`${hacked}\`` });
});

app.command("/banterbot-rate", async ({ command, ack, respond }) => {
  await ack();

  const thing = command.text?.trim();
  if (!thing) {
    return respond({ text: "Usage: `/banterbot-rate pineapple on pizza`" });
  }

  // Simple hash so the same input always gets the same score/comment
  let hash = 0;
  for (const char of thing) hash = (hash * 31 + char.charCodeAt(0)) % 1000;

  const score = hash % 11;
  const commentBank = {
    low: ["hard pass", "yikes", "not it, chief", "needs work"],
    mid: ["it's fine I guess", "mid, but respectable", "solid middle-of-the-road choice"],
    high: ["chef's kiss", "no notes", "immaculate", "elite tier"]
  };

  const tier = score <= 3 ? "low" : score <= 7 ? "mid" : "high";
  const comment = commentBank[tier][hash % commentBank[tier].length];

  await respond({ text: `📊 I rate "*${thing}*" a *${score}/10* — ${comment}` });
});

app.command("/banterbot-fight", async ({ command, ack, respond }) => {
  await ack();

  const raw = command.text?.trim();
  if (!raw || !raw.includes(" vs ")) {
    return respond({ text: "Usage: `/banterbot-fight cats vs dogs`" });
  }

  const parts = raw.split(" vs ").map(s => s.trim()).filter(Boolean);
  if (parts.length !== 2) {
    return respond({ text: "I can only handle exactly two fighters. Try: `cats vs dogs`" });
  }

  const [a, b] = parts;
  const winner = Math.random() < 0.5 ? a : b;
  const loser = winner === a ? b : a;

  const finishers = [
    `${winner} absolutely demolished ${loser}.`,
    `${winner} won, but ${loser} put up a good fight.`,
    `It was close, but ${winner} takes it.`,
    `${winner} wins by a landslide. ${loser} never stood a chance.`
  ];
  const finisher = finishers[Math.floor(Math.random() * finishers.length)];

  await respond({ text: `⚔️ *${a}* vs *${b}*...\n🏆 ${finisher}` });
});

const fallbackFortunes = [
  "A closed mouth gathers no foot.",
  "You will find what you're not looking for.",
  "The best time to plant a tree was 20 years ago. The second best time is now.",
  "Fortune favors the bold, but this bot favors chaos."
];

app.command("/banterbot-fortune", async ({ ack, respond }) => {
  await ack();

  try {
    const response = await axios.get("https://yerkee.com/api/fortune", { timeout: 3000 });
    const fortune = response.data?.fortune;
    if (!fortune) throw new Error("Empty fortune");
    await respond({ text: `🥠 ${fortune}` });
  } catch (err) {
    const backup = fallbackFortunes[Math.floor(Math.random() * fallbackFortunes.length)];
    await respond({ text: `🥠 ${backup}` });
  }
});

app.command("/banterbot-qotd", async ({ ack, respond }) => {
  await ack();
  try {
    const response = await axios.get("https://zenquotes.io/api/today", { timeout: 3000 });
    const q = response.data[0];
    await respond({ text: `💬 "${q.q}"\n— ${q.a}` });
  } catch (err) {
    await respond({ text: "Couldn't fetch today's quote." });
  }
});

app.command("/banterbot-trivia", async ({ ack, respond }) => {
  await ack();
  try {
    const response = await axios.get("https://opentdb.com/api.php?amount=1", { timeout: 3000 });
    const q = response.data.results[0];
    await respond({ text: `🧠 *Trivia (${q.category})*\n${q.question}` });
  } catch (err) {
    await respond({ text: "Trivia machine is broken right now." });
  }
});

app.command("/banterbot-urban", async ({ command, ack, respond }) => {
  await ack();
  const term = command.text?.trim();
  if (!term) return respond({ text: "Usage: `/banterbot-urban <term>`" });

  try {
    const response = await axios.get(`https://api.urbandictionary.com/v0/define?term=${encodeURIComponent(term)}`, { timeout: 3000 });
    const def = response.data.list?.[0];
    if (!def) return respond({ text: `No definition found for "${term}".` });
    await respond({ text: `📖 *${term}*\n${def.definition}` });
  } catch (err) {
    await respond({ text: "Urban Dictionary lookup failed." });
  }
});

app.command("/banterbot-weather", async ({ command, ack, respond }) => {
  await ack();
  const city = command.text?.trim();
  if (!city) return respond({ text: "Usage: `/banterbot-weather <city>`" });

  try {
    const response = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=%C+%t`, { timeout: 3000 });
    await respond({ text: `🌤️ ${city}: ${response.data}` });
  } catch (err) {
    await respond({ text: "Couldn't fetch weather right now." });
  }
});

app.command("/banterbot-poll", async ({ command, ack, respond, client }) => {
  await ack();
  const question = command.text?.trim();
  if (!question) return respond({ text: "Usage: `/banterbot-poll <question>`" });

  const result = await client.chat.postMessage({
    channel: command.channel_id,
    text: `📊 *Poll:* ${question}`
  });

  await client.reactions.add({ channel: command.channel_id, timestamp: result.ts, name: "thumbsup" });
  await client.reactions.add({ channel: command.channel_id, timestamp: result.ts, name: "thumbsdown" });
});

app.command("/banterbot-help", async ({ ack, respond }) => {
  await ack();

  const categories = [...new Set(commands.map(c => c.category))];
  const sections = categories.map(cat => {
    const items = commands
      .filter(c => c.category === cat)
      .map(c => `\`${c.name}\` — ${c.desc}`)
      .join("\n");
    return `*${cat}:*\n${items}`;
  });

  await respond({ text: `🤖 *BanterBot Help*\n\n${sections.join("\n\n")}` });
});