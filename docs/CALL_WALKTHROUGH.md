# Review Call Walkthrough

## 30-45 Minute Flow

1. Problem framing: voice support bot for electrical equipment troubleshooting.
2. Live demo: English AC issue.
3. Live demo: Hindi washing machine or refrigerator issue.
4. Architecture: React voice loop, Node API, local knowledge base.
5. Latency handling: interim transcript, short answers, local lookup, visible states.
6. Provider judgment: browser is fallback, Sarvam is the Hindi-first benchmark, Deepgram is the English low-latency benchmark, OpenAI/Azure/Google are baselines.
7. Retrieval judgment: current fuzzy KB ranking is enough for 12 issues; embeddings/vector search is the next step when the KB grows.
8. Code walkthrough: frontend voice loop, API route, knowledge ranking.
9. Extension plan: cloud ASR/TTS, embeddings, ticket creation, human handoff.

## AI Tool Disclosure

Use this if they ask:

```text
I used Codex as an engineering assistant for scaffolding, code review, and documentation. I still kept the architecture, scope decisions, and provider tradeoff notes explicit so I can explain the workflow end to end.
```
