import { embedText } from './ollama.js';
import { readJson, writeJson } from './storage.js';

const INDEX_FILE = 'vector_index.json';

function nowIso() {
  return new Date().toISOString();
}

function chunkText(text, { maxChars = 420 } = {}) {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  // Paragraph-ish chunking.
  const parts = clean.split(/(?<=[.!?])\s+/);
  const out = [];
  let cur = '';
  for (const p of parts) {
    if (!p) continue;
    if ((cur + ' ' + p).trim().length <= maxChars) {
      cur = (cur ? `${cur} ` : '') + p;
    } else {
      if (cur) out.push(cur);
      cur = p;
    }
  }
  if (cur) out.push(cur);
  return out;
}

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function norm(a) {
  return Math.sqrt(dot(a, a));
}

function cosine(a, b) {
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return 0;
  return dot(a, b) / (na * nb);
}

export async function loadIndex() {
  return await readJson(INDEX_FILE, { version: 1, createdAt: nowIso(), items: [] });
}

export async function upsertDiaryEntry({ entryId, text, meta = {} }) {
  const idx = await loadIndex();
  const chunks = chunkText(text);
  const items = [];
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const vec = await embedText(chunk);
    items.push({
      id: `${entryId}:${i}`,
      entryId,
      chunk,
      vec,
      meta,
      createdAt: nowIso(),
    });
  }
  // Replace existing chunks for entryId.
  idx.items = idx.items.filter((it) => it.entryId !== entryId).concat(items);
  await writeJson(INDEX_FILE, idx);
  return { chunks: items.length };
}

export async function searchDiary({ query, k = 5 }) {
  const idx = await loadIndex();
  if (!idx.items.length) return [];
  const qVec = await embedText(query);
  const scored = idx.items.map((it) => ({ ...it, score: cosine(qVec, it.vec) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k).map((it) => ({
    entryId: it.entryId,
    chunk: it.chunk,
    score: it.score,
    meta: it.meta,
    createdAt: it.createdAt,
  }));
}

