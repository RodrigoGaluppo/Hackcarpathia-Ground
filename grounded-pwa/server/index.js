import express from 'express';
import cors from 'cors';

import { ensureDataDir, readJson, writeJson, appendJsonl, readJsonl } from './lib/storage.js';
import { pingOllama, chat, listOllamaModels } from './lib/ollama.js';
import { upsertDiaryEntry, searchDiary } from './lib/rag.js';
import { ingestReading, computeTrends, getTrends } from './lib/band.js';

const PORT = Number(process.env.PORT || 5174);

await ensureDataDir();

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

// --- SSE (events) ---
/** @type {Set<import('express').Response>} */
const clients = new Set();
function sseSend(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(payload);
}

app.get('/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  });
  res.write('\n');
  clients.add(res);
  req.on('close', () => clients.delete(res));
});

// --- health ---
app.get('/api/health', async (req, res) => {
  const available = await listOllamaModels();
  res.json({
    ok: true,
    now: new Date().toISOString(),
    ollama: await pingOllama(),
    availableModels: available,
    models: {
      chat: process.env.OLLAMA_CHAT_MODEL || 'gemma4:e4b',
      micro: process.env.OLLAMA_CHAT_MODEL_MICRO || 'gemma4:e2b',
      embed: process.env.OLLAMA_EMBED_MODEL || 'embeddinggemma',
    },
  });
});

async function pickChatModel(preferred) {
  const available = await listOllamaModels();
  const wants = Array.isArray(preferred) ? preferred : [preferred];
  for (const m of wants) {
    if (m && available.includes(m)) return m;
  }
  const fallbacks = [
    process.env.OLLAMA_FALLBACK_CHAT_MODEL,
    'llama3.2:latest',
    'qwen2.5-coder:1.5b',
  ].filter(Boolean);
  for (const m of fallbacks) {
    if (available.includes(m)) return m;
  }
  return null;
}

// --- onboarding / settings ---
app.post('/api/profile', async (req, res) => {
  const profile = req.body || {};
  await writeJson('profile.json', { updatedAt: new Date().toISOString(), profile });
  res.json({ ok: true });
});

app.post('/api/consent', async (req, res) => {
  const consent = req.body || {};
  await writeJson('consent.json', { updatedAt: new Date().toISOString(), consent });
  res.json({ ok: true });
});

app.post('/api/parent-alarm/settings', async (req, res) => {
  const settings = req.body || {};
  await writeJson('parent_alarm.json', { updatedAt: new Date().toISOString(), settings });
  res.json({ ok: true });
});

app.post('/api/wardrobe', async (req, res) => {
  const wardrobe = req.body || {};
  await writeJson('wardrobe.json', { updatedAt: new Date().toISOString(), wardrobe });
  res.json({ ok: true });
});

// --- diary ---
app.post('/api/diary/entry', async (req, res) => {
  const entry = req.body || {};
  if (!entry.id) entry.id = String(Date.now());
  entry.ts = entry.ts || new Date().toISOString();
  await appendJsonl('diary.jsonl', entry);

  // Best-effort index. If Ollama isn't running, don't fail the user flow.
  const text = entry.summary || entry.text || '';
  if (String(text).trim()) {
    try {
      await upsertDiaryEntry({ entryId: String(entry.id), text: String(text), meta: { tags: entry.tags || [], type: entry.type || 'text' } });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('[rag] index skipped:', String(e?.message || e));
    }
  }

  res.json({ ok: true, id: entry.id });
});

app.get('/api/diary/recent', async (req, res) => {
  const items = await readJsonl('diary.jsonl', 2000);
  res.json({ ok: true, items: items.slice(-50).reverse() });
});

app.post('/api/diary/search', async (req, res) => {
  const q = String(req.body?.query || '').trim();
  if (!q) return res.status(400).json({ ok: false, error: 'Missing query' });
  try {
    const hits = await searchDiary({ query: q, k: Number(req.body?.k || 6) });
    res.json({ ok: true, hits });
  } catch (e) {
    // Fallback to simple keyword search over recent diary entries if embeddings aren't ready.
    const items = await readJsonl('diary.jsonl', 5000);
    const needle = q.toLowerCase();
    const simple = items
      .map((it) => {
        const text = String(it.summary || it.text || '').toLowerCase();
        const score = text.includes(needle) ? 1 : 0;
        return { it, score };
      })
      .filter((x) => x.score > 0)
      .slice(-25)
      .reverse()
      .slice(0, Number(req.body?.k || 6))
      .map((x) => ({
        entryId: String(x.it.id),
        chunk: String(x.it.summary || x.it.text || ''),
        score: 0,
        meta: { tags: x.it.tags || [], type: x.it.type || 'text', fallback: true },
        createdAt: x.it.ts || new Date().toISOString(),
      }));
    res.status(200).json({ ok: true, hits: simple, fallback: true, error: String(e?.message || e) });
  }
});

