// Round state machine: playfield rendering, rAF loop, hit/miss handling, fairness, pause, completion.

import { el, clear } from "./dom.js";
import { pickNextTarget } from "./deck.js";
import { computeMotionStep, clampX } from "./motion.js";
import {
  computeElementSize,
  createInitialSpawns,
  ensureTargetPresent,
  pickReplacementWord
} from "./spawner.js";

export function createRoundController({
  playfieldNode,
  hud,
  prompt,
  audio,
  celebration,
  pauseOverlay,
  registries,
  onRestartRequested
}) {
  let rafId = null;
  let lastTs = 0;
  let paused = false;
  let completed = false;
  let stars = 0;
  let currentSettings = null;
  let currentTheme = null;
  let currentDeck = null;
  let currentTarget = null;
  let rng = Math.random;
  let elements = [];
  let spriteCounter = 0;
  let reducedMotion = false;

  const mq = globalThis.matchMedia ? globalThis.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (mq) {
    reducedMotion = mq.matches;
    mq.addEventListener("change", (e) => {
      reducedMotion = e.matches;
    });
  }

  function getBounds() {
    const rect = playfieldNode.getBoundingClientRect();
    return {
      width: Math.max(300, rect.width || window.innerWidth),
      height: Math.max(240, rect.height || window.innerHeight - 90)
    };
  }

  function computeLabelFontSize(size, wordText, wordLabelCfg) {
    const zoneW = size * (wordLabelCfg.w || 0.6);
    const zoneH = size * (wordLabelCfg.h || 0.36);
    const len = Math.max(3, wordText.length);
    const isPhone = window.innerWidth <= 600;
    const minPx = isPhone ? 22 : 28;
    // Approximate uppercase Fredoka character width ~ 0.64em
    const fitW = (zoneW * 0.86) / (len * 0.68);
    const fitH = zoneH * 0.82;
    const ideal = Math.min(fitW, fitH, 42);
    return Math.max(minPx, Math.floor(ideal));
  }

  function computeSpeedPxPerSec() {
    const bounds = getBounds();
    const speedMap = registries.defaults.speed;
    const mult = (speedMap[currentSettings.speed] && speedMap[currentSettings.speed].multiplier) || 1.0;
    const heightScale = Math.max(0.55, bounds.height / 900);
    const rmScale = reducedMotion ? (registries.defaults.reducedMotionMultiplier || 0.5) : 1.0;
    return currentTheme.baseSpeed * mult * heightScale * rmScale;
  }

  function spriteForItem(item) {
    if (currentTheme.motionPattern === "zigzag-buzz" && currentTheme.sprites.length >= 2) {
      return item.dir < 0 ? currentTheme.sprites[0] : currentTheme.sprites[1];
    }
    return currentTheme.sprites[item.spriteIndex % currentTheme.sprites.length];
  }

  function updateElementDom(item) {
    if (!item.node) return;
    item.node.setAttribute("aria-label", item.word.text);
    item.node.dataset.word = item.word.text;
    item.node.dataset.wordId = item.word.id;
    item.node.style.width = `${item.size}px`;
    item.node.style.height = `${item.size}px`;
    item.node.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) scale(${item.scale.toFixed(3)})`;

    if (item.labelNode) {
      item.labelNode.textContent = item.word.text;
      const wl = currentTheme.wordLabel;
      const fs = computeLabelFontSize(item.size, item.word.text, wl);
      item.labelNode.style.fontSize = `${fs}px`;
      item.labelNode.style.left = `${(wl.x * 100).toFixed(1)}%`;
      item.labelNode.style.top = `${(wl.y * 100).toFixed(1)}%`;
      item.labelNode.style.maxWidth = `${(wl.w * 100).toFixed(1)}%`;
      item.labelNode.style.color = wl.color || "#1D3557";
    }
    if (item.spriteNode && !item.isHit) {
      const nextSrc = spriteForItem(item);
      if (item.spriteNode.dataset.src !== nextSrc) {
        item.spriteNode.src = nextSrc;
        item.spriteNode.dataset.src = nextSrc;
      }
    }
  }

  function mountElement(item) {
    const wl = currentTheme.wordLabel;
    const initialSrc = spriteForItem(item);
    const spriteNode = el("img", {
      class: "game-element-sprite",
      src: initialSrc,
      alt: "",
      "aria-hidden": "true",
      draggable: "false",
      dataset: { src: initialSrc }
    });
    const labelNode = el("span", {
      class: wl.badge ? "game-element-label has-badge" : "game-element-label",
      text: item.word.text
    });
    const btn = el("button", {
      type: "button",
      class: "game-element",
      "aria-label": item.word.text,
      dataset: {
        word: item.word.text,
        wordId: item.word.id,
        theme: currentTheme.id
      },
      onClick: () => handleElementTap(item)
    }, [spriteNode, labelNode]);

    item.node = btn;
    item.spriteNode = spriteNode;
    item.labelNode = labelNode;
    updateElementDom(item);
    playfieldNode.appendChild(btn);
  }

  function spawnHitEffects(item) {
    const cx = item.x + item.size * 0.5;
    const cy = item.y + item.size * 0.5;
    const fxList = currentTheme.hitEffects || [];
    fxList.forEach((fxSrc, idx) => {
      const isTopFx = fxSrc.includes("dizzy-stars");
      const fxNode = el("div", {
        class: `hit-effect-node fx-${currentTheme.hitAnimation}`,
        dataset: {
          sfx: currentTheme.sfx.hit || "",
          fx: fxSrc,
          theme: currentTheme.id
        },
        style: {
          left: `${cx.toFixed(1)}px`,
          top: `${(isTopFx ? cy - item.size * 0.42 : cy).toFixed(1)}px`,
          width: `${Math.round(item.size * 1.15)}px`,
          height: `${Math.round(isTopFx ? item.size * 0.58 : item.size * 1.15)}px`
        }
      }, [
        el("img", { src: fxSrc, alt: "", "aria-hidden": "true", draggable: "false" })
      ]);
      playfieldNode.appendChild(fxNode);
      setTimeout(() => {
        if (fxNode.parentNode) fxNode.parentNode.removeChild(fxNode);
      }, 650 + idx * 60);
    });
  }

  function replaceHitElement(item) {
    const bounds = getBounds();
    const size = computeElementSize(bounds, currentSettings.count);
    const nextWord = pickReplacementWord(elements, currentDeck.items, currentTarget, rng);
    spriteCounter += 1;

    item.isHit = false;
    item.word = nextWord;
    item.size = size;
    item.spriteIndex = spriteCounter % currentTheme.sprites.length;
    item.phase = rng() * Math.PI * 2;
    item.age = 0;
    item.scale = 1;

    const laneW = Math.max(size, bounds.width / currentSettings.count);
    const laneCenter = laneW * item.slot + laneW * 0.5 - size * 0.5;
    item.baseX = clampX(laneCenter + (rng() - 0.5) * 32, size, bounds.width);

    if (currentTheme.motionPattern === "float-up") {
      item.x = item.baseX;
      item.y = bounds.height + 10;
    } else if (currentTheme.motionPattern === "zigzag-buzz") {
      item.dir = rng() < 0.5 ? 1 : -1;
      item.x = item.dir > 0 ? -size * 0.5 : bounds.width - size * 0.5;
      item.baseY = 20 + rng() * Math.max(20, bounds.height - size - 40);
      item.y = item.baseY;
    } else {
      item.x = item.baseX;
      item.baseY = Math.max(24, bounds.height * 0.14) + rng() * Math.max(20, bounds.height - size - 60);
      item.y = bounds.height - size * 0.4;
    }

    if (item.node) {
      item.node.classList.remove("is-hit", `hit-${currentTheme.hitAnimation}`, "is-wrong");
      item.spriteNode.dataset.src = "";
      updateElementDom(item);
    }
  }

  function handleElementTap(item) {
    if (paused || completed || item.isHit) return;
    audio.unlock();

    if (currentTarget && item.word.id === currentTarget.id) {
      // CORRECT TAP
      item.isHit = true;
      stars += 1;
      hud.updateProgress(stars, currentSettings.roundLength);
      audio.playSfx(currentTheme.sfx.hit);
      spawnHitEffects(item);

      if (item.node) {
        item.node.classList.add("is-hit", `hit-${currentTheme.hitAnimation}`);
        if (currentTheme.hitSprite && item.spriteNode) {
          item.spriteNode.src = currentTheme.hitSprite;
          item.spriteNode.dataset.src = currentTheme.hitSprite;
        }
      }

      const targetMatches = currentSettings.roundLength === "endless" ? Infinity : Number(currentSettings.roundLength);
      if (stars >= targetMatches) {
        setTimeout(() => finishRound(), 420);
        return;
      }

      // Advance to next target word (strictly different from previous)
      const prevId = currentTarget.id;
      currentTarget = pickNextTarget(currentDeck.items, prevId, rng);

      // Guarantee target is on screen right away (fairness AC-30)
      const updated = ensureTargetPresent(elements, currentTarget, rng);
      if (updated) updateElementDom(updated);

      prompt.setTarget(currentTarget, true);

      setTimeout(() => {
        if (!completed && elements.includes(item)) {
          replaceHitElement(item);
          const guaranteed = ensureTargetPresent(elements, currentTarget, rng);
          if (guaranteed) updateElementDom(guaranteed);
        }
      }, 480);
    } else {
      // WRONG TAP — gentle wobble, soft boop, spoken hint, no lost stars
      audio.playSfx("wrong");
      if (item.node) {
        item.node.classList.remove("is-wrong");
        void item.node.offsetWidth;
        item.node.classList.add("is-wrong");
        setTimeout(() => {
          if (item.node) item.node.classList.remove("is-wrong");
        }, 460);
      }
      prompt.speakWrongHint(item.word);
    }
  }

  function finishRound() {
    if (completed) return;
    completed = true;
    stopLoop();
    prompt.cancelSpeech();
    audio.playSfx("celebrate");
    celebration.show(stars);
  }

  function step(ts) {
    if (paused || completed) {
      rafId = null;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dtSec = Math.min(0.08, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    const bounds = getBounds();
    const speedPx = computeSpeedPxPerSec();

    for (const item of elements) {
      if (item.isHit) continue;
      const next = computeMotionStep(
        currentTheme.motionPattern,
        item,
        dtSec,
        bounds,
        speedPx,
        reducedMotion
      );
      item.x = next.x;
      item.y = next.y;
      item.scale = next.scale;
      item.dir = next.dir;
      item.age = next.age;

      if (next.recycled) {
        // Reposition subtly on recycle and preserve fairness
        const isLastTarget =
          currentTarget &&
          item.word.id === currentTarget.id &&
          elements.filter((e) => !e.isHit && e.word.id === currentTarget.id).length <= 1;

        if (!isLastTarget) {
          item.word = pickReplacementWord(elements, currentDeck.items, currentTarget, rng);
        }
        if (currentTheme.motionPattern === "hop-peek") {
          item.baseX = clampX(rng() * Math.max(10, bounds.width - item.size), item.size, bounds.width);
          const bandTop = Math.max(24, bounds.height * 0.14);
          const bandBot = Math.max(bandTop + 20, bounds.height - item.size - 36);
          item.baseY = bandTop + rng() * (bandBot - bandTop);
        } else if (currentTheme.motionPattern === "float-up") {
          item.baseX = clampX(rng() * Math.max(10, bounds.width - item.size), item.size, bounds.width);
        } else if (currentTheme.motionPattern === "zigzag-buzz") {
          item.baseY = 20 + rng() * Math.max(20, bounds.height - item.size - 40);
        }
      }
      updateElementDom(item);
    }

    // Strict fairness check: guarantee target present every frame
    const patched = ensureTargetPresent(elements, currentTarget, rng);
    if (patched) updateElementDom(patched);

    rafId = requestAnimationFrame(step);
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    lastTs = 0;
    rafId = requestAnimationFrame(step);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function start({ settings, theme, deck, rngFn }) {
    stopLoop();
    currentSettings = { ...settings };
    currentTheme = theme;
    currentDeck = deck;
    rng = rngFn;
    paused = false;
    completed = false;
    stars = 0;
    spriteCounter = 0;

    celebration.hide();
    pauseOverlay.hide();
    clear(playfieldNode);

    currentTarget = pickNextTarget(deck.items, null, rng);
    hud.updateProgress(stars, settings.roundLength);
    prompt.setConfig(settings.promptMode, settings.voice);
    prompt.setTarget(currentTarget, true);

    const bounds = getBounds();
    elements = createInitialSpawns(settings.count, deck.items, currentTarget, theme, bounds, rng);
    for (const item of elements) {
      mountElement(item);
    }

    startLoop();
  }

  function pause(showOverlay = true) {
    if (completed || paused) return;
    paused = true;
    stopLoop();
    if (showOverlay) pauseOverlay.show();
  }

  function resume() {
    if (completed) return;
    paused = false;
    pauseOverlay.hide();
    startLoop();
  }

  function applyLiveSettings(nextSettings) {
    currentSettings = { ...nextSettings };
    prompt.setConfig(nextSettings.promptMode, nextSettings.voice);
    audio.updateChannels(nextSettings);
  }

  function handleResize() {
    if (!currentSettings || !elements.length) return;
    const bounds = getBounds();
    const size = computeElementSize(bounds, currentSettings.count);
    for (const item of elements) {
      item.size = size;
      item.baseX = clampX(item.baseX, size, bounds.width);
      item.x = clampX(item.x, size, bounds.width);
      item.y = Math.min(item.y, Math.max(10, bounds.height - size));
      updateElementDom(item);
    }
  }

  window.addEventListener("resize", handleResize);

  return {
    start,
    pause,
    resume,
    finishRound,
    applyLiveSettings,
    isPaused: () => paused,
    isCompleted: () => completed,
    getCurrentTheme: () => currentTheme,
    getStars: () => stars,
    requestRestart: onRestartRequested
  };
}
