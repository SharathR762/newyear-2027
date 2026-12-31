/** Layer z-index: `.wrapper` card uses 10; lanterns rise in front of the card. */
export const MAIN_CONTENT_Z_INDEX = 10;
export const LANTERN_BEHIND_Z_INDEX = 6;
export const SOUND_CONTROL_Z_INDEX = 20;
export const LANTERN_FOREGROUND_Z_INDEX = 15;

/**
 * Four lanterns: left, center, right (in front), then one rising behind the card.
 * Each entry includes launch delay so they flow one after another.
 */
/** Rise time; keep `index.html` `--lantern-rise-duration` in sync (ms / 1000 + "s"). */
export const LANTERN_RISE_ANIMATION_MS = 4500;
export const LANTERN_STAGGER_MS = 600;

export const WISH_LANTERN_SLOTS = [
  { id: 'left', xPercent: 14, delayMs: 0, layer: 'front', swayDurationS: 4.9, swayDelayMs: 0 },
  { id: 'center', xPercent: 50, delayMs: LANTERN_STAGGER_MS, layer: 'front', swayDurationS: 5.35, swayDelayMs: 140 },
  { id: 'right', xPercent: 86, delayMs: LANTERN_STAGGER_MS * 2, layer: 'front', swayDurationS: 5.05, swayDelayMs: 280 },
  { id: 'behind', xPercent: 62, delayMs: LANTERN_STAGGER_MS * 3, layer: 'behind', swayDurationS: 5.55, swayDelayMs: 90 },
];

export const WISH_LANTERN_COUNT = WISH_LANTERN_SLOTS.length;
export const WISH_LANTERN_HORIZONTAL_PERCENT = WISH_LANTERN_SLOTS.map((slot) => slot.xPercent);
export const LANTERN_FLYING_CLASS = 'flying';
export const LANTERN_RISE_FROM_BOTTOM_CLASS = 'rise-from-bottom';
export const LANTERN_RISE_KEYFRAME_NAME = 'lanternRiseFromBottom';
/** Matches `lanternRiseFromBottom` keyframe where opacity begins to fade near the top. */
export const LANTERN_OPACITY_FADE_KEYFRAME_PERCENT = 88;
/** Matches `lanternRiseFromBottom` at 50% — center lantern at viewport middle (-48vh). */
export const LANTERN_MESSAGE_REVEAL_RISE_KEYFRAME_PERCENT = 50;

export const LANTERN_ART_ID = 'aakashKandilArt';
export const LANTERN_ASSET_PATH = './assets/aakash-kandil.png';

export function getMessageRevealDelayMs(slotId = 'center') {
  const slot = WISH_LANTERN_SLOTS.find((entry) => entry.id === slotId);
  if (!slot) {
    throw new Error(`unknown lantern slot "${slotId}"`);
  }
  const risePercent = slotId === 'center'
    ? LANTERN_MESSAGE_REVEAL_RISE_KEYFRAME_PERCENT
    : LANTERN_OPACITY_FADE_KEYFRAME_PERCENT;
  return slot.delayMs + Math.round(
    LANTERN_RISE_ANIMATION_MS * (risePercent / 100),
  );
}

export function getWishLanternSlots() {
  return WISH_LANTERN_SLOTS.map(({ xPercent, delayMs, layer }) => ({
    xPercent,
    yPercent: 100,
    delayMs,
    layer,
  }));
}

export function applyLanternOriginStyles(
  lanternEl,
  xPercent = 50,
  yPercent = 100,
  swayDurationS = 5.2,
  swayDelayMs = 0,
) {
  lanternEl.style.setProperty('--lantern-x', `${xPercent}%`);
  lanternEl.style.setProperty('--lantern-y', `${yPercent}%`);
  lanternEl.style.setProperty('--lantern-sway-duration', `${swayDurationS}s`);
  lanternEl.style.setProperty('--lantern-sway-delay', `${swayDelayMs}ms`);
}

