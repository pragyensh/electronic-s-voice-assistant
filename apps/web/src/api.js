const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export async function askSupportBot({ transcript, language }) {
  const response = await fetch(`${API_BASE_URL}/api/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      transcript,
      language,
    }),
  });

  if (!response.ok) {
    const details = await response.json().catch(() => ({}));
    throw new Error(details.error || "Support bot request failed.");
  }

  return response.json();
}

export async function fetchKnowledgePreview() {
  const response = await fetch(`${API_BASE_URL}/api/knowledge`);

  if (!response.ok) {
    throw new Error("Could not load knowledge base preview.");
  }

  return response.json();
}

export async function fetchProviderStrategy() {
  const response = await fetch(`${API_BASE_URL}/api/providers`);

  if (!response.ok) {
    throw new Error("Could not load provider strategy.");
  }

  return response.json();
}
