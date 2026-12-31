import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import {
  LANTERN_FLYING_CLASS,
  LANTERN_BEHIND_Z_INDEX,
  LANTERN_FOREGROUND_Z_INDEX,
  LANTERN_RISE_FROM_BOTTOM_CLASS,
  LANTERN_STAGGER_MS,
  MAIN_CONTENT_Z_INDEX,
  WISH_LANTERN_COUNT,
  LANTERN_MESSAGE_REVEAL_RISE_KEYFRAME_PERCENT,
  LANTERN_OPACITY_FADE_KEYFRAME_PERCENT,
  LANTERN_RISE_ANIMATION_MS,
  getMessageRevealDelayMs,
  getWishLanternSlots,
  launchWishLantern,
  launchWishLanternShowcase,
} from '../scripts/wish-lantern.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const indexHtml = readFileSync(join(__dirname, '..', 'index.html'), 'utf8');

describe('wish-lantern behavior', () => {
  it('places lanterns in front of the main card and below sound control', () => {
    expect(LANTERN_FOREGROUND_Z_INDEX).toBeGreaterThan(MAIN_CONTENT_Z_INDEX);
    expect(LANTERN_FOREGROUND_Z_INDEX).toBeLessThan(20);
  });

  it('reveals the message when the center lantern reaches the viewport middle', () => {
    const expected = LANTERN_STAGGER_MS + Math.round(
      LANTERN_RISE_ANIMATION_MS * (LANTERN_MESSAGE_REVEAL_RISE_KEYFRAME_PERCENT / 100),
    );
    expect(getMessageRevealDelayMs()).toBe(expected);
    expect(getMessageRevealDelayMs('center')).toBe(expected);
    expect(LANTERN_MESSAGE_REVEAL_RISE_KEYFRAME_PERCENT).toBe(50);
    expect(LANTERN_OPACITY_FADE_KEYFRAME_PERCENT).toBe(88);
  });

  it('launches four lanterns from left, center, right, and behind with stagger', () => {
    expect(WISH_LANTERN_COUNT).toBe(4);
    expect(LANTERN_BEHIND_Z_INDEX).toBeLessThan(MAIN_CONTENT_Z_INDEX);
    const slots = getWishLanternSlots();
    expect(slots.map((s) => s.xPercent)).toEqual([14, 50, 86, 62]);
    expect(slots.map((s) => s.delayMs)).toEqual([0, LANTERN_STAGGER_MS, LANTERN_STAGGER_MS * 2, LANTERN_STAGGER_MS * 3]);
    expect(slots[3].layer).toBe('behind');
  });

  it('launchWishLanternShowcase requires every configured slot', () => {
    const dom = new JSDOM(
      '<div id="showcase"><div data-lantern-slot="left" class="diwali-lantern"></div></div>',
      { pretendToBeVisual: true },
    );
    const showcase = dom.window.document.getElementById('showcase');
    expect(() => launchWishLanternShowcase(showcase, {})).toThrow(/missing lantern slot "center"/);
  });

  describe('launchWishLantern', () => {
    let dom;
    let lantern;

    beforeEach(() => {
      vi.useFakeTimers();
      dom = new JSDOM(
        `<div id="diwaliLantern" class="diwali-lantern" hidden></div>`,
        { pretendToBeVisual: true },
      );
      globalThis.requestAnimationFrame = (cb) => {
        cb();
        return 0;
      };
      lantern = dom.window.document.getElementById('diwaliLantern');
    });

    afterEach(() => {
      vi.useRealTimers();
      delete globalThis.requestAnimationFrame;
    });

    it('shows the lantern and starts the bottom-rise animation classes', () => {
      const onComplete = vi.fn();
      expect(launchWishLantern(lantern, { onComplete })).toBe(true);
      vi.advanceTimersByTime(0);
      expect(lantern.hidden).toBe(false);
      expect(lantern.classList.contains(LANTERN_RISE_FROM_BOTTOM_CLASS)).toBe(true);
      expect(lantern.classList.contains(LANTERN_FLYING_CLASS)).toBe(true);
      expect(lantern.style.getPropertyValue('--lantern-x')).toBe('50%');
      expect(lantern.style.getPropertyValue('--lantern-y')).toBe('100%');
      expect(onComplete).not.toHaveBeenCalled();
    });

    it('completes only after lanternRiseFromBottom animation ends', () => {
      const onComplete = vi.fn();
      const fireAnimationEnd = (animationName) => {
        const event = new dom.window.Event('animationend', { bubbles: false });
        event.animationName = animationName;
        Object.defineProperty(event, 'target', { value: lantern });
        lantern.dispatchEvent(event);
      };

      launchWishLantern(lantern, { onComplete });
      vi.advanceTimersByTime(0);
      fireAnimationEnd('wordGlow');
      expect(onComplete).not.toHaveBeenCalled();
      fireAnimationEnd('lanternRiseFromBottom');
      expect(onComplete).toHaveBeenCalledOnce();
      expect(lantern.hidden).toBe(true);
    });

    it('does not launch twice while already flying', () => {
      launchWishLantern(lantern, {});
      vi.advanceTimersByTime(0);
      expect(launchWishLantern(lantern, {})).toBe(false);
    });
  });
});

