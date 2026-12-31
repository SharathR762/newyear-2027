import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bundlePath = join(root, 'scripts', 'wish-lantern.bundle.js');

describe('wish-lantern.bundle.js', () => {
  it('exists for static hosting and file:// opens', () => {
    expect(existsSync(bundlePath)).toBe(true);
  });

  it('exposes launchWishLantern on window.WishLantern', () => {
    const code = readFileSync(bundlePath, 'utf8');
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      runScripts: 'outside-only',
    });
    dom.window.eval(code);
    expect(typeof dom.window.WishLantern.launchWishLantern).toBe('function');
  });
});