import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const requiredSources = [
  { from: 'index.html', to: 'index.html' },
  { from: 'scripts/wish-lantern.bundle.js', to: 'scripts/wish-lantern.bundle.js' },
  { from: 'assets/aakash-kandil.png', to: 'assets/aakash-kandil.png' },
];

rmSync(dist, { recursive: true, force: true });

for (const { from, to } of requiredSources) {
  const sourcePath = join(root, from);
  if (!existsSync(sourcePath)) {
    throw new Error(`Pages build missing required file: ${from}`);
  }
  const targetPath = join(dist, to);
  mkdirSync(dirname(targetPath), { recursive: true });
  cpSync(sourcePath, targetPath);
}

writeFileSync(join(dist, '.nojekyll'), '');

console.log(`Prepared GitHub Pages site at ${dist}`);