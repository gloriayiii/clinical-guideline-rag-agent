const DEFAULT_OLLAMA_BASE_URL = 'http://localhost:11434';

function getOllamaBaseUrl() {
  return process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL;
}

async function postToOllama(path, body) {
  const response = await fetch(`${getOllamaBaseUrl()}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ollama request failed (${response.status}): ${errorText}`);
  }

  return response.json();
}

export async function createEmbedding(text) {
  const model = process.env.OLLAMA_EMBEDDING_MODEL || process.env.OLLAMA_CHAT_MODEL || 'gemma4';
  const data = await postToOllama('/api/embeddings', {
    model,
    prompt: text
  });

  if (!Array.isArray(data.embedding)) {
    throw new Error(`Ollama model "${model}" did not return an embedding.`);
  }

  return data.embedding;
}

export async function generateWithOllama(prompt) {
  const model = process.env.OLLAMA_CHAT_MODEL || 'gemma4';
  const data = await postToOllama('/api/generate', {
    model,
    prompt,
    stream: false,
    options: {
      temperature: 0.1
    }
  });

  return data.response?.trim() || 'No recommendation was generated.';
}
