import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.resolve(__dirname, '../data');

export async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export function dataPath(name) {
  return path.join(DATA_DIR, name);
}

export async function readJson(name, fallback) {
  try {
    const raw = await fs.readFile(dataPath(name), 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function writeJson(name, value) {
  const tmp = dataPath(`${name}.tmp`);
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), 'utf8');
  await fs.rename(tmp, dataPath(name));
}

export async function appendJsonl(name, value) {
  const line = `${JSON.stringify(value)}\n`;
  await fs.appendFile(dataPath(name), line, 'utf8');
}

export async function readJsonl(name, limit = 5000) {
  try {
    const raw = await fs.readFile(dataPath(name), 'utf8');
    const lines = raw.trim().split('\n').filter(Boolean);
    const tail = lines.slice(Math.max(0, lines.length - limit));
    return tail.map((l) => JSON.parse(l));
  } catch {
    return [];
  }
}
