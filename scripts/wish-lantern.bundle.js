var WishLantern = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // scripts/wish-lantern.shared.js
  var wish_lantern_shared_exports = {};
  __export(wish_lantern_shared_exports, {
    LANTERN_ART_ID: () => LANTERN_ART_ID,
    LANTERN_ASSET_PATH: () => LANTERN_ASSET_PATH,
    LANTERN_BEHIND_Z_INDEX: () => LANTERN_BEHIND_Z_INDEX,
    LANTERN_FLYING_CLASS: () => LANTERN_FLYING_CLASS,
    LANTERN_FOREGROUND_Z_INDEX: () => LANTERN_FOREGROUND_Z_INDEX,
    LANTERN_MESSAGE_REVEAL_RISE_KEYFRAME_PERCENT: () => LANTERN_MESSAGE_REVEAL_RISE_KEYFRAME_PERCENT,
    LANTERN_OPACITY_FADE_KEYFRAME_PERCENT: () => LANTERN_OPACITY_FADE_KEYFRAME_PERCENT,
    LANTERN_RISE_ANIMATION_MS: () => LANTERN_RISE_ANIMATION_MS,
    LANTERN_RISE_FROM_BOTTOM_CLASS: () => LANTERN_RISE_FROM_BOTTOM_CLASS,
    LANTERN_RISE_KEYFRAME_NAME: () => LANTERN_RISE_KEYFRAME_NAME,
    LANTERN_STAGGER_MS: () => LANTERN_STAGGER_MS,
    MAIN_CONTENT_Z_INDEX: () => MAIN_CONTENT_Z_INDEX,
    SOUND_CONTROL_Z_INDEX: () => SOUND_CONTROL_Z_INDEX,
    WISH_LANTERN_COUNT: () => WISH_LANTERN_COUNT,
    WISH_LANTERN_HORIZONTAL_PERCENT: () => WISH_LANTERN_HORIZONTAL_PERCENT,
    WISH_LANTERN_SLOTS: () => WISH_LANTERN_SLOTS,
    applyLanternOriginStyles: () => applyLanternOriginStyles,
    getMessageRevealDelayMs: () => getMessageRevealDelayMs,
    getWishLanternSlots: () => getWishLanternSlots,
    launchWishLantern: () => launchWishLantern,
    launchWishLanternFleet: () => launchWishLanternFleet,
    launchWishLanternShowcase: () => launchWishLanternShowcase
  });
  var MAIN_CONTENT_Z_INDEX = 10;
  var LANTERN_BEHIND_Z_INDEX = 6;
  var SOUND_CONTROL_Z_INDEX = 20;
  var LANTERN_FOREGROUND_Z_INDEX = 15;
  var LANTERN_RISE_ANIMATION_MS = 4500;
  var LANTERN_STAGGER_MS = 600;
  var WISH_LANTERN_SLOTS = [
    { id: "left", xPercent: 14, delayMs: 0, layer: "front", swayDurationS: 4.9, swayDelayMs: 0 },
    { id: "center", xPercent: 50, delayMs: LANTERN_STAGGER_MS, layer: "front", swayDurationS: 5.35, swayDelayMs: 140 },
    { id: "right", xPercent: 86, delayMs: LANTERN_STAGGER_MS * 2, layer: "front", swayDurationS: 5.05, swayDelayMs: 280 },
    { id: "behind", xPercent: 62, delayMs: LANTERN_STAGGER_MS * 3, layer: "behind", swayDurationS: 5.55, swayDelayMs: 90 }
  ];
  var WISH_LANTERN_COUNT = WISH_LANTERN_SLOTS.length;
  var WISH_LANTERN_HORIZONTAL_PERCENT = WISH_LANTERN_SLOTS.map((slot) => slot.xPercent);
  var LANTERN_FLYING_CLASS = "flying";
  var LANTERN_RISE_FROM_BOTTOM_CLASS = "rise-from-bottom";
  var LANTERN_RISE_KEYFRAME_NAME = "lanternRiseFromBottom";
  var LANTERN_OPACITY_FADE_KEYFRAME_PERCENT = 88;
  var LANTERN_MESSAGE_REVEAL_RISE_KEYFRAME_PERCENT = 50;
  var LANTERN_ART_ID = "aakashKandilArt";
  var LANTERN_ASSET_PATH = "./assets/aakash-kandil.png";
  function getMessageRevealDelayMs(slotId = "center") {
    const slot = WISH_LANTERN_SLOTS.find((entry) => entry.id === slotId);
    if (!slot) {
      throw new Error(`unknown lantern slot "${slotId}"`);
    }
    const risePercent = slotId === "center" ? LANTERN_MESSAGE_REVEAL_RISE_KEYFRAME_PERCENT : LANTERN_OPACITY_FADE_KEYFRAME_PERCENT;
    return slot.delayMs + Math.round(
      LANTERN_RISE_ANIMATION_MS * (risePercent / 100)
    );
  }
  function getWishLanternSlots() {
    return WISH_LANTERN_SLOTS.map(({ xPercent, delayMs, layer }) => ({
      xPercent,
      yPercent: 100,
      delayMs,
      layer
    }));
  }
  function applyLanternOriginStyles(lanternEl, xPercent = 50, yPercent = 100, swayDurationS = 5.2, swayDelayMs = 0) {
    lanternEl.style.setProperty("--lantern-x", `${xPercent}%`);
    lanternEl.style.setProperty("--lantern-y", `${yPercent}%`);
    lanternEl.style.setProperty("--lantern-sway-duration", `${swayDurationS}s`);
    lanternEl.style.setProperty("--lantern-sway-delay", `${swayDelayMs}ms`);
  }
  function isLanternRiseAnimation(event, lanternEl) {
    if (event.target !== lanternEl) {
      return false;
    }
    const name = event.animationName || "";
    return name === LANTERN_RISE_KEYFRAME_NAME || name.endsWith(LANTERN_RISE_KEYFRAME_NAME);
  }
  function launchWishLantern(lanternEl, {
    onComplete,
    xPercent = 50,
    delayMs = 0,
    swayDurationS = 5.2,
    swayDelayMs = 0
  } = {}) {
    if (!lanternEl) {
      throw new Error("lantern element required");
    }
    if (lanternEl.dataset.lanternLaunching === "true") {
      return false;
    }
    lanternEl.dataset.lanternLaunching = "true";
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
      lanternEl.removeEventListener("animationend", handleEnd);
      globalThis.clearTimeout(fallbackTimer);
      globalThis.clearTimeout(delayTimer);
      lanternEl.hidden = true;
      lanternEl.classList.remove(LANTERN_FLYING_CLASS, LANTERN_RISE_FROM_BOTTOM_CLASS);
      lanternEl.dataset.lanternLaunching = "false";
      if (typeof onComplete === "function") {
        onComplete();
      }
    };
    const handleEnd = (event) => {
      if (!isLanternRiseAnimation(event, lanternEl)) {
        return;
      }
      finish();
    };
    lanternEl.addEventListener("animationend", handleEnd);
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
  function launchWishLanternShowcase(showcaseEl, { onComplete } = {}) {
    if (!showcaseEl) {
      throw new Error("lantern showcase element required");
    }
    if (showcaseEl.dataset.lanternLaunching === "true") {
      return false;
    }
    const lanterns = collectShowcaseLanterns(showcaseEl);
    if (lanterns.length !== WISH_LANTERN_COUNT) {
      throw new Error(`expected ${WISH_LANTERN_COUNT} lanterns, found ${lanterns.length}`);
    }
    showcaseEl.dataset.lanternLaunching = "true";
    showcaseEl.hidden = false;
    let remaining = lanterns.length;
    const slotDone = () => {
      remaining -= 1;
      if (remaining > 0) {
        return;
      }
      showcaseEl.dataset.lanternLaunching = "false";
      showcaseEl.hidden = true;
      if (typeof onComplete === "function") {
        onComplete();
      }
    };
    lanterns.forEach(({ el, xPercent, delayMs, swayDurationS, swayDelayMs }) => {
      launchWishLantern(el, {
        xPercent,
        delayMs,
        swayDurationS,
        swayDelayMs,
        onComplete: slotDone
      });
    });
    return true;
  }
  function launchWishLanternFleet(fleetEl, options) {
    return launchWishLanternShowcase(fleetEl, options);
  }
  return __toCommonJS(wish_lantern_shared_exports);
})();
