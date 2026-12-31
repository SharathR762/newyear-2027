import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const workflowPath = join(root, '.github', 'workflows', 'pages.yml');

describe('GitHub Pages deployment', () => {
  it('workflow builds bundle and uploads the dist folder only', () => {
    const workflow = readFileSync(workflowPath, 'utf8');
    expect(workflow).toMatch(/npm ci/);
    expect(workflow).toContain('npm run build:pages');
    expect(workflow).toContain('npm test');
    expect(workflow).toMatch(/path:\s*dist/);
  });

  it('prepare-pages copies static entrypoints for hosting', () => {
    execSync('node scripts/prepare-pages.mjs', { cwd: root, stdio: 'pipe' });
    expect(existsSync(join(root, 'dist', 'index.html'))).toBe(true);
    expect(existsSync(join(root, 'dist', 'scripts', 'wish-lantern.bundle.js'))).toBe(true);
    expect(existsSync(join(root, 'dist', 'assets', 'aakash-kandil.png'))).toBe(true);
    expect(existsSync(join(root, 'dist', '.nojekyll'))).toBe(true);
  });
});