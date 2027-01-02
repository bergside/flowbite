import { catalogTechnology } from './catalog.js';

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

// Only filter pages with parallel implementations. Shared docs, articles,
// icons and setup guides are available in every edition.
export function searchForTechnology(index, technology, templateTechnology = technology) {
  if (!technology && !templateTechnology) return index;
  const pages = new Map(index.filter(item => !item.detail).map(item => [item.href, item]));
  const results = [];
  for (const item of index) {
    const [path, anchor] = item.href.split('#');
    const library = /^\/(templates|preview)\//.test(path) ? templateTechnology : technology;
    if (!library) {
      results.push(item);
      continue;
    }
    // Individual block names are indexed once. Keep their exact anchor and
    // use the corresponding section's destination and technology logo.
    if (anchor && path.startsWith('/blocks/') && technology !== 'tailwind') {
      const section = pages.get(path.replace('/blocks/', '/blocks/' + technology + '/'));
      if (section) results.push({ ...item, href: section.href + '#' + anchor, logo: section.logo });
      continue;
    }
    let edition = catalogTechnology(path, true);
    if (path.startsWith('/docs/')) {
      edition = path.match(/^\/docs\/(react|vue|svelte|angular|laravel)\//)?.[1];
      if (!edition && pages.has(path.replace('/docs/', '/docs/' + technology + '/'))) edition = 'tailwind';
    }
    if (edition && edition !== library) continue;
    // "buttons" should put the Vue Buttons guide ahead of a subsection
    // called Buttons. Keep the framework in the displayed title and search terms.
    const prefix = library === 'nextjs' ? 'next js ' :
      library === 'laravel' && item.name.startsWith('laravel blade ') ? 'laravel blade ' : library + ' ';
    if (edition && !item.detail && item.name.startsWith(prefix)) {
      results.push({ ...item, name: item.name.slice(prefix.length), context: item.name + ' ' + item.context });
    } else results.push(item);
  }
  return results;
}

export function searchSite(index, query, category = 'All') {
  const phrase = normalized(query).replace(/^(?:tailwind css|flowbite) (?=\w)/, '').replace(/^docs$/, 'documentation');
  if (!phrase && category === 'All') {
    return shortcuts.map(href => index.find(item => href === '/blocks/'
      ? /^\/blocks\/(?:(?:react|vue|svelte|angular|laravel)\/)?$/.test(item.href) : item.href === href)).filter(Boolean);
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
