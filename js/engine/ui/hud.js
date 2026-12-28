// Top HUD bar: Home, stars/progress, prompt banner, Hear it again, Finish (Endless), Pause, Settings.

import { el, clear, iconImg } from "../dom.js";

export function createHud(callbacks) {
  const starsWrap = el("div", { class: "hud-stars", "aria-hidden": "true" });
  const progressText = el("span", { class: "hud-progress-text", text: "0 / 8" });
  const progressBox = el("div", { class: "hud-progress", "aria-live": "polite" }, [
    starsWrap,
    progressText
  ]);

  const homeLink = el("a", {
    class: "hud-btn",
    href: "index.html",
    "aria-label": "Home"
  }, [iconImg("icon-home")]);

  const promptBanner = el("div", {
    class: "prompt-banner",
    id: "promptBanner"
  });

  const replayBtn = el("button", {
    class: "hud-btn hud-btn-replay",
    type: "button",
    id: "replayBtn",
    "aria-label": "Hear it again",
    onClick: () => callbacks.onReplay()
  }, [iconImg("icon-speaker"), el("span", { class: "hud-btn-label", text: "Hear it again" })]);

  const finishBtn = el("button", {
    class: "hud-btn hud-btn-finish",
    type: "button",
    id: "finishBtn",
    "aria-label": "Finish",
    hidden: true,
    onClick: () => callbacks.onFinish()
  }, [iconImg("icon-flag"), el("span", { class: "hud-btn-label", text: "Finish" })]);

  const pauseBtn = el("button", {
    class: "hud-btn",
    type: "button",
    id: "pauseBtn",
    "aria-label": "Pause",
    onClick: () => callbacks.onPause()
  }, [iconImg("icon-pause")]);

  const settingsBtn = el("button", {
    class: "hud-btn",
    type: "button",
    id: "settingsBtn",
    "aria-label": "Settings",
    onClick: () => callbacks.onSettings()
  }, [iconImg("icon-settings")]);

  const bar = el("header", { class: "hud-bar" }, [
    el("div", { class: "hud-group" }, [homeLink, progressBox]),
    el("div", { class: "prompt-wrap" }, [promptBanner, replayBtn]),
    el("div", { class: "hud-group" }, [finishBtn, pauseBtn, settingsBtn])
  ]);

  function updateProgress(stars, roundLength) {
    const isEndless = roundLength === "endless";
    finishBtn.hidden = !isEndless;
    progressBox.dataset.stars = String(stars);
    clear(starsWrap);

    if (isEndless) {
      starsWrap.appendChild(iconImg("icon-star"));
      progressText.textContent = `${stars} ★`;
    } else {
      const total = Number(roundLength) || 8;
      for (let i = 0; i < total; i++) {
        starsWrap.appendChild(iconImg(i < stars ? "icon-star" : "icon-star-empty"));
      }
      progressText.textContent = `${stars} / ${total}`;
    }
  }

  return {
    node: bar,
    promptBanner,
    updateProgress
  };
}
