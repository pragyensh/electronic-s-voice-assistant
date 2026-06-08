# Provider Strategy

## Short Version

The app should be demo-safe first and benchmark-honest second.

- Demo-safe path: browser ASR/TTS so the loop works without API keys.
- Hindi-first path: Sarvam Speech-to-Text and Bulbul TTS.
- English low-latency path: Deepgram Nova/Flux STT.
- Baselines: OpenAI, Azure, and Google.

## Why Sarvam For Hindi

Hindi support is the evaluation hotspot. Browser ASR can work for simple phrases, but it is not reliable enough across machines, accents, and Hinglish. Sarvam is worth prioritizing because it is built around Indian languages, code-mixed speech, and Indian accents.

What to verify in benchmark:

- Hinglish phrases like "MCB trip ho jaata hai" and "AC cooling nahi kar raha".
- Appliance terms: compressor, drain pipe, gasket, thermostat, indoor unit.
- Noisy laptop-mic input.
- Time to first transcript token.
- Whether output is clean enough to search the KB without manual correction.

## Why Deepgram For English

Deepgram is a strong benchmark for conversational latency. Use it for English and also test Hindi as a comparison point, but do not assume it beats Sarvam for Indian-language support until measured.

## Why Not Only Browser

Browser ASR/TTS is free and fast, but evaluator machines and Chrome voice models vary. For a review task where Hindi quality is explicit, browser-only would look like avoiding the hardest part.

## Integration Shape

```mermaid
flowchart LR
  A["Mic audio"] --> B{"ASR provider"}
  B --> C["Browser fallback"]
  B --> D["Sarvam STT"]
  B --> E["Deepgram STT"]
  C --> F["Transcript"]
  D --> F
  E --> F
  F --> G["Node /api/ask"]
  G --> H["KB retrieval"]
  H --> I{"TTS provider"}
  I --> J["Browser fallback"]
  I --> K["Sarvam Bulbul"]
  I --> L["OpenAI/Azure baseline"]
```

## Next Implementation Step

Add two server endpoints once keys are available:

- `POST /api/asr`: accepts recorded audio and provider name, returns transcript.
- `POST /api/tts`: accepts answer text and provider name, returns audio bytes/base64.

Keep the current browser ASR/TTS path as fallback so the demo does not depend on network or account limits.
