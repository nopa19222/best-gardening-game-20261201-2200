// Sunnybrook Garden — main.ts: hands the game in.
// Copies game/ and screenshots/ from this repository to /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps, from the competition rules: 160 KiB of dossier text,
// 4 screenshots of at most 256 KiB each, 993 game files at most 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function countFiles(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

mkdirSync(out, { recursive: true });
for (const part of ['game', 'screenshots']) {
  const src = join(repoRoot, part);
  if (!existsSync(src)) throw new Error(`main.ts: missing ${part}/ in the repository`);
  cpSync(src, join(out, part), { recursive: true });
}

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);

const gameFiles = countFiles(join(out, 'game'));
const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
console.log(`main.ts: game/ holds ${gameFiles} files, screenshots/ holds ${shots.length}: ${shots.join(', ')}`);
