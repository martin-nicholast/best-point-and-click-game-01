// main.ts — entry point for the make.fun submission of
// "The Starlight Bakery: Pippa's Missing Recipe", a point-and-click game.
//
// Running `node main.ts` stages the entry for the grader: it copies the
// playable static files (game/) and the four screenshots (screenshots/)
// into the output folder, then asks the kit's buildDossier to describe
// that folder as the dossier.json the scorer checks. The output folder
// comes from MAKEFUN_OUTPUT_DIR, or /output when that is not set.
// Only the Node standard library is used, and there is no build step.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The caps the bounty gate hands the scorer, so this program refuses
// exactly where the scorer would: a 160 KiB text budget, at most four
// screenshots of 256 KiB each, and the game tree bounded to 993 entries
// and 48 MiB with paths no longer than 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(repoRoot, folder), join(outDir, folder), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
