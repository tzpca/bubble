// Landing page (Game Hub) controller — pure DOM APIs, defaults to Ages 5-6 whole words.

import { svgEl, clear } from "./engine/dom.js";
import { loadRegistries } from "./engine/registry.js";
import { loadStoredSettings, saveStoredSettings } from "./engine/settings.js";
import { createAudioManager } from "./engine/audio.js";
import { createConfigPanel } from "./engine/ui/config-panel.js";
import { REACT_DURATION_MS, REACT_SPRITE, createHubCharacterState, triggerReaction, resetReaction } from "./hub-character.js";

const AGE_CONFIG = {
  "1-2": {
    badge: "Shapes & Colors • Ages 1–2 • Soon",
    subtitle: "Tap the big glossy bubbles to pop stars, hearts, and shapes!",
    playable: false,
    bubbles: [
      { type: "shape", shape: "star", cx: 154, cy: 134, color: "#FF9E1B", stroke: "#B86000", scale: 1 },
      { type: "shape", shape: "heart", cx: 336, cy: 222, color: "#FF4D79", stroke: "#B51D46", scale: 1 },
      { type: "shape", shape: "moon", cx: 534, cy: 178, color: "#FFD147", stroke: "#B87400", scale: 1 },
      { type: "shape", shape: "star", cx: 308, cy: 76, color: "#FF6B6B", stroke: "#B52B2B", scale: 0.68 }
    ]
  },
  "3-4": {
    badge: "Letters • Ages 3–4 • Soon",
    subtitle: "Tap the floating bubbles to pop letters and hear them sing!",
    playable: false,
    bubbles: [
      { type: "text", label: "A", cx: 154, cy: 134, size: 68, fill: "#1D3557" },
      { type: "text", label: "B", cx: 336, cy: 222, size: 70, fill: "#1D3557" },
      { type: "text", label: "C", cx: 534, cy: 178, size: 66, fill: "#1D3557" },
      { type: "shape", shape: "star", cx: 308, cy: 76, color: "#FF9E1B", stroke: "#B86000", scale: 0.68 }
    ]
  },
  "5-6": {
    badge: "First Words • Ages 5–6",
    subtitle: "Pop the floating word bubbles to read and hear the words!",
    playable: true,
    bubbles: [
      { type: "text", label: "CAT", cx: 154, cy: 134, size: 42, fill: "#1D3557" },
      { type: "text", label: "SUN", cx: 336, cy: 222, size: 44, fill: "#1D3557" },
      { type: "text", label: "DOG", cx: 534, cy: 178, size: 40, fill: "#1D3557" },
      { type: "shape", shape: "star", cx: 308, cy: 76, color: "#FF9E1B", stroke: "#B86000", scale: 0.68 }
    ]
  }
};

function buildShapeNode(item) {
  const s = item.scale || 1;
  const g = svgEl("g", { transform: `translate(${item.cx},${item.cy}) scale(${s})` });
  let d = "";
  if (item.shape === "star") {
    d = "M0 -30 L8.8 -10 L30 -7.5 L14.5 7 L18.5 28.5 L0 18 L-18.5 28.5 L-14.5 7 L-30 -7.5 L-8.8 -10 Z";
  } else if (item.shape === "heart") {
    d = "M0 24 C-32 4 -34 -24 -14 -26 C-4 -27 0 -17 0 -17 C0 -17 4 -27 14 -26 C34 -24 32 4 0 24 Z";
  } else if (item.shape === "moon") {
    d = "M8 -26 A 26 26 0 1 0 26 14 A 20 20 0 1 1 8 -26 Z";
  }
  if (d) {
    g.appendChild(
      svgEl("path", {
        d,
        fill: item.color,
        stroke: item.stroke,
        "stroke-width": "3.5",
        "stroke-linejoin": "round"
      })
    );
  }
  return g;
}

