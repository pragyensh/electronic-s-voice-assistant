import { readFileSync } from "node:fs";

const knowledgeBase = JSON.parse(
  readFileSync(new URL("../data/knowledge-base.json", import.meta.url), "utf8"),
);

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "at",
  "but",
  "for",
  "from",
  "hai",
  "hain",
  "he",
  "i",
  "is",
  "it",
  "ka",
  "ke",
  "ki",
  "ko",
  "mera",
  "meri",
  "my",
  "nahi",
  "not",
  "of",
  "on",
  "or",
  "raha",
  "rahi",
  "the",
  "to",
]);

const FALLBACK = {
  en: {
    answer:
      "I could not match that exactly yet. Please tell me the appliance, what changed recently, and whether there is any error code, smell, spark, leakage, or tripping.",
    safety:
      "If there is burning smell, exposed wiring, smoke, or repeated MCB tripping, switch off the appliance and call a technician.",
  },
  hi: {
    answer:
      "Mujhe exact problem match nahi mili. Kripya appliance ka naam, recent change, aur koi error code, smell, spark, leakage ya MCB trip ho raha hai to batayein.",
    safety:
      "Agar burning smell, exposed wiring, smoke, ya baar-baar MCB trip ho raha hai, appliance band karke technician ko call karein.",
  },
};

const searchIndex = buildSearchIndex();
const documentFrequency = buildDocumentFrequency(searchIndex);

export function getKnowledgeBase() {
  return knowledgeBase.map(({ id, equipment, severity, en, hi }) => ({
    id,
    equipment,
    severity,
    title: {
      en: en.title,
      hi: hi.title,
    },
  }));
}

export function getQuickPrompts() {
  return knowledgeBase.slice(0, 6).map((item) => ({
    id: item.id,
    equipment: item.equipment,
    en: item.en.title,
    hi: item.hi.title,
  }));
}

export function answerQuestion({ transcript, language }) {
  const lang = getLanguageKey(language);
  const ranked = rankEntries(transcript);
  const best = ranked[0];

  if (!best || best.score < 2) {
    const fallback = FALLBACK[lang];

    return {
      confidence: "low",
      matchedProblem: null,
      equipment: null,
      answer: fallback.answer,
      speakText: `${fallback.answer} ${fallback.safety}`,
      steps: [],
      safety: fallback.safety,
      sources: [],
    };
  }

  const localized = best.entry[lang];
  const speakText = buildSpokenAnswer(localized, lang);

  return {
    confidence: best.score >= 6 ? "high" : "medium",
    matchedProblem: localized.title,
    equipment: best.entry.equipment,
    answer: localized.answer,
    speakText,
    steps: localized.steps,
    safety: localized.safety,
    severity: best.entry.severity,
    sources: best.entry.sources,
  };
}

function rankEntries(transcript) {
  const normalizedTranscript = normalize(transcript);
  const queryTokens = tokenize(transcript);
  const queryTokenSet = new Set(queryTokens);
  const queryBigrams = buildBigrams(queryTokens);

  return searchIndex
    .map((document) => {
      let score = 0;
      let matchedTokens = 0;

      for (const token of queryTokens) {
        const tokenWeight = getTokenWeight(token);

        if (document.tokenSet.has(token)) {
          score += tokenWeight;
          matchedTokens += 1;
          continue;
        }

        if (token.length >= 4 && hasFuzzyTokenMatch(token, document.tokens)) {
          score += tokenWeight * 0.55;
          matchedTokens += 0.5;
        }
      }

      for (const bigram of queryBigrams) {
        if (document.bigramSet.has(bigram)) {
          score += 1.4;
        }
      }

      for (const phrase of document.phrases) {
        if (phrase && normalizedTranscript.includes(phrase)) {
          score += phrase.includes(" ") ? 2.5 : 1.4;
        }
      }

      for (const title of document.titles) {
        if (title && normalizedTranscript.includes(title)) {
          score += 3;
        }
      }

      if (normalizedTranscript.includes(document.equipment)) {
        score += 2.5;
      }

      if (queryTokens.length > 0) {
        score += (matchedTokens / queryTokens.length) * 2;
      }

      return {
        entry: document.entry,
        score,
      };
    })
    .sort((left, right) => right.score - left.score);
}

function buildSpokenAnswer(localized, lang) {
  const steps = localized.steps
    .slice(0, 3)
    .map((step, index) => `${index + 1}. ${step}`)
    .join(" ");

  if (lang === "hi") {
    return `${localized.answer} Pehle yeh try karein. ${steps} ${localized.safety}`;
  }

  return `${localized.answer} First, try this. ${steps} ${localized.safety}`;
}

function getLanguageKey(language = "en-IN") {
  return language.toLowerCase().startsWith("hi") ? "hi" : "en";
}

function tokenize(text) {
  return normalize(text)
    .split(/\s+/u)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function buildSearchIndex() {
  return knowledgeBase.map((entry) => {
    const searchable = [
      entry.equipment,
      entry.en.title,
      entry.hi.title,
      entry.en.answer,
      entry.hi.answer,
      ...entry.keywords,
      ...entry.en.steps,
      ...entry.hi.steps,
    ].join(" ");
    const tokens = tokenize(searchable);

    return {
      entry,
      equipment: normalize(entry.equipment),
      phrases: entry.keywords.map((keyword) => normalize(keyword)),
      titles: [entry.en.title, entry.hi.title].map((title) => normalize(title)),
      tokens,
      tokenSet: new Set(tokens),
      bigramSet: new Set(buildBigrams(tokens)),
    };
  });
}

function buildDocumentFrequency(index) {
  const frequency = new Map();

  for (const document of index) {
    for (const token of document.tokenSet) {
      frequency.set(token, (frequency.get(token) || 0) + 1);
    }
  }

  return frequency;
}

function getTokenWeight(token) {
  const frequency = documentFrequency.get(token) || 0;
  const inverseDocumentFrequency = Math.log((knowledgeBase.length + 1) / (frequency + 1)) + 1;
  const lengthBoost = token.length > 5 ? 1.2 : 1;

  return inverseDocumentFrequency * lengthBoost;
}

function buildBigrams(tokens) {
  const bigrams = [];

  for (let index = 0; index < tokens.length - 1; index += 1) {
    bigrams.push(`${tokens[index]} ${tokens[index + 1]}`);
  }

  return bigrams;
}

function hasFuzzyTokenMatch(token, candidateTokens) {
  return candidateTokens.some((candidate) => {
    if (Math.abs(candidate.length - token.length) > 2) {
      return false;
    }

    const distance = editDistance(token, candidate);
    const threshold = Math.max(1, Math.floor(Math.max(token.length, candidate.length) * 0.25));

    return distance <= threshold;
  });
}

function editDistance(left, right) {
  const previous = Array.from({ length: right.length + 1 }, (_value, index) => index);
  const current = Array.from({ length: right.length + 1 }, () => 0);

  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    current[0] = leftIndex;

    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const cost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
      current[rightIndex] = Math.min(
        current[rightIndex - 1] + 1,
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + cost,
      );
    }

    previous.splice(0, previous.length, ...current);
  }

  return previous[right.length];
}

function normalize(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
