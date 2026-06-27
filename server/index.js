// ─────────────────────────────────────────────
//  MoodJokes – Express Backend
//  Uses Groq API (free tier)
// ─────────────────────────────────────────────

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const https   = require('https');
const path    = require('path');

const app     = express();
const PORT    = process.env.PORT || 3000;
const API_KEY = process.env.GROQ_API_KEY;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/joke', async (req, res) => {
  if (!API_KEY || API_KEY === 'YOUR_GROQ_KEY_HERE') {
    return res.status(500).json({ error: 'Server is missing a valid GROQ_API_KEY in .env' });
  }

  const { mood, type } = req.body;
  if (!mood) return res.status(400).json({ error: 'mood is required' });

  const MOOD_PROMPTS = {
    happy:   'light-hearted and uplifting that will make someone laugh out loud',
    sad:     'comforting and gently funny to cheer someone up who is sad',
    angry:   'absurdist and cathartic that helps diffuse anger with laughter',
    silly:   'wonderfully weird, random, and nonsensical',
    nervous: 'calming, reassuring, and gently funny to ease anxiety',
    bored:   'surprising with an unexpected twist that shocks with its cleverness',
  };

  const TYPE_PROMPTS = {
    any:      '',
    dad:      'as a classic dad joke (groan-worthy pun style)',
    pun:      'as a clever wordplay pun joke',
    oneliner: 'as a snappy one-liner (setup and punchline in one sentence or very short)',
    dark:     'as dark humor (clever and edgy but not offensive)',
    tech:     'as a tech/programming joke for developers',
  };

  const moodPrompt = MOOD_PROMPTS[mood] || MOOD_PROMPTS.happy;
  const typePrompt = TYPE_PROMPTS[type] ? ` Format it ${TYPE_PROMPTS[type]}.` : '';

  const randomSeed = Math.random().toString(36).substring(7);
const userPrompt = `[seed:${randomSeed}] Generate a UNIQUE, DIFFERENT, ORIGINAL joke every single time. Never repeat jokes.
The joke must be ${moodPrompt}, for someone feeling ${mood}.${typePrompt}
Pick a random topic — animals, food, work, school, science, sports, daily life, etc.
The joke MUST have a clear setup and punchline.
Return ONLY valid JSON with no markdown, no backticks, no extra text:
{"setup":"<setup here>","punchline":"<punchline here>"}
Be original, genuinely funny, keep each part under 120 words.`;

  const payload = JSON.stringify({
   model: 'llama-3.1-8b-instant',
    max_tokens: 300,
    messages: [{ role: 'user', content: userPrompt }]
  });

  const options = {
    hostname: 'api.groq.com',
    path: '/openai/v1/chat/completions',
    method: 'POST',
    headers: {
      'Content-Type':   'application/json',
      'Content-Length': Buffer.byteLength(payload),
      'Authorization':  `Bearer ${API_KEY}`
    }
  };

  const apiReq = https.request(options, (apiRes) => {
    let data = '';
    apiRes.on('data', chunk => { data += chunk; });
    apiRes.on('end', () => {
      try {
        const parsed = JSON.parse(data);
        if (apiRes.statusCode !== 200) {
          return res.status(apiRes.statusCode).json({
            error: parsed.error?.message || 'Groq API error'
          });
        }

        const rawText = parsed.choices?.[0]?.message?.content || '';
        let joke;
        try {
          joke = JSON.parse(rawText.replace(/```json|```/g, '').trim());
        } catch {
          const sm = rawText.match(/"setup"\s*:\s*"((?:[^"\\]|\\.)*)"/);
          const pm = rawText.match(/"punchline"\s*:\s*"((?:[^"\\]|\\.)*)"/);
          if (sm && pm) joke = { setup: sm[1], punchline: pm[1] };
          else return res.status(500).json({ error: 'Could not parse joke from AI response' });
        }

        res.json({ joke });
      } catch (err) {
        res.status(500).json({ error: 'Failed to parse response: ' + err.message });
      }
    });
  });

  apiReq.on('error', err => res.status(500).json({ error: err.message }));
  apiReq.write(payload);
  apiReq.end();
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 MoodJokes server running at http://localhost:${PORT}`);
  console.log(`   Groq API key loaded: ${API_KEY ? '✅ Yes' : '❌ Missing – check .env'}\n`);
});
