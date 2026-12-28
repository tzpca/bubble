// Prompt banner rendering & Web Speech API wrapper with graceful no-voice fallback.

import { el, clear, iconImg } from "./dom.js";

export function createPromptController(bannerNode, liveRegionNode, audioManager) {
  let voiceEnabled = true;
  let promptMode = "show-speak";
  let currentTarget = null;
  let repeatTimer = null;

  function pickEnglishVoice() {
    const synth = globalThis.speechSynthesis;
    if (!synth || typeof synth.getVoices !== "function") return null;
    const voices = synth.getVoices() || [];
    const preferred = ["en-US", "en-CA", "en-GB"];
    for (const lang of preferred) {
      const found = voices.find((v) => v.lang && v.lang.toLowerCase() === lang.toLowerCase());
      if (found) return found;
    }
    return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en")) || null;
  }

  function hasSpeechSupport() {
    return Boolean(globalThis.speechSynthesis && typeof globalThis.speechSynthesis.speak === "function" && typeof globalThis.SpeechSynthesisUtterance === "function");
  }

  function cancelSpeech() {
    if (repeatTimer) {
      clearTimeout(repeatTimer);
      repeatTimer = null;
    }
    if (globalThis.speechSynthesis && typeof globalThis.speechSynthesis.cancel === "function") {
      try {
        globalThis.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (audioManager) audioManager.setDucking(false);
  }

  function speakText(text, onEnd) {
    if (!voiceEnabled || !text || !hasSpeechSupport()) {
      if (onEnd) onEnd();
      return false;
    }
    try {
      const synth = globalThis.speechSynthesis;
      synth.cancel();
      const utt = new globalThis.SpeechSynthesisUtterance(text);
      const voice = pickEnglishVoice();
      if (voice) utt.voice = voice;
      utt.lang = voice ? voice.lang : "en-US";
      utt.rate = 0.85;
      utt.pitch = 1.05;
      if (audioManager) audioManager.setDucking(true);
      utt.onend = () => {
        if (audioManager) audioManager.setDucking(false);
        if (onEnd) onEnd();
      };
      utt.onerror = () => {
        if (audioManager) audioManager.setDucking(false);
        if (onEnd) onEnd();
      };
      synth.speak(utt);
      return true;
    } catch {
      if (audioManager) audioManager.setDucking(false);
      if (onEnd) onEnd();
      return false;
    }
  }

  function renderBanner(wordItem) {
    clear(bannerNode);
    if (!wordItem) return;

    const showWord =
      promptMode === "show-speak" ||
      promptMode === "show-only" ||
      (promptMode === "speak-only" && !hasSpeechSupport());

    bannerNode.dataset.promptMode = promptMode;
    bannerNode.dataset.targetWord = wordItem.text;

    if (showWord) {
      bannerNode.appendChild(el("span", { class: "prompt-prefix", text: "Find" }));
      bannerNode.appendChild(el("span", { class: "prompt-word", text: wordItem.text }));
    } else {
      const icon = iconImg("icon-speaker");
      icon.className = "prompt-listen-icon";
      bannerNode.appendChild(icon);
      bannerNode.appendChild(el("span", { class: "prompt-word", text: "Listen!" }));
    }
  }

  function announce(msg) {
    if (liveRegionNode) {
      liveRegionNode.textContent = msg;
    }
  }

  function setConfig(nextMode, nextVoice) {
    promptMode = nextMode;
    const prevVoice = voiceEnabled;
    voiceEnabled = Boolean(nextVoice);
    if (prevVoice && !voiceEnabled) {
      cancelSpeech();
    }
    if (currentTarget) {
      renderBanner(currentTarget);
    }
  }

  function setTarget(wordItem, autoSpeak = true) {
    currentTarget = wordItem;
    cancelSpeech();
    renderBanner(wordItem);
    if (!wordItem) return;
    announce(`Find ${wordItem.text}`);
    if (autoSpeak && (promptMode === "show-speak" || promptMode === "speak-only")) {
      speakText(wordItem.speak || wordItem.text.toLowerCase());
    }
  }

  function replayTarget() {
    if (!currentTarget) return;
    speakText(currentTarget.speak || currentTarget.text.toLowerCase());
  }

  function speakWrongHint(tappedItem) {
    if (!currentTarget || !tappedItem) return;
    const tappedWord = tappedItem.speak || tappedItem.text.toLowerCase();
    const targetWord = currentTarget.speak || currentTarget.text.toLowerCase();
    announce(`That's ${tappedItem.text}. Find ${currentTarget.text}!`);
    if (!voiceEnabled) return;
    const hint = `That's ${tappedWord}. Find ${targetWord}!`;
    speakText(hint, () => {
      repeatTimer = setTimeout(() => {
        if (currentTarget && voiceEnabled) {
          speakText(targetWord);
        }
      }, 320);
    });
  }

  return {
    setConfig,
    setTarget,
    replayTarget,
    speakWrongHint,
    cancelSpeech,
    getCurrentTarget: () => currentTarget
  };
}
