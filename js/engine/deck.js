// Loads word decks (including Mixed / Random union) and selects targets without immediate repeats.

export async function loadDeckItems(deckId, registries) {
  const mixed = registries.decksIndex.mixed;
  if (deckId === mixed.id) {
    const sources = mixed.from
      .map((id) => registries.getDeckMeta(id))
      .filter(Boolean);
    const loaded = await Promise.all(sources.map((m) => registries.fetchJson(m.src)));
    const seen = new Set();
    const items = [];
    for (const d of loaded) {
      for (const item of d.items || []) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          items.push({ ...item, deckId: d.id });
        }
      }
    }
    return { id: mixed.id, label: mixed.label, items };
  }

  const meta = registries.getDeckMeta(deckId) || registries.decks[0];
  const data = await registries.fetchJson(meta.src);
  return {
    id: data.id,
    label: data.label,
    items: (data.items || []).map((item) => ({ ...item, deckId: data.id }))
  };
}

export function buildMixedItems(deckObjects) {
  const seen = new Set();
  const items = [];
  for (const d of deckObjects) {
    for (const item of d.items || []) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        items.push({ ...item, deckId: d.id });
      }
    }
  }
  return items;
}

export function pickNextTarget(items, previousId, rng) {
  if (!items.length) return null;
  if (items.length === 1) return items[0];
  const candidates = items.filter((it) => it.id !== previousId);
  const idx = Math.floor(rng() * candidates.length);
  return candidates[Math.min(idx, candidates.length - 1)];
}
