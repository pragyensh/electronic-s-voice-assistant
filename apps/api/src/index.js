import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { answerQuestion, getKnowledgeBase, getQuickPrompts } from "./knowledge.js";
import { getProviderStrategy } from "./providers.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 5050);
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: clientOrigin === "*" ? true : clientOrigin,
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_request, response) => {
  response.json({
    ok: true,
    service: "electrocare-api",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/knowledge", (_request, response) => {
  response.json({
    items: getKnowledgeBase(),
    prompts: getQuickPrompts(),
  });
});

app.get("/api/providers", (_request, response) => {
  response.json(getProviderStrategy());
});

app.post("/api/asr", (request, response) => {
  const { provider = process.env.BENCHMARK_ASR_PROVIDER || "sarvam" } = request.body || {};

  response.status(501).json({
    provider,
    ready: false,
    message:
      "Cloud ASR endpoint is reserved for Sarvam/Deepgram benchmarking. Browser ASR is the active working demo path until API keys are configured.",
  });
});

app.post("/api/tts", (request, response) => {
  const { provider = process.env.BENCHMARK_TTS_PROVIDER || "sarvam" } = request.body || {};

  response.status(501).json({
    provider,
    ready: false,
    message:
      "Cloud TTS endpoint is reserved for Sarvam/OpenAI/Azure benchmarking. Browser TTS is the active working demo path until API keys are configured.",
  });
});

app.post("/api/ask", (request, response) => {
  const startedAt = performance.now();
  const { transcript, language = "en-IN" } = request.body || {};

  if (!transcript || typeof transcript !== "string" || transcript.trim().length < 2) {
    return response.status(400).json({
      error: "A transcript with at least two characters is required.",
    });
  }

  const result = answerQuestion({
    transcript,
    language,
  });

  return response.json({
    ...result,
    latencyMs: Math.round(performance.now() - startedAt),
  });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({
    error: "Something went wrong while handling the support request.",
  });
});

app.listen(port, () => {
  console.log(`ElectroCare API listening on http://localhost:${port}`);
});
