# Banter.bot 🤖

A Slack bot built with Bolt.js that brings jokes, trivia, polls, and general chaos to your workspace.

## Features

**General**
- `/banterbot-help` - Show all commands
- `/banterbot-ping` - Check if the bot is alive and see latency
- `/banterbot-qotd` - Get the quote of the day
- `/banterbot-trivia` - Get a random trivia question
- `/banterbot-joke` - Get a random joke
- `/banterbot-catfact` - Get a random cat fact

**Utility**
- `/banterbot-urban` - Look up a term on Urban Dictionary
- `/banterbot-weather ` - Get weather info for a city
- `/banterbot-poll` - Create a quick poll

**Fun & Banter**
- `/banterbot-hackerize` - Turn your text into l33t hacker speak
- `/banterbot-rate` - Get something rated out of 10
- `/banterbot-fight` - Pit two things against each other (`x vs y`)
- `/banterbot-fortune` - Get a random fortune

## Setup

1. Clone the repo:
```bash
   git clone https://github.com/andrewnolette-netizen/Banter.bot.git
   cd Banter.bot
```

2. Install dependencies:
```bash
   npm install
```

3. Copy `.env.example` to `.env` and fill in your Slack tokens:
```bash
   cp .env.example .env
```

4. Run the bot:
```bash
   node index.js
```

## Requirements

- Node.js
- A Slack app with Socket Mode enabled
- `chat:write` and `reactions:write` scopes (needed for `/banterbot-poll`)

## Built With

- [Slack Bolt.js](https://slack.dev/bolt-js/)
- [Axios](https://axios-http.com/)