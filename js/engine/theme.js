// Resolves and applies active theme & background from registries.

import { pickRandom } from "./settings.js";

export function resolveThemeAndBackground(settings, registries, rng, excludeThemeId = null) {
  let theme;
  if (settings.theme === "random") {
    const pool = excludeThemeId && registries.themes.length > 1
      ? registries.themes.filter((t) => t.id !== excludeThemeId)
      : registries.themes;
    theme = pickRandom(pool, rng);
  } else {
    theme = registries.getTheme(settings.theme);
  }

  let background;
  if (settings.background === "theme") {
    background = registries.getBackground(theme.defaultBackgroundId);
  } else if (settings.background === "random") {
    background = pickRandom(registries.backgrounds, rng);
  } else {
    background = registries.getBackground(settings.background);
  }

  return { theme, background };
}

export function applyThemeAndBackground(theme, background, rootNode, bgImgNode, playfieldNode) {
  if (rootNode) {
    rootNode.dataset.themeId = theme.id;
    rootNode.dataset.bgId = background.id;
    rootNode.dataset.bgTone = background.tone || "light";
    rootNode.style.backgroundColor = background.fallbackColor || "#DFF4FF";
  }
  if (bgImgNode) {
    bgImgNode.src = background.src;
    bgImgNode.alt = background.label;
  }
  if (playfieldNode && theme.cssVars) {
    for (const [k, v] of Object.entries(theme.cssVars)) {
      playfieldNode.style.setProperty(k, v);
    }
  }
}
