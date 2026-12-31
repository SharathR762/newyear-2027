import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pngPath = join(root, 'assets', 'aakash-kandil.png');
const alphaMetaPath = join(root, 'assets', 'aakash-kandil.alpha.json');

describe('Aakash Kandil lantern asset', () => {
  it('ships transparent PNG for compositing on the night sky', () => {
    expect(existsSync(pngPath)).toBe(true);
    const meta = JSON.parse(readFileSync(alphaMetaPath, 'utf8'));
    expect(meta.hasAlpha).toBe(true);
  });
});