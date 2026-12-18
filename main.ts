// Pasar Malam Duel — hand-in program.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with the kit library, byte for byte
// the way the scorer rebuilds it.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ in repository`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

// Fail loudly here, with the fix named, instead of handing the scorer a
// tree its gate would refuse: the page must exist and the screenshot
// folder must hold 3 or 4 images, none over the 256 KiB cap.
function validateEntry(): void {
  const page = join(repoRoot, 'game', 'index.html');
  if (!existsSync(page)) throw new Error('game/index.html is missing: the game needs its page');
  if (statSync(page).size > 1024 * 1024) throw new Error('game/index.html is over 1 MiB');
  const shots = readdirSync(join(repoRoot, 'screenshots'))
    .filter((name) => /\.(png|jpe?g)$/i.test(name));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ holds ${shots.length} images: the bounty wants 3 or 4`);
  }
  for (const name of shots) {
    const bytes = statSync(join(repoRoot, 'screenshots', name)).size;
    if (bytes > 262144) throw new Error(`screenshots/${name} is ${bytes} bytes: cap is 262144`);
  }
}

validateEntry();
mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`dossier.json written (${dossier.length} bytes) to ${outputDir}`);
