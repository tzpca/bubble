// Fetches and validates JSON registries from data/.

async function fetchJson(path) {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`Failed to load ${path} (HTTP ${res.status})`);
  }
  return res.json();
}

export async function loadRegistries() {
  const [defaults, themesData, backgroundsData, audio, decksIndex] = await Promise.all([
    fetchJson("data/defaults.json"),
    fetchJson("data/themes.json"),
    fetchJson("data/backgrounds.json"),
    fetchJson("data/audio.json"),
    fetchJson("data/decks/index.json")
  ]);

  const themes = themesData.themes || [];
  const backgrounds = backgroundsData.backgrounds || [];
  const decks = decksIndex.decks || [];

  const themeMap = new Map(themes.map((t) => [t.id, t]));
  const bgMap = new Map(backgrounds.map((b) => [b.id, b]));
  const deckMap = new Map(decks.map((d) => [d.id, d]));

  return {
    defaults,
    themes,
    backgrounds,
    audio,
    decksIndex,
    decks,
    getTheme: (id) => themeMap.get(id) || themes[0],
    getBackground: (id) => bgMap.get(id) || backgrounds[0],
    getDeckMeta: (id) => deckMap.get(id) || null,
    fetchJson
  };
}
