// Audio manager: SFX from files with Web Audio synth fallback, looping BGM with speech ducking, independent channels.

export function createAudioManager(audioRegistry, initialSettings) {
  let ctx = null;
  const bufferCache = new Map();
  let bgmSource = null;
  let bgmGain = null;
  let bgmStarted = false;
  let bgmPlaying = false;
  let isDucking = false;
  let unlocked = false;

  const state = {
    sfx: Boolean(initialSettings.sfx),
    voice: Boolean(initialSettings.voice),
    music: Boolean(initialSettings.music)
  };

  function getContext() {
    if (!ctx) {
      const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  async function loadBuffer(src) {
    if (!src) return null;
    if (bufferCache.has(src)) return bufferCache.get(src);
    const ac = getContext();
    if (!ac) return null;
    try {
      const res = await fetch(src);
      if (!res.ok) {
        bufferCache.set(src, null);
        return null;
      }
      const arr = await res.arrayBuffer();
      const decoded = await ac.decodeAudioData(arr);
      bufferCache.set(src, decoded);
      return decoded;
    } catch {
      bufferCache.set(src, null);
      return null;
    }
  }

  async function loadEntry(entry) {
    if (!entry) return null;
    const primary = await loadBuffer(entry.src);
    if (primary) return { buffer: primary, src: entry.src };
    if (entry.srcAlt && entry.srcAlt !== entry.src) {
      const alt = await loadBuffer(entry.srcAlt);
      if (alt) return { buffer: alt, src: entry.srcAlt };
    }
    return null;
  }

  function playSynth(preset, volume = 0.7) {
    const ac = getContext();
    if (!ac || !preset || preset === "none") return;
    const now = ac.currentTime;
    const master = ac.createGain();
    master.gain.setValueAtTime(Math.max(0.01, Math.min(1, volume)) * 0.25, now);
    master.connect(ac.destination);

    if (preset === "pop") {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.09);
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(1, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (preset === "splat") {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.16);
      g.gain.setValueAtTime(0.9, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (preset === "boing-giggle") {
      [340, 480, 640].forEach((freq, i) => {
        const t = now + i * 0.06;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.25, t + 0.08);
        g.gain.setValueAtTime(0.7, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    } else if (preset === "soft-boop") {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.16);
      g.gain.setValueAtTime(0.6, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (preset === "fanfare") {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const t = now + i * 0.09;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.01, t);
        g.gain.linearRampToValueAtTime(0.8, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    } else {
      // click
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(640, now);
      g.gain.setValueAtTime(0.5, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  }

  async function playSfx(key) {
    if (!state.sfx || !key) return { played: false, fallback: false };
    const entry = audioRegistry.sfx && audioRegistry.sfx[key];
    if (!entry) return { played: false, fallback: false };
    const ac = getContext();
    const vol = entry.volume ?? 0.8;

    const loaded = await loadEntry(entry);
    const buf = loaded && loaded.buffer;
    if (buf && ac) {
      try {
        const srcNode = ac.createBufferSource();
        const g = ac.createGain();
        srcNode.buffer = buf;
        g.gain.setValueAtTime(vol, ac.currentTime);
        srcNode.connect(g);
        g.connect(ac.destination);
        srcNode.start(0);
        return { played: true, fallback: false, key, src: loaded.src };
      } catch {
        // Fall through to synth
      }
    }
    playSynth(entry.synth, vol);
    return { played: true, fallback: true, key, synth: entry.synth };
  }

  function currentBgmVolume() {
    const defId = audioRegistry.music && audioRegistry.music.default;
    const track = defId && audioRegistry.music.tracks ? audioRegistry.music.tracks[defId] : null;
    const base = track ? (track.volume ?? 0.25) : 0.25;
    return isDucking ? base * 0.4 : base;
  }

  function stopMusic() {
    if (bgmSource) {
      try {
        bgmSource.stop();
      } catch {
        // ignore
      }
      bgmSource.disconnect();
      bgmSource = null;
    }
    bgmPlaying = false;
  }

  async function startMusic() {
    if (!state.music || !unlocked || bgmPlaying) return;
    const defId = audioRegistry.music && audioRegistry.music.default;
    const track = defId && audioRegistry.music.tracks ? audioRegistry.music.tracks[defId] : null;
    if (!track) return;
    const ac = getContext();
    if (!ac) return;

    bgmStarted = true;
    const loaded = await loadEntry(track);
    const buf = loaded && loaded.buffer;
    if (!buf || !state.music) return;

    stopMusic();
    try {
      const srcNode = ac.createBufferSource();
      const g = ac.createGain();
      srcNode.buffer = buf;
      srcNode.loop = track.loop !== false;
      g.gain.setValueAtTime(currentBgmVolume(), ac.currentTime);
      srcNode.connect(g);
      g.connect(ac.destination);
      srcNode.start(0);
      bgmSource = srcNode;
      bgmGain = g;
      bgmPlaying = true;
    } catch {
      bgmPlaying = false;
    }
  }

  function setDucking(active) {
    isDucking = Boolean(active);
    if (bgmGain && ctx) {
      bgmGain.gain.setTargetAtTime(currentBgmVolume(), ctx.currentTime, 0.05);
    }
  }

  function unlock() {
    unlocked = true;
    getContext();
    if (state.music && !bgmPlaying) {
      startMusic();
    }
  }

  function updateChannels(next) {
    state.sfx = Boolean(next.sfx);
    state.voice = Boolean(next.voice);
    const nextMusic = Boolean(next.music);
    if (nextMusic !== state.music) {
      state.music = nextMusic;
      if (state.music) {
        if (unlocked || bgmStarted) startMusic();
      } else {
        stopMusic();
      }
    }
  }

  return {
    unlock,
    playSfx,
    startMusic,
    stopMusic,
    setDucking,
    updateChannels,
    isMusicPlaying: () => bgmPlaying,
    getState: () => ({ ...state })
  };
}
