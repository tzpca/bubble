// Shared Customize / Settings <dialog> used by both index.html (hub) and game.html.

import { el, clear, iconImg } from "../dom.js";
import { randomizeSettings, resetStoredSettings, saveStoredSettings } from "../settings.js";

export function createConfigPanel(registries, { getSettings, onChange, onClose, onUiTap }) {
  const dialog = el("dialog", {
    class: "config-dialog",
    id: "configDialog",
    "aria-labelledby": "configDialogTitle"
  });

  const body = el("div", { class: "config-body" });
  let draft = { ...getSettings() };

  function commit(next, restartHint = true) {
    draft = saveStoredSettings(next, registries);
    renderBody();
    if (onChange) onChange(draft, restartHint);
  }

  function makePillGroup(label, options, currentVal, onSelect, groupId) {
    const pills = options.map((opt) =>
      el("button", {
        type: "button",
        class: "option-pill",
        "aria-pressed": String(String(currentVal) === String(opt.value)),
        dataset: { group: groupId, value: String(opt.value) },
        text: opt.label,
        onClick: () => {
          if (onUiTap) onUiTap();
          onSelect(opt.value);
        }
      })
    );
    return el("div", { class: "config-section" }, [
      el("div", { class: "config-label", text: label }),
      el("div", { class: "option-group", role: "group", "aria-label": label }, pills)
    ]);
  }

  function renderBody() {
    clear(body);

    const themeOpts = [
      ...registries.themes.map((t) => ({ value: t.id, label: t.label })),
      { value: "random", label: "Random" }
    ];
    body.appendChild(
      makePillGroup("Theme", themeOpts, draft.theme, (v) => commit({ ...draft, theme: v }, true), "theme")
    );

    const bgOpts = [
      { value: "theme", label: "Theme Default" },
      ...registries.backgrounds.map((b) => ({ value: b.id, label: b.label })),
      { value: "random", label: "Random" }
    ];
    body.appendChild(
      makePillGroup("Background", bgOpts, draft.background, (v) => commit({ ...draft, background: v }, true), "background")
    );

    const speedOpts = Object.entries(registries.defaults.speed).map(([k, v]) => ({
      value: k,
      label: v.label
    }));
    body.appendChild(
      makePillGroup("Speed", speedOpts, draft.speed, (v) => commit({ ...draft, speed: v }, false), "speed")
    );

    // Count stepper 3..10
    const minC = registries.defaults.count.min;
    const maxC = registries.defaults.count.max;
    const minusBtn = el("button", {
      type: "button",
      class: "stepper-btn",
      id: "countMinusBtn",
      "aria-label": "Fewer elements",
      disabled: draft.count <= minC,
      text: "−",
      onClick: () => {
        if (onUiTap) onUiTap();
        if (draft.count > minC) commit({ ...draft, count: draft.count - 1 }, true);
      }
    });
    const plusBtn = el("button", {
      type: "button",
      class: "stepper-btn",
      id: "countPlusBtn",
      "aria-label": "More elements",
      disabled: draft.count >= maxC,
      text: "+",
      onClick: () => {
        if (onUiTap) onUiTap();
        if (draft.count < maxC) commit({ ...draft, count: draft.count + 1 }, true);
      }
    });
    body.appendChild(
      el("div", { class: "config-section" }, [
        el("div", { class: "config-label", text: "How many?" }),
        el("div", { class: "stepper-row" }, [
          minusBtn,
          el("span", { class: "stepper-value", id: "countValue", text: String(draft.count) }),
          plusBtn
        ])
      ])
    );

    const deckOpts = [
      ...registries.decks.map((d) => ({ value: d.id, label: d.label })),
      { value: registries.decksIndex.mixed.id, label: registries.decksIndex.mixed.label }
    ];
    body.appendChild(
      makePillGroup("Words", deckOpts, draft.deck, (v) => commit({ ...draft, deck: v }, true), "deck")
    );

    const promptOpts = [
      { value: "show-speak", label: "Show + Speak" },
      { value: "speak-only", label: "Speak Only" },
      { value: "show-only", label: "Show Only" }
    ];
    body.appendChild(
      makePillGroup("Prompt", promptOpts, draft.promptMode, (v) => commit({ ...draft, promptMode: v }, false), "promptMode")
    );

    const roundOpts = registries.defaults.roundLengths.map((r) => ({
      value: r,
      label: r === "endless" ? "Endless" : String(r)
    }));
    body.appendChild(
      makePillGroup("Round length", roundOpts, draft.roundLength, (v) => commit({ ...draft, roundLength: v }, true), "roundLength")
    );

    // Independent audio toggles
    const sfxBtn = el("button", {
      type: "button",
      class: "audio-toggle-pill",
      id: "toggleSfxBtn",
      "aria-pressed": String(Boolean(draft.sfx)),
      onClick: () => {
        if (onUiTap) onUiTap();
        commit({ ...draft, sfx: !draft.sfx }, false);
      }
    }, [iconImg(draft.sfx ? "icon-sound-on" : "icon-sound-off"), el("span", { text: "Sound Effects" })]);

    const voiceBtn = el("button", {
      type: "button",
      class: "audio-toggle-pill",
      id: "toggleVoiceBtn",
      "aria-pressed": String(Boolean(draft.voice)),
      onClick: () => {
        if (onUiTap) onUiTap();
        commit({ ...draft, voice: !draft.voice }, false);
      }
    }, [iconImg(draft.voice ? "icon-voice-on" : "icon-voice-off"), el("span", { text: "Voice Prompts" })]);

    const musicBtn = el("button", {
      type: "button",
      class: "audio-toggle-pill",
      id: "toggleMusicBtn",
      "aria-pressed": String(Boolean(draft.music)),
      onClick: () => {
        if (onUiTap) onUiTap();
        commit({ ...draft, music: !draft.music }, false);
      }
    }, [iconImg(draft.music ? "icon-music-on" : "icon-music-off"), el("span", { text: "Music" })]);

    body.appendChild(
      el("div", { class: "config-section" }, [
        el("div", { class: "config-label", text: "Audio" }),
        el("div", { class: "audio-toggles" }, [sfxBtn, voiceBtn, musicBtn])
      ])
    );
  }

  const header = el("div", { class: "config-header" }, [
    el("h2", { class: "config-title", id: "configDialogTitle", text: "Customize Game" }),
    el("button", {
      type: "button",
      class: "config-close-btn",
      "aria-label": "Close",
      text: "✕",
      onClick: () => close()
    })
  ]);

  const footer = el("div", { class: "config-footer" }, [
    el("div", { class: "config-footer-left" }, [
      el("button", {
        type: "button",
        class: "btn-chunky btn-randomize",
        id: "randomizeBtn",
        onClick: () => {
          if (onUiTap) onUiTap();
          commit(randomizeSettings(draft, registries), true);
        }
      }, [iconImg("icon-shuffle"), el("span", { text: "Randomize" })]),
      el("button", {
        type: "button",
        class: "btn-chunky btn-reset",
        id: "resetDefaultsBtn",
        text: "Reset to defaults",
        onClick: () => {
          if (onUiTap) onUiTap();
          const fresh = resetStoredSettings(registries);
          draft = fresh;
          renderBody();
          if (onChange) onChange(draft, true);
        }
      })
    ]),
    el("button", {
      type: "button",
      class: "btn-chunky btn-done",
      id: "configDoneBtn",
      text: "Done",
      onClick: () => {
        if (onUiTap) onUiTap();
        close();
      }
    })
  ]);

  dialog.appendChild(el("div", { class: "config-shell" }, [header, body, footer]));

  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });

  function open() {
    draft = { ...getSettings() };
    renderBody();
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function close() {
    if (dialog.open) {
      dialog.close();
    }
    if (onClose) onClose();
  }

  return { node: dialog, open, close };
}