function isLanternRiseAnimation(event, lanternEl) {
  if (event.target !== lanternEl) {
    return false;
  }
  const name = event.animationName || '';
  return (
    name === LANTERN_RISE_KEYFRAME_NAME
    || name.endsWith(LANTERN_RISE_KEYFRAME_NAME)
  );
}

/**
 * Launch one colorful lantern rising from the bottom at a given horizontal slot.
 */
export function launchWishLantern(lanternEl, {
  onComplete,
  xPercent = 50,
  delayMs = 0,
  swayDurationS = 5.2,
  swayDelayMs = 0,
} = {}) {
  if (!lanternEl) {
    throw new Error('lantern element required');
  }
  if (lanternEl.dataset.lanternLaunching === 'true') {
    return false;
  }

  lanternEl.dataset.lanternLaunching = 'true';
  lanternEl.classList.remove(LANTERN_FLYING_CLASS, LANTERN_RISE_FROM_BOTTOM_CLASS);
  applyLanternOriginStyles(lanternEl, xPercent, 100, swayDurationS, swayDelayMs);
  lanternEl.hidden = false;

  let finished = false;
  let fallbackTimer;
  let delayTimer;

  const finish = () => {
    if (finished) {
      return;
    }
    finished = true;
    lanternEl.removeEventListener('animationend', handleEnd);
    globalThis.clearTimeout(fallbackTimer);
    globalThis.clearTimeout(delayTimer);
    lanternEl.hidden = true;
    lanternEl.classList.remove(LANTERN_FLYING_CLASS, LANTERN_RISE_FROM_BOTTOM_CLASS);
    lanternEl.dataset.lanternLaunching = 'false';
    if (typeof onComplete === 'function') {
      onComplete();
    }
  };

  const handleEnd = (event) => {
    if (!isLanternRiseAnimation(event, lanternEl)) {
      return;
    }
    finish();
  };

  lanternEl.addEventListener('animationend', handleEnd);

  delayTimer = globalThis.setTimeout(() => {
    fallbackTimer = globalThis.setTimeout(finish, LANTERN_RISE_ANIMATION_MS + 250);
    globalThis.requestAnimationFrame(() => {
      void lanternEl.offsetWidth;
      lanternEl.classList.add(LANTERN_RISE_FROM_BOTTOM_CLASS, LANTERN_FLYING_CLASS);
    });
  }, delayMs);

  return true;
}

function collectShowcaseLanterns(showcaseEl) {
  return WISH_LANTERN_SLOTS.map((slot) => {
    const el = showcaseEl.querySelector(`[data-lantern-slot="${slot.id}"]`);
    if (!el) {
      throw new Error(`missing lantern slot "${slot.id}"`);
    }
    return { el, ...slot };
  });
}

/**
 * Launch the full Diwali showcase (4 lanterns, staggered).
 */
export function launchWishLanternShowcase(showcaseEl, { onComplete } = {}) {
  if (!showcaseEl) {
    throw new Error('lantern showcase element required');
  }
  if (showcaseEl.dataset.lanternLaunching === 'true') {
    return false;
  }

  const lanterns = collectShowcaseLanterns(showcaseEl);
  if (lanterns.length !== WISH_LANTERN_COUNT) {
    throw new Error(`expected ${WISH_LANTERN_COUNT} lanterns, found ${lanterns.length}`);
  }

  showcaseEl.dataset.lanternLaunching = 'true';
  showcaseEl.hidden = false;

  let remaining = lanterns.length;
  const slotDone = () => {
    remaining -= 1;
    if (remaining > 0) {
      return;
    }
    showcaseEl.dataset.lanternLaunching = 'false';
    showcaseEl.hidden = true;
    if (typeof onComplete === 'function') {
      onComplete();
    }
  };

  lanterns.forEach(({ el, xPercent, delayMs, swayDurationS, swayDelayMs }) => {
    launchWishLantern(el, {
      xPercent,
      delayMs,
      swayDurationS,
      swayDelayMs,
      onComplete: slotDone,
    });
  });

  return true;
}

/** @deprecated Use launchWishLanternShowcase */
export function launchWishLanternFleet(fleetEl, options) {
  return launchWishLanternShowcase(fleetEl, options);
}