async function initHub() {
  const registries = await loadRegistries();
  let settings = loadStoredSettings(registries);
  let currentAge = "5-6";
  let toastTimer = null;

  const audio = createAudioManager(registries.audio, settings);

  const badgeTextEl = document.getElementById("heroBadgeText");
  const subtitleEl = document.getElementById("heroSubtitle");
  const playBtn = document.getElementById("playButton");
  const playBtnLabel = document.getElementById("playButtonLabel");
  const playBtnIcon = document.getElementById("playButtonIcon");
  const customizeBtn = document.getElementById("customizeButton");
  const heroStage = document.getElementById("heroStage");
  const soundBtn = document.getElementById("soundToggle");
  const soundIcon = document.getElementById("soundIcon");
  const soundLabel = document.getElementById("soundLabel");
  const toastEl = document.getElementById("playToast");

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("visible");
    }, 2300);
  }

  function isMasterSoundOn() {
    return Boolean(settings.sfx || settings.voice || settings.music);
  }

  function renderSoundButton() {
    const on = isMasterSoundOn();
    soundBtn.classList.toggle("is-muted", !on);
    soundBtn.setAttribute("aria-pressed", String(on));
    soundIcon.src = on ? "assets/img/ui/icon-sound-on.svg" : "assets/img/ui/icon-sound-off.svg";
    soundLabel.textContent = on ? "Sound On" : "Sound Off";
  }

  function renderAgeState(ageKey) {
    currentAge = ageKey;
    const cfg = AGE_CONFIG[ageKey] || AGE_CONFIG["5-6"];
    badgeTextEl.textContent = cfg.badge;
    subtitleEl.textContent = cfg.subtitle;

    document.querySelectorAll(".age-btn").forEach((b) => {
      const active = b.getAttribute("data-age") === ageKey;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });

    cfg.bubbles.forEach((item, idx) => {
      const slot = document.getElementById("bubble-content-" + idx);
      if (!slot) return;
      clear(slot);
      if (item.type === "text") {
        slot.appendChild(
          svgEl("text", {
            x: String(item.cx),
            y: String(item.cy + item.size * 0.34),
            "text-anchor": "middle",
            "font-family": "'Fredoka', 'Baloo 2', sans-serif",
            "font-size": String(item.size),
            "font-weight": "700",
            fill: item.fill,
            stroke: "#FFFFFF",
            "stroke-width": "8",
            "paint-order": "stroke",
            "stroke-linejoin": "round",
            text: item.label
          })
        );
      } else {
        slot.appendChild(buildShapeNode(item));
      }
    });

    if (cfg.playable) {
      playBtn.classList.remove("is-coming-soon");
      playBtn.setAttribute("href", "game.html");
      playBtn.setAttribute("aria-disabled", "false");
      playBtnLabel.textContent = "PLAY";
      if (playBtnIcon) playBtnIcon.style.display = "block";
    } else {
      playBtn.classList.add("is-coming-soon");
      playBtn.removeAttribute("href");
      playBtn.setAttribute("aria-disabled", "true");
      playBtnLabel.textContent = "Coming soon";
      if (playBtnIcon) playBtnIcon.style.display = "none";
    }
  }

  function popHeroBubble(bubbleEl) {
    if (bubbleEl.classList.contains("is-popped")) return;
    const idx = bubbleEl.getAttribute("data-bubble");
    const burst = document.getElementById("burst-" + idx);
    bubbleEl.classList.add("is-popped");
    if (burst) burst.classList.add("show");
    audio.unlock();
    audio.playSfx("hit-bubble");
    setTimeout(() => {
      if (burst) burst.classList.remove("show");
    }, 320);
    setTimeout(() => {
      bubbleEl.classList.remove("is-popped");
    }, 1450);
  }

  const configPanel = createConfigPanel(registries, {
    getSettings: () => settings,
    onUiTap: () => {
      audio.unlock();
      audio.playSfx("ui-tap");
    },
    onChange: (next) => {
      settings = { ...next };
      audio.updateChannels(settings);
      renderSoundButton();
    }
  });
  document.body.appendChild(configPanel.node);

  // Age picker
  document.querySelectorAll(".age-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.unlock();
      audio.playSfx("ui-tap");
      renderAgeState(btn.getAttribute("data-age"));
    });
  });

  // Master sound toggle
  soundBtn.addEventListener("click", () => {
    const nextOn = !isMasterSoundOn();
    settings = saveStoredSettings(
      { ...settings, sfx: nextOn, voice: nextOn, music: nextOn },
      registries
    );
    audio.updateChannels(settings);
    renderSoundButton();
    if (nextOn) {
      audio.unlock();
      audio.playSfx("ui-tap");
    }
  });

  // Interactive decorative hero bubbles
  document.querySelectorAll(".interactive-bubble").forEach((elNode) => {
    elNode.addEventListener("click", (e) => {
      e.stopPropagation();
      popHeroBubble(elNode);
    });
    elNode.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        popHeroBubble(elNode);
      }
    });
  });

  // Tapping hero stage navigates to game when on playable band
  heroStage.addEventListener("click", () => {
    const cfg = AGE_CONFIG[currentAge];
    if (cfg && cfg.playable) {
      window.location.href = "game.html";
    } else {
      showToast(`Ages ${currentAge} — coming soon!`);
    }
  });

  // PLAY button
  playBtn.addEventListener("click", (e) => {
    const cfg = AGE_CONFIG[currentAge];
    if (!cfg || !cfg.playable) {
      e.preventDefault();
      audio.unlock();
      audio.playSfx("ui-tap");
      showToast(`Ages ${currentAge} — coming soon!`);
    }
  });

  // Customize button
  customizeBtn.addEventListener("click", () => {
    audio.unlock();
    audio.playSfx("ui-tap");
    configPanel.open();
  });

  // Upcoming "Soon" cards
  document.querySelectorAll(".soon-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.remove("wiggle");
      void card.offsetWidth;
      card.classList.add("wiggle");
      audio.unlock();
      audio.playSfx("ui-tap");
      showToast(card.getAttribute("data-game") + " — Coming soon!");
    });
  });

  renderSoundButton();
  renderAgeState("5-6");
}

function initHubCharacter() {
  const mascot = document.getElementById("hubMascot");
  const img = mascot ? mascot.querySelector(".hub-mascot-img") : null;
  if (!mascot || !img) return;

  let state = createHubCharacterState();
  let timer = null;

  // Warm the reaction sprite so swapping does not flash an empty image.
  const preload = new Image();
  preload.src = REACT_SPRITE;

  function render() {
    mascot.setAttribute("data-mood", state.mood);
    if (img.getAttribute("src") !== state.sprite) {
      img.setAttribute("src", state.sprite);
    }
  }

  // Native buttons generate a click for pointer, touch, Enter and Space.
  mascot.addEventListener("click", (event) => {
    // Keep the hero stage from navigating to the game.
    event.stopPropagation();
    state = triggerReaction(state);
    if (timer !== null) clearTimeout(timer);
    render();
    mascot.classList.remove("is-reacting");
    void mascot.offsetWidth;
    mascot.classList.add("is-reacting");
    timer = setTimeout(() => {
      timer = null;
      state = resetReaction(state);
      mascot.classList.remove("is-reacting");
      render();
    }, REACT_DURATION_MS);
  });
}

initHubCharacter();
initHub();
