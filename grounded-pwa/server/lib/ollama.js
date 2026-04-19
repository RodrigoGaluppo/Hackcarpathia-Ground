const DEFAULT_BASE = 'http://127.0.0.1:11434';

function baseUrl() {
  return (process.env.OLLAMA_BASE_URL || DEFAULT_BASE).replace(/\/$/, '');
}

export async function listOllamaModels() {
  try {
    const res = await fetch(`${baseUrl()}/api/tags`, { method: 'GET' });
    if (!res.ok) return [];
    const json = await res.json().catch(() => null);
    const models = Array.isArray(json?.models) ? json.models : [];
    return models.map((m) => m?.name).filter((n) => typeof n === 'string');
  } catch {
    return [];
  }
}

function timeoutSignal(ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  return { signal: ctrl.signal, cancel: () => clearTimeout(t) };
}

async function postJson(url, body, { timeoutMs = 60_000 } = {}) {
  const { signal, cancel } = timeoutSignal(timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      const err = new Error(`Ollama HTTP ${res.status}: ${text.slice(0, 400)}`);
      err.status = res.status;
      err.body = text;
      throw err;
    }
    return await res.json();
  } finally {
    cancel();
  }
}

export async function embedText(text, { model } = {}) {
  const m = model || process.env.OLLAMA_EMBED_MODEL || 'embeddinggemma';
  const out = await postJson(`${baseUrl()}/api/embed`, { model: m, input: text }, { timeoutMs: 60_000 });
  const vec = Array.isArray(out.embeddings) ? out.embeddings[0] : null;
  if (!Array.isArray(vec)) throw new Error('Unexpected embed response from Ollama.');
  return vec;
}

export async function chat({ messages, model, options } = {}) {
  const m = model || process.env.OLLAMA_CHAT_MODEL || 'gemma4:e4b';
  // Keep Ollama-specific "thinking" tokens out unless the caller explicitly wants them.
  const out = await postJson(`${baseUrl()}/api/chat`, {
    model: m,
    stream: false,
    messages,
    options: {
      temperature: 0.8,
      top_p: 0.95,
      top_k: 64,
      ...options,
    },
  }, { timeoutMs: 120_000 });

  const content = out?.message?.content;
  if (typeof content !== 'string') throw new Error('Unexpected chat response from Ollama.');
  return content;
}

export async function pingOllama() {
  try {
    const res = await fetch(`${baseUrl()}/api/tags`, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}
