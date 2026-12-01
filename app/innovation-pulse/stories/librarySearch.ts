function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function librarySearchTerms(query: string) {
  return normalize(query).trim().split(/\s+/).filter(Boolean);
}

export function matchesLibrarySearch(terms: string[], ...fields: (string | undefined)[]) {
  if (!terms.length) return true;
  const searchable = normalize(fields.join(' '));
  return terms.every(term => searchable.includes(term));
}
