// Simple local "fitness band" simulator.
// Posts readings to the local API and occasionally injects a spike.
import process from 'node:process';

const API = (process.env.API_BASE || 'http://127.0.0.1:5174').replace(/\/$/, '');
const intervalMs = Number(process.env.SIM_INTERVAL_MS || 1500);
const spikeEvery = Number(process.env.SIM_SPIKE_EVERY || 45); // iterations

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text.slice(0, 300)}`);
  }
  return await res.json();
}

function jitter(n, amount) {
  return n + (Math.random() * 2 - 1) * amount;
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

async function main() {
  let t = 0;
  let baseStress = 22;
  let baseCalm = 78;
  let hr = 78;
  let hrv = 42;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    t += 1;
    const doSpike = spikeEvery > 0 && t % spikeEvery === 0;
    const stress = doSpike ? 92 : clamp(jitter(baseStress, 6), 0, 100);
    const calmScore = doSpike ? 32 : clamp(jitter(baseCalm, 4), 0, 100);
    hr = doSpike ? clamp(jitter(112, 8), 60, 160) : clamp(jitter(hr, 3), 55, 125);
    hrv = doSpike ? clamp(jitter(18, 4), 8, 80) : clamp(jitter(hrv, 2.2), 12, 90);

    const payload = {
      ts: new Date().toISOString(),
      stress: Math.round(stress),
      calmScore: Math.round(calmScore),
      hr: Math.round(hr),
      hrv: Math.round(hrv),
      source: 'sim',
      note: doSpike ? 'simulated spike' : null,
    };

    try {
      await post('/api/band/ingest', payload);
      // Keep the console readable, but still alive.
      if (doSpike) process.stdout.write('[band] spike\n');
    } catch (e) {
      process.stdout.write(`[band] waiting for API... ${String(e?.message || e)}\n`);
      await sleep(2500);
    }

    await sleep(intervalMs);
  }
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

