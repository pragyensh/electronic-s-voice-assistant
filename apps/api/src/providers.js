const asrProviders = [
  {
    id: "browser",
    name: "Browser Web Speech",
    role: "demo fallback",
    languages: ["en-IN", "hi-IN"],
    status: "working",
    caveat: "Hindi quality varies by browser and OS voice model.",
  },
  {
    id: "sarvam",
    name: "Sarvam Speech-to-Text",
    role: "Hindi benchmark target",
    languages: ["hi-IN", "en-IN", "hinglish"],
    status: process.env.SARVAM_API_KEY ? "key configured" : "needs key",
    caveat: "Prioritize for Indian accents, Hindi, and code-mixed phrases.",
  },
  {
    id: "deepgram",
    name: "Deepgram Nova/Flux",
    role: "English low-latency benchmark",
    languages: ["en-IN", "hi-IN"],
    status: process.env.DEEPGRAM_API_KEY ? "key configured" : "needs key",
    caveat: "Compare Hindi output against Sarvam before choosing.",
  },
  {
    id: "openai",
    name: "OpenAI Transcription",
    role: "general baseline",
    languages: ["en-IN", "hi-IN"],
    status: process.env.OPENAI_API_KEY ? "key configured" : "needs key",
    caveat: "Good API simplicity baseline.",
  },
];

const ttsProviders = [
  {
    id: "browser",
    name: "Browser speechSynthesis",
    role: "demo fallback",
    languages: ["en-IN", "hi-IN"],
    status: "working",
    caveat: "Voice quality depends on installed system voices.",
  },
  {
    id: "sarvam",
    name: "Sarvam Bulbul",
    role: "Hindi benchmark target",
    languages: ["hi-IN", "en-IN", "hinglish"],
    status: process.env.SARVAM_API_KEY ? "key configured" : "needs key",
    caveat: "Prioritize for Hindi voice quality and Indian accent.",
  },
  {
    id: "azure",
    name: "Azure Neural TTS",
    role: "enterprise baseline",
    languages: ["hi-IN", "en-IN"],
    status: process.env.AZURE_SPEECH_KEY ? "key configured" : "needs key",
    caveat: "Strong SSML and voice catalogue baseline.",
  },
  {
    id: "openai",
    name: "OpenAI TTS",
    role: "natural voice baseline",
    languages: ["en-IN", "hi-IN"],
    status: process.env.OPENAI_API_KEY ? "key configured" : "needs key",
    caveat: "Simple integration baseline.",
  },
];

const benchmarkPrompts = [
  {
    language: "English",
    text: "My AC is running but not cooling the room.",
  },
  {
    language: "Hindi",
    text: "Mera AC chal raha hai lekin cooling nahi kar raha.",
  },
  {
    language: "Hindi",
    text: "Washing machine wash ke baad paani drain nahi kar rahi.",
  },
  {
    language: "English",
    text: "The refrigerator is making a loud humming noise.",
  },
  {
    language: "Hindi",
    text: "Geyser on karte hi MCB trip ho jaata hai.",
  },
];

export function getProviderStrategy() {
  return {
    activeDemo: {
      asr: "browser",
      tts: "browser",
      reason: "Working end-to-end without account keys; cloud providers are benchmark targets.",
    },
    recommendedFinal: {
      hindiAsr: "sarvam",
      hindiTts: "sarvam",
      englishAsr: "deepgram",
      fallback: "browser",
    },
    asrProviders,
    ttsProviders,
    benchmarkPrompts,
  };
}

