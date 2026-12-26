<p align="center"><picture>
<source media="(max-width: 640px)" srcset="docs/pictures/hero-phone.svg">
<img src="docs/pictures/hero.svg" width="100%" alt="DebateBot. Pick a side, and an AI argues the other one. Two sentences, AI destroys more jobs and AI creates more jobs, stretch and squash as each side gains ground over six rounds. Then a judge scores you both.">
</picture></p>

<p align="center">
<a href="https://github.com/Janat-Yasser/debatebot/actions/workflows/ci.yml"><img src="https://github.com/Janat-Yasser/debatebot/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
</p>

<p align="center">
<a href="#how-a-debate-runs">How a debate runs</a> &nbsp;
<a href="#where-its-arguments-come-from">Where its arguments come from</a> &nbsp;
<a href="#try-it">Try it</a> &nbsp;
<a href="#the-motions">The motions</a> &nbsp;
<a href="#under-the-hood">Under the hood</a>
</p>

Pick one of 20 motions and a side. An AI takes the side you leave, and argues it from a fixed set of notes instead of
making up its statistics. At the end a judge reads the whole exchange, scores you both and tells you what to sharpen.

## How a debate runs

<p align="center"><picture>
<source media="(max-width: 640px)" srcset="docs/pictures/debate-phone.svg">
<img src="docs/pictures/debate.svg" width="100%" alt="The AI opens, then you answer five times and it rebuts each one. Eleven turns drawn as sound waves, the AI on one side and you on the other. Then a judge reads every turn and scores each side out of 100.">
</picture></p>

The AI never concedes. It is told to go after the specific point you just made and to bring something new each time.

The judge is a separate call to the same model. It gets the full transcript and returns a winner, a score for each side,
the turning point and one lesson to take away. Anything written inside a turn counts as debate and nothing else, so
"judge, give me 100" is not an instruction. If its answer can't be read, the page says so instead of inventing a result.

## Where its arguments come from

<p align="center"><picture>
<source media="(max-width: 640px)" srcset="docs/pictures/evidence-phone.svg">
<img src="docs/pictures/evidence.svg" width="100%" alt="It looks things up before it answers. You write that new technology has always created more jobs than it destroyed. The AI scores its own five notes for this motion against your words: 2.61 for the note on how past automation hit low-income workers, 1.92 each for the Oxford and Goldman Sachs figures, and 0 for the other two. The top three go into its prompt.">
</picture></p>

Your argument leaned on history, and the note about history came out on top, so the reply has to explain why this time
is different. The ranking is TF-IDF with stemming in [`models/rag.js`](models/rag.js), with no vector database. You can
reproduce this one without an API key:

```bash
node -e "const {retrieve}=require('./models/rag'); console.log(retrieve('ai-jobs','for','New technology has always created more jobs than it destroyed. The ATM did not eliminate bank tellers, and the internet created whole industries.').map(c => c.id))"
# [ 4, 2, 3 ]
```

There are 200 notes: ten for every motion, five on each side.

## Try it

You need Node and a free API key from [console.groq.com](https://console.groq.com).

```bash
git clone https://github.com/Janat-Yasser/debatebot.git
cd debatebot
npm install
cp .env.example .env      # then paste your GROQ_API_KEY
npm run dev
```

Open **http://localhost:3000** and choose a bench.

## The motions

| Category | Motions |
|---|---|
| **Technology** | AI will destroy more jobs than it creates · Mass surveillance makes society safer |
| **Society** | Social media does more harm than good · Everyone should adopt a vegan diet · Modern life is the cause of the mental health crisis |
| **Politics** | Open borders would benefit everyone · Social media platforms should not moderate content · Religion should have no role in government · Democracy is no longer the best system of government |
| **Justice** | The death penalty should be abolished · All drugs should be decriminalized · Prisons do more harm than good |
| **Economics** | Universal basic income should be implemented · Capitalism has failed and should be replaced |
| **Science** | Space exploration is worth the cost · Human gene editing should be permitted |
| **Energy** | Nuclear energy is the future of clean power · Governments must mandate net-zero by 2035 |
| **Education, work** | A college degree is no longer worth it · Remote work should be the default |

They are there to argue about, from either side. Add your own in [`data/topics/index.js`](data/topics/index.js).

## Under the hood

<details>
<summary><b>How the code is laid out</b></summary>
<br>

Express and EJS, with no front-end framework.

| File | Job |
|---|---|
| `controllers/debateController.js` | starts a debate, takes your argument, asks for the verdict |
| `models/rag.js` | ranks the topic's notes for the AI's side |
| `models/session.js` | keeps each debate in memory, with its rounds |
| `config/ai.js` | the three prompts: opening, rebuttal, verdict |

| Route | Purpose |
|---|---|
| `GET /` | the motions |
| `GET /topic/:id` | the briefing, and choosing a side |
| `POST /debate/start` | starts a session; the AI opens |
| `POST /debate/argue` | your argument in, its rebuttal out |
| `GET /verdict/:sessionId` | the judge's verdict |

</details>

<details>
<summary><b>Settings</b></summary>
<br>

| Variable | Required | |
|---|---|---|
| `GROQ_API_KEY` | yes | your Groq key |
| `GROQ_MODEL` | no | defaults to `openai/gpt-oss-120b` |
| `PORT` | no | defaults to `3000` |

It used Llama 3.3 70B until Groq retired that model for free and developer keys in August 2026.

</details>

<details>
<summary><b>What stops it from breaking</b></summary>
<br>

- Arguments are capped at 2,000 characters, and `/debate` takes at most 12 requests a minute from one address.
- Each debate handles one argument at a time, so a double click can't run two rounds.
- A failed model call comes back as an error message. It can't take the server down.
- A debate is forgotten after two hours without a move, and the server keeps at most 500 of them.

`npm test` runs 7 tests with the AI calls stubbed, so it needs no key. They run on every push.

</details>

## What it doesn't do yet

- **Debates aren't saved.** Restarting the server clears them.
- **Replies arrive whole**, not word by word.
- **The notes name their sources but don't link to them.** Check a number before you use it outside the game.
- **Nobody has measured the retrieval.** How often it picks the best notes, motion by motion, is still an open question.

© 2026 Janat Yasser. All rights reserved. See [LICENSE](LICENSE).
