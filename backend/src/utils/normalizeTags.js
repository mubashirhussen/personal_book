export function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];

  const seen = new Set();
  const normalized = [];

  for (const rawTag of tags) {
    if (typeof rawTag !== 'string') continue;
    const tag = rawTag.trim().toLowerCase();
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    normalized.push(tag);
  }

  return normalized;
}
