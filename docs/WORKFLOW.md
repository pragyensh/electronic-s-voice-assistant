# Voice Bot Workflow

## Prototype Loop

1. User selects English or Hindi.
2. User taps the microphone.
3. React starts browser speech recognition with `en-IN` or `hi-IN` for the zero-key demo path.
4. Interim transcript appears immediately so the user is not left in silence.
5. Final transcript is sent to the Node API at `POST /api/ask`.
6. The API normalizes the text, ranks knowledge-base entries, and returns the best answer.
7. React adds the answer to the conversation and speaks it with browser TTS in demo mode.
8. The UI returns to ready state for the next question.

## Why This Shape

Voice demos fail quickly if setup friction is high. Browser ASR/TTS gives a working end-to-end loop without waiting for service keys, billing approval, or SDK setup. The backend still owns the reasoning and knowledge lookup, so later ASR/TTS providers can be swapped in cleanly.

The honest caveat: browser Hindi ASR is not strong enough to be the final Hindi choice. It is useful as a fallback, but the review-ready benchmark should test Sarvam first for Hindi/Hinglish/code-mixed speech, Deepgram first for English low-latency STT, and OpenAI/Azure/Google as cross-check baselines.

## Provider Plan

| Layer | Demo default | Hindi benchmark target | English benchmark target | Why |
| --- | --- | --- | --- | --- |
| ASR | Browser Web Speech | Sarvam Speech-to-Text | Deepgram Nova/Flux | Sarvam is focused on Indian languages and code-switching; Deepgram is strong for low-latency conversational STT. |
| TTS | Browser speechSynthesis | Sarvam Bulbul | Sarvam, OpenAI, Azure | Hindi voice quality matters more than convenience; browser voices vary by OS. |
| Retrieval | Local fuzzy KB | Same | Same | Small KB is enough for the task; embeddings can come later. |

## Extension Points

- Add new problems in `apps/api/data/knowledge-base.json`.
- Replace search scoring in `apps/api/src/knowledge.js` with embeddings or a vector database once the KB grows.
- Add server-side ASR endpoint for uploaded audio once Sarvam/Deepgram keys are available.
- Add server-side TTS endpoint that returns audio blobs once the TTS winner is selected.
- Add call logs, feedback, and handoff to a human agent.

## Latency Strategy

- Show interim transcript while listening.
- Keep answer generation deterministic and local for the demo.
- Keep answers short enough to speak naturally.
- Avoid long silent gaps: update status from listening to thinking to speaking.
- Cache common answers in memory.
- Use streaming ASR/TTS for the cloud path so the bot can respond before long silence builds up.
