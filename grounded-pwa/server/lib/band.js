import { appendJsonl, readJsonl, writeJson, readJson } from './storage.js';

const READINGS_FILE = 'band_readings.jsonl';
const TRENDS_FILE = 'band_trends.json';

function toDayKey(iso) {
  const d = new Date(iso);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export async function ingestReading(reading) {
  const r = {
    ts: reading?.ts || new Date().toISOString(),
    stress: Number(reading?.stress ?? 0),
    calmScore: Number(reading?.calmScore ?? 0),
    hr: reading?.hr == null ? null : Number(reading.hr),
    hrv: reading?.hrv == null ? null : Number(reading.hrv),
    source: reading?.source || 'sim',
    note: reading?.note || null,
  };
  await appendJsonl(READINGS_FILE, r);
  return r;
}

export async function computeTrends({ days = 14 } = {}) {
  const all = await readJsonl(READINGS_FILE, 50_000);
  const byDay = new Map();
  for (const r of all) {
    const key = toDayKey(r.ts);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(r);
  }

  const keys = Array.from(byDay.keys()).sort();
  const tailKeys = keys.slice(Math.max(0, keys.length - days));
  const series = tailKeys.map((key) => {
    const rs = byDay.get(key) || [];
    const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
    const stress = avg(rs.map((r) => r.stress));
    const calmScore = avg(rs.map((r) => r.calmScore));
    const hr = avg(rs.map((r) => (r.hr == null ? 0 : r.hr)).filter((n) => n > 0));
    const hrv = avg(rs.map((r) => (r.hrv == null ? 0 : r.hrv)).filter((n) => n > 0));
    const spikes = rs.filter((r) => r.stress >= 85 || r.calmScore <= 35).length;
    return { day: key, stress, calmScore, hr, hrv, spikes, samples: rs.length };
  });

  const out = { updatedAt: new Date().toISOString(), days, series };
  await writeJson(TRENDS_FILE, out);
  return out;
}

export async function getTrends({ days = 14 } = {}) {
  const cur = await readJson(TRENDS_FILE, null);
  if (cur?.series?.length) return cur;
  return await computeTrends({ days });
}

