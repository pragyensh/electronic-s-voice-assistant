import {
  Activity,
  Bot,
  Languages,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  User,
  Volume2,
  Wrench,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { askSupportBot, fetchKnowledgePreview, fetchProviderStrategy } from "./api.js";

const LANGUAGES = [
  { code: "en-IN", label: "English", greeting: "Hi, tell me what is wrong with the appliance." },
  { code: "hi-IN", label: "Hindi", greeting: "Namaste, appliance mein kya problem aa rahi hai?" },
];

const STATUS_COPY = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Checking",
  speaking: "Speaking",
  error: "Needs attention",
};

const DEFAULT_PROMPTS = [
  { en: "My AC is running but not cooling.", hi: "Mera AC chal raha hai lekin cooling nahi kar raha." },
  { en: "Water is leaking from the indoor AC unit.", hi: "AC indoor unit se paani leak ho raha hai." },
  { en: "My washing machine is not draining.", hi: "Washing machine paani drain nahi kar rahi." },
  { en: "The fridge is making a loud noise.", hi: "Fridge se loud noise aa rahi hai." },
];

export default function App() {
  const [language, setLanguage] = useState("en-IN");
  const [status, setStatus] = useState("idle");
  const [transcript, setTranscript] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [quickPrompts, setQuickPrompts] = useState(DEFAULT_PROMPTS);
  const [providerStrategy, setProviderStrategy] = useState(null);
  const [messages, setMessages] = useState(() => [
    {
      id: crypto.randomUUID(),
      role: "assistant",
      text: LANGUAGES[0].greeting,
      meta: "ElectroCare",
    },
  ]);

  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const currentLanguage = useMemo(
    () => LANGUAGES.find((item) => item.code === language) || LANGUAGES[0],
    [language],
  );
  const isHindi = language.startsWith("hi");

  const speechRecognitionSupported =
    typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
  const speechSynthesisSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    fetchKnowledgePreview()
      .then((data) => {
        if (Array.isArray(data.prompts) && data.prompts.length > 0) {
          setQuickPrompts(
            data.prompts.map((prompt) => ({
              en: prompt.en,
              hi: prompt.hi,
            })),
          );
        }
      })
      .catch(() => {
        setQuickPrompts(DEFAULT_PROMPTS);
      });
  }, []);

  useEffect(() => {
    fetchProviderStrategy()
      .then(setProviderStrategy)
      .catch(() => setProviderStrategy(null));
  }, []);

  useEffect(() => {
    setMessages((previous) => [
      {
        id: crypto.randomUUID(),
        role: "assistant",
        text: currentLanguage.greeting,
        meta: "ElectroCare",
      },
      ...previous.filter((message) => message.meta !== "ElectroCare"),
    ]);
  }, [currentLanguage]);

  function startListening() {
    setError("");
    setTranscript("");
    finalTranscriptRef.current = "";

    if (!speechRecognitionSupported) {
      setStatus("error");
      setError("Speech recognition is not available in this browser. Type a question instead.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setStatus("listening");
    recognition.onerror = (event) => {
      setStatus("error");
      setError(event.error ? `Mic error: ${event.error}` : "Could not capture microphone audio.");
    };
    recognition.onresult = (event) => {
      let interim = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const text = result[0]?.transcript || "";

        if (result.isFinal) {
          finalTranscriptRef.current = `${finalTranscriptRef.current} ${text}`.trim();
        } else {
          interim = `${interim} ${text}`.trim();
        }
      }

      setTranscript(finalTranscriptRef.current || interim);
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      const finalText = finalTranscriptRef.current.trim();

      if (finalText) {
        void submitQuestion(finalText);
        return;
      }

      setStatus((current) => (current === "listening" ? "idle" : current));
    };

    recognitionRef.current = recognition;
    recognition.start();
  }

  function stopListening() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setStatus("idle");
  }

  async function submitQuestion(question) {
    const cleanQuestion = question.trim();

    if (!cleanQuestion) {
      return;
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text: cleanQuestion,
      meta: currentLanguage.label,
    };

    setMessages((previous) => [...previous, userMessage]);
    setDraft("");
    setTranscript(cleanQuestion);
    setStatus("thinking");
    setError("");

    try {
      const result = await askSupportBot({
        transcript: cleanQuestion,
        language,
      });

      const assistantMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: result.answer,
        steps: result.steps || [],
        safety: result.safety,
        meta: result.matchedProblem || "Best match",
        confidence: result.confidence,
        latencyMs: result.latencyMs,
        speakText: result.speakText || result.answer,
      };

      setMessages((previous) => [...previous, assistantMessage]);
      speak(assistantMessage.speakText);
    } catch (requestError) {
      setStatus("error");
      setError(requestError.message);
    }
  }

  function speak(text) {
    if (!speechSynthesisSupported) {
      setStatus("idle");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = isHindi ? 0.94 : 0.98;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find((voice) => voice.lang?.toLowerCase().startsWith(language.toLowerCase()));

    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => setStatus("speaking");
    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("idle");
    window.speechSynthesis.speak(utterance);
  }

  function resetConversation() {
    window.speechSynthesis?.cancel();
    recognitionRef.current?.abort();
    setStatus("idle");
    setTranscript("");
    setDraft("");
    setError("");
    setMessages([
      {
        id: crypto.randomUUID(),
        role: "assistant",
        text: currentLanguage.greeting,
        meta: "ElectroCare",
      },
    ]);
  }

  return (
    <main className="app-shell">
      <section className="top-bar" aria-label="Voice bot controls">
        <div className="brand-block">
          <span className="brand-mark">
            <Wrench size={21} aria-hidden="true" />
          </span>
          <div>
            <h1>ElectroCare Voice Support</h1>
            <p>AC, washing machine, refrigerator, microwave, geyser</p>
          </div>
        </div>

        <div className="control-row">
          <div className="segmented" aria-label="Language">
            <Languages size={18} aria-hidden="true" />
            {LANGUAGES.map((item) => (
              <button
                className={item.code === language ? "active" : ""}
                key={item.code}
                onClick={() => setLanguage(item.code)}
                type="button"
              >
                {item.label}
              </button>
            ))}
          </div>

          <span className={`status-pill ${status}`}>
            <Activity size={16} aria-hidden="true" />
            {STATUS_COPY[status]}
          </span>
        </div>
      </section>

      <section className="workspace-grid">
        <div className="conversation-panel">
          <div className="message-list" aria-live="polite">
            {messages.map((message) => (
              <article className={`message ${message.role}`} key={message.id}>
                <div className="avatar" aria-hidden="true">
                  {message.role === "assistant" ? <Bot size={18} /> : <User size={18} />}
                </div>
                <div className="bubble">
                  <div className="message-meta">
                    <span>{message.meta}</span>
                    {message.confidence ? <span>{message.confidence} confidence</span> : null}
                    {typeof message.latencyMs === "number" ? <span>{message.latencyMs} ms</span> : null}
                  </div>
                  <p>{message.text}</p>
                  {message.steps?.length ? (
                    <ol>
                      {message.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  ) : null}
                  {message.safety ? <p className="safety-note">{message.safety}</p> : null}
                </div>
              </article>
            ))}
          </div>

          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              void submitQuestion(draft);
            }}
          >
            <button
              aria-label={status === "listening" ? "Stop listening" : "Start listening"}
              className={`mic-button ${status === "listening" ? "recording" : ""}`}
              onClick={status === "listening" ? stopListening : startListening}
              title={status === "listening" ? "Stop listening" : "Start listening"}
              type="button"
            >
              {status === "listening" ? <MicOff size={24} /> : <Mic size={24} />}
            </button>

            <input
              onChange={(event) => setDraft(event.target.value)}
              placeholder={isHindi ? "Hindi ya Hinglish mein problem type karein" : "Type a problem if mic is unavailable"}
              value={draft}
            />

            <button aria-label="Send question" className="icon-button" title="Send question" type="submit">
              <Send size={21} />
            </button>

            <button aria-label="Reset conversation" className="icon-button ghost" onClick={resetConversation} title="Reset" type="button">
              <RotateCcw size={20} />
            </button>
          </form>
        </div>

        <aside className="side-panel">
          <section className="insight-panel">
            <h2>Live Transcript</h2>
            <p className="transcript">{transcript || (isHindi ? "Mic input yahan dikhega." : "Mic input appears here.")}</p>
            {error ? <p className="error-text">{error}</p> : null}
          </section>

          {providerStrategy ? (
            <section className="insight-panel">
              <h2>Provider Strategy</h2>
              <div className="provider-summary">
                <span>Demo: Browser ASR + TTS</span>
                <span>Hindi: Sarvam target</span>
                <span>English: Deepgram target</span>
              </div>
              <div className="provider-list">
                {providerStrategy.asrProviders.slice(0, 3).map((provider) => (
                  <div className="provider-item" key={provider.id}>
                    <strong>{provider.name}</strong>
                    <span>{provider.role}</span>
                    <em>{provider.status}</em>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="insight-panel">
            <h2>Quick Checks</h2>
            <div className="prompt-list">
              {quickPrompts.map((prompt) => {
                const promptText = isHindi ? prompt.hi : prompt.en;

                return (
                  <button key={promptText} onClick={() => void submitQuestion(promptText)} type="button">
                    {promptText}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="insight-panel compact">
            <h2>Voice Output</h2>
            <div className="voice-row">
              <Volume2 size={18} aria-hidden="true" />
              <span>{speechSynthesisSupported ? "Available" : "Unavailable"}</span>
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}
