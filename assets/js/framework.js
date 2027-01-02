(function (win) {
function catalogTechnology(path) {
  const component = path.match(/^\/docs\/(?:(react|vue|svelte|angular|laravel)\/)?(?:components|forms|typography|plugins)\//)
  if (component && path !== '/docs/typography/text-decoration/') return component[1] || 'tailwind'
  const introduction = path.match(/^\/docs\/(?:(react|vue|svelte|angular|laravel)\/)?getting-started\/introduction\/$/)
  if (introduction) return introduction[1] || 'tailwind'
  const match = path.match(/^\/(?:templates\/(tailwind-css|react|vue|svelte|angular|laravel)\/|preview\/(tailwind|react|vue|svelte|angular|laravel)-)/)
  if (match) return match[1] === 'tailwind-css' ? 'tailwind' : match[1] || match[2]
  if (path.startsWith('/blocks/')) return path.match(/^\/blocks\/(react|vue|svelte|angular|laravel)\//)?.[1] || 'tailwind'
}

function initialFramework(win) {
  const path = win.location?.pathname || ''
  const active = catalogTechnology(path)
  if (active) return active
  try {
    const saved = win.sessionStorage?.getItem('flowbite-docs-technology')
    if (['react', 'vue', 'svelte', 'angular', 'laravel'].includes(saved)) return saved
  } catch { /* Storage is optional. */ }
  return 'tailwind'
}

  win.document.documentElement.setAttribute('data-framework', initialFramework(win))
})(window);
