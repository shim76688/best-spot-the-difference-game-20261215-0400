// Twin Pictures entry point (Node 22+, standard library only).
//
// The game itself is the static site under game/ — plain HTML and ES modules
// that play offline in a desktop browser. This program is the courier: it
// copies game/ and screenshots/ next to itself into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and asks the
// vendored make.fun library to summarise the bundle as dossier.json.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   node serve.ts        # then open http://localhost:8080 to play

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's gate: dossier text budget, at most four
// screenshots of 256 KiB each, and the game tree limits (993 entries,
// 48 MiB total, 1000-byte paths) that share /output's overall allowance.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
cpSync(join(root, 'game'), join(output, 'game'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes) to ${output}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`entry refused: ${err.message}`);
    console.error('fix the item above and run again; nothing was handed in.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
