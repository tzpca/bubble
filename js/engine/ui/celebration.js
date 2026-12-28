// Round-complete celebration overlay & Pause overlay.

import { el } from "../dom.js";

export function createCelebrationOverlay({ onPlayAgain, onRandomizeTheme }) {
  const subtitle = el("p", { class: "overlay-subtitle", text: "You earned 8 stars!" });

  const art = el("img", {
    class: "celebration-art",
    src: "assets/img/ui/celebration-stars.svg",
    alt: "Celebration stars",
    draggable: "false"
  });

  const playAgainBtn = el("button", {
    type: "button",
    class: "overlay-btn overlay-btn-primary",
    id: "playAgainBtn",
    text: "Play Again",
    onClick: () => onPlayAgain()
  });

  const randomizeThemeBtn = el("button", {
    type: "button",
    class: "overlay-btn overlay-btn-warm",
    id: "randomizeThemeBtn",
    text: "Randomize Theme",
    onClick: () => onRandomizeTheme()
  });

  const homeLink = el("a", {
    class: "overlay-btn overlay-btn-secondary",
    id: "celebrationHomeLink",
    href: "index.html",
    text: "Home"
  });

  const overlay = el("div", {
    class: "game-overlay",
    id: "celebrationOverlay",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "celebrationHeading",
    hidden: true
  }, [
    el("div", { class: "overlay-card" }, [
      art,
      el("h1", { class: "overlay-title", id: "celebrationHeading", text: "Great job!" }),
      subtitle,
      el("div", { class: "overlay-actions" }, [playAgainBtn, randomizeThemeBtn, homeLink])
    ])
  ]);

  function show(stars) {
    subtitle.textContent = stars === 1 ? "You earned 1 star!" : `You earned ${stars} stars!`;
    overlay.hidden = false;
    playAgainBtn.focus();
  }

  function hide() {
    overlay.hidden = true;
  }

  return { node: overlay, show, hide };
}

export function createPauseOverlay({ onResume, onCustomize }) {
  const resumeBtn = el("button", {
    type: "button",
    class: "overlay-btn overlay-btn-primary",
    id: "keepPlayingBtn",
    text: "Keep Playing",
    onClick: () => onResume()
  });

  const customizeBtn = el("button", {
    type: "button",
    class: "overlay-btn overlay-btn-warm",
    id: "pauseCustomizeBtn",
    text: "Customize",
    onClick: () => onCustomize()
  });

  const homeLink = el("a", {
    class: "overlay-btn overlay-btn-secondary",
    id: "pauseHomeLink",
    href: "index.html",
    text: "Home"
  });

  const overlay = el("div", {
    class: "game-overlay",
    id: "pauseOverlay",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "pauseHeading",
    hidden: true
  }, [
    el("div", { class: "overlay-card" }, [
      el("h2", { class: "overlay-title", id: "pauseHeading", text: "Paused" }),
      el("p", { class: "overlay-subtitle", text: "Take a quick breather!" }),
      el("div", { class: "overlay-actions" }, [resumeBtn, customizeBtn, homeLink])
    ])
  ]);

  function show() {
    overlay.hidden = false;
    resumeBtn.focus();
  }

  function hide() {
    overlay.hidden = true;
  }

  return { node: overlay, show, hide };
}
