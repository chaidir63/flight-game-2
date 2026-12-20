// BALLASTWING hand-in: package the playable game, its screenshots, and a generated dossier.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const projectDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const screenshotSource = join(projectDir, 'screenshots');

mkdirSync(outputDir, { recursive: true });
console.log(`Preparing BALLASTWING hand-in at ${outputDir}`);

cpSync(join(projectDir, 'game'), join(outputDir, 'game'), { recursive: true });
console.log('Copied game/');

const screenshotTarget = join(outputDir, 'screenshots');
mkdirSync(screenshotTarget, { recursive: true });
if (existsSync(screenshotSource)) {
  cpSync(screenshotSource, screenshotTarget, { recursive: true });
}
console.log('Copied screenshots/');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('Wrote dossier.json');
