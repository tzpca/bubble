// Game page boot: load registries, resolve settings & URL overrides, mount UI, start round.

import { el, clear } from "./dom.js";
import { loadRegistries } from "./registry.js";
import { createRng, resolveEffectiveSettings } from "./settings.js";
import { loadDeckItems } from "./deck.js";
import { createAudioManager } from "./audio.js";
import { createPromptController } from "./prompt.js";
import { resolveThemeAndBackground, applyThemeAndBackground } from "./theme.js";
import { createHud } from "./ui/hud.js";
import { createConfigPanel } from "./ui/config-panel.js";
import { createCelebrationOverlay, createPauseOverlay } from "./ui/celebration.js";
import { createRoundController } from "./round.js";

async function boot() {
  const root = document.getElementById("gameRoot");
  if (!root) return;

  try {
    const registries = await loadRegistries();
    const { settings: initialSettings, seed } = resolveEffectiveSettings(registries, window.location.search);
    let activeSettings = { ...initialSettings };
    const rng = createRng(seed);
    let activeThemeId = null;
    let pendingRestart = false;

    const audio = createAudioManager(registries.audio, activeSettings);

    const unlockOnce = () => {
      audio.unlock();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });

    const bgImg = el("img", {
      class: "game-bg",
      id: "gameBg",
      src: "",
      alt: "",
      "aria-hidden": "true",
      draggable: "false"
    });
    const liveRegion = el("div", {
      class: "sr-only",
      id: "gameLiveRegion",
      "aria-live": "polite",
      "aria-atomic": "true"
    });
    const playfield = el("main", {
      class: "playfield",
      id: "playfield",
      "aria-label": "Playfield"
    });

    let round = null;
    let configPanel = null;

    const hud = createHud({
      onReplay: () => {
        audio.unlock();
        audio.playSfx("ui-tap");
        prompt.replayTarget();
      },
      onFinish: () => {
        audio.unlock();
        audio.playSfx("ui-tap");
        if (round) round.finishRound();
      },
      onPause: () => {
        audio.unlock();
        audio.playSfx("ui-tap");
        if (round) {
          if (round.isPaused()) round.resume();
          else round.pause(true);
        }
      },
      onSettings: () => {
        audio.unlock();
        audio.playSfx("ui-tap");
        if (round) round.pause(false);
        pendingRestart = false;
        if (configPanel) configPanel.open();
      }
    });

    const prompt = createPromptController(hud.promptBanner, liveRegion, audio);

    const celebration = createCelebrationOverlay({
      onPlayAgain: () => {
        audio.unlock();
        audio.playSfx("ui-tap");
        startNewRound(null);
      },
      onRandomizeTheme: () => {
        audio.unlock();
        audio.playSfx("ui-tap");
        const prevId = activeThemeId;
        const otherThemes = registries.themes.filter((t) => t.id !== prevId);
        const picked = otherThemes.length
          ? otherThemes[Math.floor(rng() * otherThemes.length)]
          : registries.themes[0];
        activeSettings = { ...activeSettings, theme: picked.id };
        startNewRound(prevId);
      }
    });

    const pauseOverlay = createPauseOverlay({
      onResume: () => {
        audio.unlock();
        audio.playSfx("ui-tap");
        if (round) round.resume();
      },
      onCustomize: () => {
        audio.unlock();
        audio.playSfx("ui-tap");
        pauseOverlay.hide();
        pendingRestart = false;
        if (configPanel) configPanel.open();
      }
    });

    configPanel = createConfigPanel(registries, {
      getSettings: () => activeSettings,
      onUiTap: () => {
        audio.unlock();
        audio.playSfx("ui-tap");
      },
      onChange: (next, needsRestart) => {
        activeSettings = { ...next };
        if (round) round.applyLiveSettings(activeSettings);
        if (needsRestart) pendingRestart = true;
      },
      onClose: () => {
        if (pendingRestart) {
          pendingRestart = false;
          startNewRound(null);
        } else if (round && round.isPaused() && !round.isCompleted()) {
          round.resume();
        }
      }
    });

    round = createRoundController({
      playfieldNode: playfield,
      hud,
      prompt,
      audio,
      celebration,
      pauseOverlay,
      registries,
      onRestartRequested: () => startNewRound(null)
    });

    clear(root);
    root.appendChild(bgImg);
    root.appendChild(hud.node);
    root.appendChild(playfield);
    root.appendChild(liveRegion);
    root.appendChild(pauseOverlay.node);
    root.appendChild(celebration.node);
    root.appendChild(configPanel.node);

    async function startNewRound(excludeThemeId) {
      const { theme, background } = resolveThemeAndBackground(
        activeSettings,
        registries,
        rng,
        excludeThemeId
      );
      activeThemeId = theme.id;
      applyThemeAndBackground(theme, background, root, bgImg, playfield);
      const deck = await loadDeckItems(activeSettings.deck, registries);
      round.start({
        settings: activeSettings,
        theme,
        deck,
        rngFn: rng
      });
    }

    // Keyboard shortcuts: P toggles pause, Escape closes pause overlay
    window.addEventListener("keydown", (e) => {
      if (configPanel.node.open) return;
      if (e.key === "p" || e.key === "P") {
        if (round.isCompleted()) return;
        if (round.isPaused()) round.resume();
        else round.pause(true);
      } else if (e.key === "Escape" && round.isPaused() && !round.isCompleted()) {
        round.resume();
      }
    });

    await startNewRound(null);
  } catch (err) {
    clear(root);
    root.appendChild(
      el("div", { class: "load-error", role: "alert" }, [
        el("h1", { text: "Oops! Bubble Pop could not load." }),
        el("p", { text: "Please try refreshing the page or returning to the Hub." }),
        el("a", { class: "overlay-btn overlay-btn-primary", href: "index.html", text: "Back to Hub" })
      ])
    );
    // Keep console clean of unhandled rejections
    console.info("Project Bubble load error:", err && err.message ? err.message : String(err));
  }
}

boot();
