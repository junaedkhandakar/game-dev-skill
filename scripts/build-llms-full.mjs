// Builds llms-full.txt at the repo root from the canonical files in skills/game-dev-skill/.
// Usage:
//   node scripts/build-llms-full.mjs          (writes llms-full.txt)
//   node scripts/build-llms-full.mjs --check  (exits non-zero if llms-full.txt is out of date)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = path.join(root, 'skills', 'game-dev-skill');
const read = (rel) => fs.readFileSync(path.join(base, rel), 'utf8').replace(/\r\n/g, '\n').trimEnd();

const kitFiles = ['look.js', 'sculpt.js', 'person.js', 'car.js', 'steel.js', 'audio.js', 'nature.js', 'quality.js', 'controls.js', 'get.mjs', 'one.mjs'];

const sections = [
  '# game-dev-skill (Complete Single-File Bundle)',
  '',
  '> Repository: https://github.com/junaedkhandakar/game-dev-skill',
  '> Auto-generated from `skills/game-dev-skill/`. Use this file directly in any AI tool or web chat.',
  '',
  '---',
  '',
  read('SKILL.md'),
  '',
  '---',
  '',
  read('references/upgrades.md'),
  '',
  '---',
  '',
  read('references/materials.md'),
  '',
  '---',
  '',
  read('references/kit-guide.md'),
  '',
  '---',
  '',
  read('references/shader-recipes.md'),
  '',
  '---',
  '',
  read('references/game-loop.md'),
  '',
  '---',
  '',
  read('references/performance.md'),
  '',
  '---',
  '',
  '# Tested Three.js Graphics Kit (`scripts/kit/`)',
  '',
  ...kitFiles.flatMap((file) => [
    `## \`kit/${file}\``,
    '',
    '```js ' + file,
    read(`scripts/kit/${file}`),
    '```',
    '',
  ]),
  'END OF FILE',
  '',
];

const out = sections.join('\n');
const target = path.join(root, 'llms-full.txt');

if (process.argv.includes('--check')) {
  const existing = fs.existsSync(target) ? fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : '';
  if (existing !== out) {
    console.error('llms-full.txt is out of date. Run: node scripts/build-llms-full.mjs');
    process.exit(1);
  }
  console.log('llms-full.txt is up to date.');
} else {
  fs.writeFileSync(target, out, 'utf8');
  console.log(`Wrote llms-full.txt (${(out.length / 1024).toFixed(1)} KB)`);
}