describe('index.html lantern presentation', () => {
  it('uses foreground fleet z-index and bottom-to-top rise keyframes', () => {
    expect(indexHtml).toMatch(/\.lantern-fleet--front[\s\S]*?z-index:\s*15/);
    expect(indexHtml).toMatch(/\.lantern-fleet--behind[\s\S]*?z-index:\s*6/);
    expect(indexHtml).toContain('lanternShowcase');
    expect(indexHtml).toContain('data-lantern-slot="left"');
    expect(indexHtml).toContain('data-lantern-slot="behind"');
    expect(indexHtml).toContain('@keyframes lanternRiseFromBottom');
    expect(indexHtml).toContain('lanternRiseFromBottom');
    expect(indexHtml).not.toContain('lanternPhotoMotionBlur');
    expect(indexHtml).toContain(`--lantern-rise-duration: ${LANTERN_RISE_ANIMATION_MS / 1000}s`);
    expect(indexHtml).toMatch(/lanternRiseFromBottom var\(--lantern-rise-duration\) cubic-bezier/);
    expect(indexHtml).toContain('@keyframes lanternDriftSway');
    expect(indexHtml).toMatch(/lanternRiseFromBottom[\s\S]*?50%[\s\S]*?-48vh/);
    expect(indexHtml).toContain('--glass-bg-mid');
  });

  it('renders photorealistic Aakash Kandil asset with scene compositing', () => {
    expect(indexHtml).toContain('lantern-ground-shadow');
    expect(indexHtml).toContain('lantern-light-bloom');
    expect(indexHtml).toContain('lantern-scene');
    expect(indexHtml).toContain('id="aakashKandilArt"');
    expect(indexHtml).toContain('./assets/aakash-kandil.png');
    expect(indexHtml).toContain('lantern-art-photo');
    expect(indexHtml).not.toContain('mix-blend-mode: lighten');
    expect(indexHtml).toContain('aakash-kandil');
    expect(indexHtml).toMatch(/\.diwali-lantern \{[\s\S]*?54vw/);
    expect(indexHtml).toMatch(/\.diwali-lantern--side[\s\S]*?44vw/);
    const lanternNodes = indexHtml.match(/data-lantern-slot="/g) || [];
    expect(lanternNodes).toHaveLength(WISH_LANTERN_COUNT);
  });

  it('loads browser lantern bundle for file and static hosting', () => {
    expect(indexHtml).toContain('./scripts/wish-lantern.bundle.js');
    expect(indexHtml).toContain('launchWishLanternShowcase');
    expect(indexHtml).toContain('getMessageRevealDelayMs');
    expect(indexHtml).toMatch(/\.message-container[\s\S]*?max-height:\s*0/);
    expect(indexHtml).toContain('syncMessageContainerHeight');
    expect(indexHtml).not.toMatch(/<script[^>]*type="module"/);
  });
});