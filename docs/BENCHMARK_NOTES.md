# ASR and TTS Benchmark Notes

The task is not asking for a perfect lab benchmark. It is asking whether the service choices are thoughtful, especially for Hindi. Use the same script, same laptop mic, same room, and record qualitative accuracy plus latency.

## Key Assumption

Browser ASR/TTS is the demo fallback only. It keeps the live prototype working without API keys, but Hindi recognition can be inconsistent across Chrome/OS voice models. The serious Hindi benchmark should start with Sarvam.

## Test Script

English:

- My AC is running but not cooling the room.
- Water is leaking from the indoor AC unit.
- My washing machine is not draining after wash.
- The refrigerator is making a loud humming noise.
- The geyser trips the MCB when I switch it on.

Hindi/Hinglish:

- Mera AC chal raha hai lekin cooling nahi kar raha.
- AC ke indoor unit se paani tapak raha hai.
- Washing machine wash ke baad paani drain nahi kar rahi.
- Fridge se bahut zyada awaaz aa rahi hai.
- Geyser on karte hi MCB trip ho jaata hai.

## ASR Services To Try

| Priority | Service | English accuracy | Hindi accuracy | Latency | Rough cost | Why it is in the benchmark |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Sarvam Speech-to-Text | To test | To test first | To test | INR 30/hour STT at current listed pricing | Indian-language focus, code-mixed speech, real-time API, Hindi/Hinglish likely strongest candidate. |
| 2 | Deepgram Nova/Flux | To test first | To test | To test | Nova-3 listed from USD 0.0048/min pre-recorded and USD 0.0077/min streaming | Strong low-latency English/conversational STT; useful comparison for Hindi too. |
| 3 | Browser Web Speech | Good enough for demo | Risky/inconsistent | Very low | Free | Zero-key fallback and live demo safety net, not the final Hindi decision. |
| 4 | OpenAI transcription | To test | To test | To test | Check pricing before submission | Simple API and strong general transcription baseline. |
| 5 | Azure Speech to Text | To test | To test | To test | Check pricing before submission | Enterprise baseline with Hindi locale support and good deployment story. |
| 6 | Google Speech-to-Text | To test | To test | To test | Check pricing before submission | Strong multilingual baseline and useful comparison for Hindi. |

## TTS Services To Try

| Priority | Service | English quality | Hindi quality | Latency | Rough cost | Why it is in the benchmark |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Sarvam Bulbul | To test | To test first | To test | Bulbul v3 listed at INR 30/10K characters | Indian-language/accent focus and code-mixed text handling. |
| 2 | Browser speechSynthesis | Acceptable | Depends on installed voices | Very low | Free | Demo fallback only; voice inventory varies by OS/browser. |
| 3 | OpenAI TTS | To test | To test | To test | Check pricing before submission | Natural voice baseline with simple API integration. |
| 4 | Azure Neural TTS | To test | To test | To test | Check pricing before submission | Strong Hindi voice catalogue and SSML controls. |
| 5 | Google Cloud TTS | To test | To test | To test | Check pricing before submission | Multilingual baseline. |

## Current Product Choice

For the first live demo:

- ASR: Browser Web Speech API
- TTS: Browser speechSynthesis
- Reason: no API-key dependency, lowest setup risk, and fast enough to show the complete loop.

For the final review story:

- Hindi ASR/TTS candidate: Sarvam Speech-to-Text + Sarvam Bulbul.
- English low-latency ASR candidate: Deepgram Nova/Flux.
- Fallback: browser ASR/TTS remains available if cloud keys or network fail during demo.

## Measurement Template

| Run | Language | Service | Phrase | Transcript | Correct? | Latency ms | Notes |
| --- | --- | --- | --- | --- | --- | ---: | --- |
| 1 | English | Browser Web Speech | My AC is running but not cooling the room. |  |  |  |  |
| 2 | Hindi | Browser Web Speech | Mera AC chal raha hai lekin cooling nahi kar raha. |  |  |  |  |
| 3 | Hindi | Sarvam STT | Mera AC chal raha hai lekin cooling nahi kar raha. |  |  |  |  |
| 4 | English | Deepgram Nova/Flux | My AC is running but not cooling the room. |  |  |  |  |

## Source Links To Verify Before Submission

- Sarvam voice-to-text: https://www.sarvam.ai/voice-to-text
- Sarvam pricing: https://docs.sarvam.ai/api-reference-docs/pricing
- Sarvam credits/rate limits: https://docs.sarvam.ai/api-reference-docs/ratelimits
- Sarvam Bulbul TTS: https://docs.sarvam.ai/api-reference-docs/models/bulbul
- Deepgram language support: https://developers.deepgram.com/docs/language
- Deepgram pricing: https://deepgram.com/pricing
- Google Speech-to-Text docs: https://docs.cloud.google.com/speech-to-text/docs
- Azure Speech language support: https://learn.microsoft.com/en-us/azure/ai-services/Speech-Service/language-support