// --- AI (Gemma 4 via Ollama) ---
app.post('/api/ai/chat', async (req, res) => {
  const mode = String(req.body?.mode || 'micro');
  const preferred = mode === 'full'
    ? (process.env.OLLAMA_CHAT_MODEL || 'gemma4:e4b')
    : (process.env.OLLAMA_CHAT_MODEL_MICRO || 'gemma4:e2b');

  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (!messages.length) return res.status(400).json({ ok: false, error: 'Missing messages' });
  try {
    const model = await pickChatModel(preferred);
    if (!model) {
      return res.json({
        ok: true,
        model: 'mock',
        content: "I’m not connected to a local model yet. Let’s do one slow inhale… and a longer exhale. What’s the smallest next step you can take in the next 2 minutes?",
      });
    }
    const content = await chat({ model, messages });
    res.json({ ok: true, content, model, fallback: model !== preferred });
  } catch (e) {
    res.status(503).json({ ok: false, error: String(e?.message || e) });
  }
});

app.post('/api/ai/reflect', async (req, res) => {
  const prompt = String(req.body?.prompt || 'Summarize my trends and what usually helps me calm down, based on my diary.').trim();
  let ctx = [];
  try {
    ctx = await searchDiary({ query: prompt, k: 6 });
  } catch {
    ctx = [];
  }
  const system = `You are Groundy, a calm, supportive coach inside a private mental health PWA.\nRules:\n- Be concise.\n- Don’t diagnose.\n- Use only the diary context provided.\n- Offer 1-3 concrete next actions.\n- If stress is spiking, suggest breathing first.\n`;
  const user = `Diary context:\n${ctx.map((c, i) => `(${i + 1}) ${c.chunk}`).join('\n') || '(none yet)'}\n\nRequest:\n${prompt}`;
  try {
    const preferred = process.env.OLLAMA_CHAT_MODEL || 'gemma4:e4b';
    const model = await pickChatModel(preferred);
    if (!model) {
      return res.json({
        ok: true,
        model: 'mock',
        used: ctx.length,
        content: "I can’t run reflections yet (no local model installed). For now: when stress spikes, try 4 slow exhales, then write one sentence naming the worry. That’s enough to lower the volume.",
      });
    }
    const content = await chat({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    });
    res.json({ ok: true, content, used: ctx.length, model, fallback: model !== preferred });
  } catch (e) {
    res.status(503).json({ ok: false, error: String(e?.message || e) });
  }
});

// --- band ingest + trends ---
app.post('/api/band/ingest', async (req, res) => {
  const r = await ingestReading(req.body || {});
  sseSend('band', r);
  // Simple spike heuristic.
  const spike = r.stress >= 85 || r.calmScore <= 35;
  if (spike) sseSend('spike', { ts: r.ts, stress: r.stress, calmScore: r.calmScore });
  res.json({ ok: true });
});

app.post('/api/band/spike-demo', async (req, res) => {
  const r = await ingestReading({
    ts: new Date().toISOString(),
    stress: 92,
    calmScore: 32,
    hr: 112,
    hrv: 18,
    source: 'demo',
    note: 'demo spike button',
  });
  sseSend('band', r);
  sseSend('spike', { ts: r.ts, stress: r.stress, calmScore: r.calmScore, demo: true });
  res.json({ ok: true });
});

app.get('/api/band/trends', async (req, res) => {
  const days = Number(req.query?.days || 14);
  const out = await getTrends({ days });
  res.json({ ok: true, ...out });
});

app.post('/api/band/recompute', async (req, res) => {
  const out = await computeTrends({ days: Number(req.body?.days || 14) });
  res.json({ ok: true, ...out });
});

// --- parent alarm (mock) ---
app.post('/api/parent-alarm/send', async (req, res) => {
  const payload = {
    ts: new Date().toISOString(),
    contact: String(req.body?.contact || 'Parent'),
    reason: String(req.body?.reason || 'SOS requested'),
    mode: 'mock-local',
  };
  await appendJsonl('parent_alarm_sends.jsonl', payload);
  sseSend('parent-alarm', payload);
  res.json({ ok: true });
});

// --- notifications log (local) ---
app.post('/api/notify', async (req, res) => {
  const n = {
    ts: new Date().toISOString(),
    title: String(req.body?.title || ''),
    body: String(req.body?.body || ''),
    kind: String(req.body?.kind || 'notification'),
  };
  await appendJsonl('notifications.jsonl', n);
  sseSend('notify', n);
  res.json({ ok: true });
});

app.get('/api/notify/recent', async (req, res) => {
  const items = await readJsonl('notifications.jsonl', 1000);
  res.json({ ok: true, items: items.slice(-50).reverse() });
});

// --- start ---
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] http://127.0.0.1:${PORT}`);
});
