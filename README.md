# ElectroCare Voice Support Bot

Working prototype for a customer support voice bot that troubleshoots common electrical equipment problems across ACs, washing machines, refrigerators, microwaves, and geysers.

The first version is intentionally scoped for a 2-day interview task: a working voice loop, a small bilingual knowledge base, clear provider choices, and notes on how to extend it.

## What It Does

- Listens to a user in English or Hindi.
- Transcribes the speech in the browser for the zero-key prototype path.
- Sends the transcript to a Node.js API.
- Searches a small troubleshooting knowledge base.
- Returns a concise support-agent style answer.
- Speaks the answer back to the user.

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Demo ASR: Browser Web Speech API for zero-key local loop
- Demo TTS: Browser speechSynthesis for zero-key local loop
- Hindi benchmark target: Sarvam Speech-to-Text + Sarvam Bulbul TTS
- English low-latency benchmark target: Deepgram Nova/Flux STT
- Knowledge base: Local JSON with 12 common issues and bilingual responses

Browser ASR/TTS is intentionally treated as a fallback, not the final Hindi story. The review-ready path is hybrid: keep the browser loop for reliability during the live demo, then benchmark Sarvam, Deepgram, OpenAI, Azure, and Google with the same English and Hindi test script.

## Local Setup

```bash
npm install
npm run dev
```

Then open:

- Web app: `http://localhost:5173`
- API health: `http://localhost:5050/health`

Create `.env` from `.env.example` if you want to change ports or add cloud credentials.

## Repository Setup

This Codex environment does not currently expose `git` or `gh`, so the remote GitHub repo still needs to be linked from your machine or GitHub Desktop. The exact steps are in [docs/REPO_SETUP.md](docs/REPO_SETUP.md).

Recommended repo name:

```text
electrocare-voice-support-bot
```

## Useful Docs

- [Workflow](docs/WORKFLOW.md)
- [Provider strategy](docs/PROVIDER_STRATEGY.md)
- [ASR/TTS benchmark notes](docs/BENCHMARK_NOTES.md)
- [Review call walkthrough](docs/CALL_WALKTHROUGH.md)

## Voice Workflow

```mermaid
flowchart LR
  A["User speaks"] --> B["ASR: browser demo, Sarvam Hindi, Deepgram English"]
  B --> C["React transcript state"]
  C --> D["POST /api/ask"]
  D --> E["Node knowledge search"]
  E --> F["Ranked troubleshooting answer"]
  F --> G["React conversation UI"]
  G --> H["TTS: browser demo, Sarvam/OpenAI/Azure benchmark"]
  H --> I["User hears answer"]
```

## Review Call Story

1. Start with the working loop: mic, transcript, answer, spoken reply.
2. Show English and Hindi.
3. Be honest that browser Hindi ASR can be weak and is only the zero-key fallback.
4. Explain the benchmark plan: Sarvam for Hindi/code-mixed speech, Deepgram for English low latency, OpenAI/Azure/Google as baselines.
5. Show retrieval: local KB with phrase, token, bigram, and fuzzy matching; embeddings/vector search is the next upgrade.
6. Show how adding new equipment problems is just a knowledge-base entry.

## Immediate Reply To Send

```text
Hi Ankit,

Thank you for moving me to the next round. I am in and happy to build the customer support voice bot prototype by Wednesday, 10 June, late evening.

No blockers from my side right now. I will keep the scope focused: React frontend, Node backend, a working voice loop in English and Hindi, a small troubleshooting knowledge base, and benchmark notes for ASR/TTS choices with special attention to Hindi quality and latency.

Please feel free to create the WhatsApp group with the engineering manager. I will use it for quick clarifying questions if anything comes up while building.

Regards,
Pragyensh
```
