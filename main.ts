// Sandbox entrypoint for predicted-forex-week-01 (program/v1, Node 22, standard library only).
// Copies PREDICTED.json from the repository root (/bot) to /output/PREDICTED.json.
// Live trading runs on your own infrastructure using starter/node/bot.mjs or starter/python/main.py;
// this sandbox runs with no network and env_secrets: false.

import { existsSync, readFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SRC = join(BOT_DIR, 'PREDICTED.json');
const DST = join(OUTPUT_DIR, 'PREDICTED.json');

if (!existsSync(SRC)) {
  console.error(`PREDICTED.json not found at ${SRC}`);
  process.exit(1);
}

let parsed: { handle?: unknown; order?: unknown; receipt?: unknown };
try {
  parsed = JSON.parse(readFileSync(SRC, 'utf-8'));
} catch (err) {
  console.error(`PREDICTED.json failed to parse: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof parsed.handle !== 'string' || parsed.handle.length === 0) {
  console.error('PREDICTED.json: missing or invalid "handle" (must be a non-empty string)');
  process.exit(1);
}
if (typeof parsed.order !== 'object' || parsed.order === null) {
  console.error('PREDICTED.json: missing or invalid "order" (must be an object)');
  process.exit(1);
}
if (typeof parsed.receipt !== 'object' || parsed.receipt === null) {
  console.error('PREDICTED.json: missing or invalid "receipt" (must be an object)');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(SRC, DST);
} catch (err) {
  console.error(`PREDICTED.json could not be copied to ${DST}: ${(err as Error).message}`);
  process.exit(1);
}
