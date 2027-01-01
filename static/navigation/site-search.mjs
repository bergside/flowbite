const shortcuts = [
  '/docs/getting-started/quickstart/', '/blocks/', '/icons/', '/illustrations/',
  '/figma/', '/tools/tailwind-cheat-sheet/', '/tools/tailwind-color-generator/', '/pro/#pricing',
];

function normalized(value) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\d]+/gu, ' ').trim();
}

export function prepareSearch(items) {
  return items.map(item => ({
    ...item,
    name: normalized(item.title),
    context: normalized([item.category, item.section, item.keywords].join(' ')),
    detail: item.href.includes('#') || item.href.includes('?') || /^\/(?:icons|illustrations)\/[^/]+\/$/.test(item.href),
  }));
}

export function searchSite(index, query, category = 'All') {
  const phrase = normalized(query).replace(/^(?:tailwind css|flowbite) (?=\w)/, '').replace(/^docs$/, 'documentation');
  if (!phrase && category === 'All') {
    return shortcuts.map(href => index.find(item => item.href === href)).filter(Boolean);
  }
  const matches = [];
  const words = phrase.split(' ');
  for (const item of index) {
    if (category !== 'All' && category !== item.category) continue;
    if (!phrase) {
      // Browse top-level pages first, without a long list of individual headings.
      if (!item.detail || item.category === 'Icons' || item.category === 'Illustrations') matches.push(item);
      continue;
    }
    const { name, context } = item;
    let score = item.detail ? 0 : 12;
    if (item.href === '/' + phrase + '/') score += 145;
    else if (!item.detail && item.keywords === phrase) score += 120;
    else if (name === phrase || name === phrase + 's') score += 100;
    else if (name === 'flowbite ' + phrase) score += 110;
    else if (name.startsWith(phrase)) score += 45;
    else if (name.includes(phrase)) score += 25;

    // Every term must match. A title match outweighs its parent section,
    // so "hero" surfaces Hero Sections before the individual examples.
    for (const word of words) {
      const term = word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word;
      if (name.startsWith(term)) score += 18;
      else if (name.includes(' ' + term)) score += 12;
      else if (name.includes(term)) score += 6;
      else if (!context.includes(term)) {
        score = -1;
        break;
      }
    }
    if (score >= 0) matches.push({ ...item, score });
  }
  if (!phrase) return matches.sort((a, b) => a.name.localeCompare(b.name));
  return matches.sort((a, b) => b.score - a.score || a.name.length - b.name.length);
}
