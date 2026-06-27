# MoodJokes 🎭 – AI Joke Generator

An AI-powered joke generator with a **secure Node.js/Express backend** that proxies
calls to the Anthropic API so your API key is never exposed in the browser.

---

## Project Structure

```
moodjokes/
├── server/
│   └── index.js          ← Express backend (API proxy)
├── public/
│   └── index.html        ← Frontend (calls /api/joke on your server)
├── .env.example          ← Copy this to .env and add your key
├── .gitignore            ← Keeps .env and node_modules out of git
├── package.json
└── README.md
```

---

## Setup (3 steps)

### 1. Install dependencies
```bash
npm install
```

### 2. Add your API key
```bash
# Copy the example file
cp .env.example .env

# Open .env and replace the placeholder:
# ANTHROPIC_API_KEY=sk-ant-YOUR_REAL_KEY_HERE
```

### 3. Start the server
```bash
# Production
npm start

# Development (auto-restarts on file changes)
npm run dev
```

Then open **http://localhost:3000** in your browser. Done! 🚀

---

## How it works

```
Browser  ──POST /api/joke──▶  Express Server  ──▶  Anthropic API
  ▲                                                      │
  └──────────── { joke: { setup, punchline } } ◀────────┘
```

- The browser **never touches** the Anthropic API directly
- Your API key lives only in `.env` on the server
- CORS is enabled so the frontend and backend can communicate

---

## API Endpoint

**POST** `/api/joke`

Request body:
```json
{ "mood": "happy", "type": "dad" }
```

Moods: `happy` | `sad` | `angry` | `silly` | `nervous` | `bored`  
Types: `any` | `dad` | `pun` | `oneliner` | `dark` | `tech`

Response:
```json
{
  "joke": {
    "setup": "Why don't scientists trust atoms?",
    "punchline": "Because they make up everything!"
  }
}
```

---

## Tips

- Never commit `.env` to Git (`.gitignore` handles this)
- For deployment (Render, Railway, Heroku), set `ANTHROPIC_API_KEY` as an environment variable in the dashboard instead of uploading `.env`
