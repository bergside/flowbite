// Only replace the illustration palette. Status marks and partner logos keep their colors.
const neutral = { modern: 'gray', minimal: 'stone', enterprise: 'zinc', playful: 'slate', mono: 'neutral' }
const graySteps = {
  '111928': 900, '1F2A37': 800, '374151': 700, '4B5563': 600, '6B7280': 500,
  '9CA3AF': 400, D1D5DB: 300, E5E7EB: 200, F3F4F6: 100, F9FAFB: 50,
  C2C4C7: 300, D4D4D8: 300, D8D8D8: 300, E4E4E7: 200, FAFAFA: 50
}
const palette = {
  '76A9FA': 'fg-brand-subtle', '2563EB': 'brand', '233876': 'brand-strong',
  '1A56DB': 'brand', '1C64F2': 'brand', '1724C9': 'brand-strong', '1E429F': 'brand-strong',
  '0092FF': 'brand-light', '45B2FF': 'fg-brand-subtle', '3F83F8': 'fg-brand',
  A4CAFE: 'brand-medium', C3DDFD: 'brand-medium', E1EFFE: 'brand-soft', EBF5FF: 'brand-softer'
}

// Keep the small icon tiles in the block gallery neutral in both modes.
const tileColors = { '233876': 'neutral-tertiary-medium', E1EFFE: 'neutral-tertiary', A4CAFE: 'fg-brand-strong' }

export function themedIllustration(svg, design, styles, blockCard = false) {
  const colored = svg.replace(/#[a-f0-9]{6}\b/gi, color => {
    const key = color.slice(1).toUpperCase()
    const token = graySteps[key] ? `${neutral[design]}-${graySteps[key]}` : (blockCard && tileColors[key]) || palette[key]
    return (token && styles.getPropertyValue('--color-' + token).trim()) || color
  })
  // Keep the original SVG isolated as an image.
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(colored)
}

export function bindGuideIllustrations() {
  const root = document.documentElement
  const loaded = new Map()
  const paint = (svg, image) => {
    image.srcset = themedIllustration(svg, root.dataset.theme || 'modern', getComputedStyle(root))
  }

  // Let native lazy loading pick the visible light or dark SVG before tinting it.
  for (const image of document.querySelectorAll('.component-art img')) {
    if (!/^\/images\/components\/[\w-]+\.svg$/.test(image.getAttribute('src'))) continue
    const load = async () => {
      try {
        const response = await fetch(image.src)
        if (!response.ok) return
        const svg = await response.text()
        loaded.set(image, svg)
        paint(svg, image)
      } catch { /* The original src remains usable offline. */ }
    }
    if (image.complete && image.naturalWidth) load()
    else image.addEventListener('load', load, { once: true })
  }
  new MutationObserver(() => loaded.forEach(paint)).observe(root, {
    attributes: true, attributeFilter: ['data-theme', 'data-framework', 'class']
  })
}
