// The docs, catalog tabs and search dialog share a choice within this tab.
const technologyKey = 'flowbite-docs-technology'
let inMemoryChoice
const templateKey = 'flowbite-template-technology'
const templateOnly = ['nextjs', 'nuxt']
let templateChoice

export function catalogTechnology(path, includeTemplateOnly = false) {
  if (includeTemplateOnly) {
    const framework = templateOnly.find(id => path.startsWith('/templates/' + id + '/') || path.startsWith('/preview/' + id + '-'))
    if (framework) return framework
  }
  const component = path.match(/^\/docs\/(?:(react|vue|svelte|angular|laravel)\/)?(?:components|forms|typography|plugins)\//)
  if (component && path !== '/docs/typography/text-decoration/') return component[1] || 'tailwind'
  const introduction = path.match(/^\/docs\/(?:(react|vue|svelte|angular|laravel)\/)?getting-started\/introduction\/$/)
  if (introduction) return introduction[1] || 'tailwind'
  const match = path.match(/^\/(?:templates\/(tailwind-css|react|vue|svelte|angular|laravel)\/|preview\/(tailwind|react|vue|svelte|angular|laravel)-)/)
  if (match) return match[1] === 'tailwind-css' ? 'tailwind' : match[1] || match[2]
  if (path.startsWith('/blocks/')) return path.match(/^\/blocks\/(react|vue|svelte|angular|laravel)\//)?.[1] || 'tailwind'
}

export function rememberTechnology(value) {
  if (!value) return
  // Template-only choices leave the current block and component library intact.
  templateChoice = templateOnly.includes(value) ? value : undefined
  try {
    if (templateChoice) window.sessionStorage.setItem(templateKey, templateChoice)
    else window.sessionStorage.removeItem(templateKey)
  } catch { /* Storage is optional. */ }
  if (templateChoice) {
    window.dispatchEvent(new window.Event('flowbite:technology'))
    return
  }
  const technology = value === 'v5' ? 'tailwind' : value
  try {
    window.sessionStorage.setItem(technologyKey, technology)
  } catch { inMemoryChoice = technology }
  window.document?.documentElement?.setAttribute('data-framework', technology)
  window.dispatchEvent(new window.Event('flowbite:technology'))
}

export function selectedTemplateTechnology() {
  try {
    const value = window.sessionStorage.getItem(templateKey)
    if (templateOnly.includes(value)) return value
  } catch { /* Fall back to the in-memory choice. */ }
  return templateChoice || selectedTechnology()
}

export function selectedTechnology() {
  if (inMemoryChoice) return inMemoryChoice
  try {
    const value = window.sessionStorage.getItem(technologyKey)
    if (value === 'v5') return 'tailwind'
    if (['react', 'vue', 'svelte', 'angular', 'laravel', 'tailwind'].includes(value)) return value
  } catch { /* Storage is optional. */ }
  const current = document.getElementById('example-technology')?.content.querySelector('[aria-current]')?.dataset.tech
  return current === 'v5' ? 'tailwind' : current || catalogTechnology(window.location.pathname)
}

// Keep both groups of links available until the tabs have been initialized.
export function bindCatalogMenu(menu) {
  const trigger = menu.querySelector('summary')
  const desktop = window.matchMedia('(min-width: 64rem)')
  const events = new window.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: events.signal })
  const tablist = menu.querySelector('.catalog-tabs')
  const panel = menu.querySelector('.catalog-panel')
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
  const tabs = [...tablist.querySelectorAll('[role="tab"]')]
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')))
  let timer
  let hovered = false
  let resize

  // Measure before <details name="catalog"> closes its sibling. Resize the
  // incoming surface without stretching its text or moving the hover targets.
  function moveFrom(previous) {
    resize?.cancel()
    if (!previous || !menu.open) return
    const next = panel.getBoundingClientRect()
    if (previous.left === next.left && previous.height === next.height) return
    resize = panel.animate([
      { transform: 'translateX(' + (previous.left - next.left) + 'px)', height: previous.height + 'px', overflow: 'clip' },
      { transform: 'translateX(0)', height: next.height + 'px', overflow: 'clip' }
    ], { duration: 190, easing: 'cubic-bezier(.25,.8,.25,1)' })
  }
  function canMove() {
    return panel?.animate && desktop.matches && motion.matches
  }
  function openMenu() {
    const previous = canMove() && document.querySelector('.catalog-menu[open] .catalog-panel')?.getBoundingClientRect()
    sync()
    menu.open = true
    moveFrom(previous)
  }

  function select(active) {
    tabs.forEach((tab, index) => {
      const selected = tab === active
      tab.tabIndex = selected ? 0 : -1
      tab.setAttribute('aria-selected', String(selected))
      panels[index].hidden = !selected
    })
  }
  function sync() {
    const value = tabs.some(tab => templateOnly.includes(tab.dataset.technology)) ? selectedTemplateTechnology() : selectedTechnology()
    select(tabs.find(tab => tab.dataset.technology === value) || tabs[0])
  }
  function choose(tab) {
    const current = tabs.find(item => item.getAttribute('aria-selected') === 'true')
    rememberTechnology(tab.dataset.technology)
    if (tab === current) return
    const previous = canMove() && panel.getBoundingClientRect()
    select(tab)
    moveFrom(previous)
  }
  tabs.forEach((tab, index) => {
    panels[index].setAttribute('role', 'tabpanel')
    panels[index].setAttribute('aria-labelledby', tab.id)
    listen(tab, 'click', () => choose(tab))
  })
  sync()
  tablist.hidden = false
  listen(menu, 'toggle', () => {
    if (menu.open) sync()
    else resize?.cancel()
  })
  function close() {
    clearTimeout(timer)
    hovered = false
    menu.open = false
  }
  listen(menu, 'pointerenter', event => {
    if (!desktop.matches || event.pointerType !== 'mouse') return
    clearTimeout(timer)
    if (!menu.open) {
      hovered = true
      openMenu()
    }
  })
  listen(menu, 'pointerleave', event => {
    if (hovered && event.pointerType === 'mouse') timer = setTimeout(close, 140)
  })
  listen(trigger, 'click', event => {
    if (hovered && event.detail) {
      event.preventDefault()
      hovered = false
    }
  })
  listen(menu, 'click', event => {
    if (event.target.closest('a')) close()
  })
  listen(menu, 'keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      event.preventDefault()
      event.stopPropagation()
      close()
      trigger.focus()
      return
    }
    const index = tabs.indexOf(event.target)
    if (index >= 0 && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      hovered = false
      const step = (event.key === 'ArrowRight') !== (document.dir === 'rtl') ? 1 : -1
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + step + tabs.length) % tabs.length
      choose(tabs[next])
      tabs[next].focus()
      return
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
    event.preventDefault()
    hovered = false
    if (!menu.open) openMenu()
    const items = [tablist.querySelector('[aria-selected="true"]'), ...menu.querySelectorAll('.catalog-group:not([hidden]) a')]
    const current = items.indexOf(document.activeElement)
    const next = event.key === 'ArrowDown' ? current + 1 : (current < 0 ? -1 : current - 1)
    items[(next + items.length) % items.length].focus()
  })
  listen(document, 'keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      const restore = menu.contains(document.activeElement)
      close()
      if (restore) trigger.focus()
    }
  })
  for (const type of ['pointerdown', 'focusin', 'click']) {
    listen(document, type, event => {
      // Collapsing an inline menu on pointerdown or focus would move the
      // next link or summary away from the pointer before it gets the click.
      if (!desktop.matches && type !== 'click') return
      if (menu.open && !menu.contains(event.target)) close()
    })
  }
  listen(desktop, 'change', close)
  listen(window, 'blur', close)
  return () => {
    clearTimeout(timer)
    resize?.cancel()
    events.abort()
  }
}

function bindDocsPicker(menu) {
  const trigger = menu.querySelector('summary')
  const panel = menu.querySelector('div')
  function position() {
    const anchor = trigger.getBoundingClientRect()
    const below = window.innerHeight - anchor.bottom - 16
    const above = anchor.top - 80
    const flip = below < 200 && above > below
    menu.toggleAttribute('data-above', flip)
    panel.style.translate = ''
    const rect = panel.getBoundingClientRect()
    const offset = Math.max(8 - rect.left, Math.min(0, window.innerWidth - rect.right - 8))
    panel.style.translate = offset + 'px 0'
  }
  menu.addEventListener('toggle', () => {
    if (menu.open) {
      position()
      window.addEventListener('resize', position)
    } else {
      window.removeEventListener('resize', position)
    }
  })
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false
  })
  menu.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      menu.open = true
      const items = [...panel.querySelectorAll('a')]
      const index = items.indexOf(event.target)
      const next = event.key === 'ArrowDown' ? index + 1 : (index < 0 ? -1 : index - 1)
      items[(next + items.length) % items.length].focus()
    }
  })
}

// Shared guides retain the last library, while each introduction and
// component page selects its own edition.
function bindDocsEdition(selector, navbar) {
  const current = selector?.querySelector('[aria-current="page"]')?.dataset.tech || catalogTechnology(window.location.pathname)
  // Only adapt links that originally point to a shared component route.
  // Explicit React links in setup guides must always point to the JSX.
  const guides = current ? [] : [...document.querySelectorAll('a[href^="/docs/"]')].filter(link =>
    !link.closest('#docs-library-menu') && link.pathname !== '/docs/typography/text-decoration/' && /^\/docs\/(?:(?:components|forms|plugins|typography)\/[\w-]+|getting-started\/introduction)\/$/.test(link.pathname))

  function sync() {
    if (current) return rememberTechnology(current)
    const edition = selectedTechnology() || 'tailwind'
    if (navbar) {
      for (const link of navbar.querySelectorAll('[data-docs-library]')) {
        if (link.dataset.docsLibrary === edition) {
          link.setAttribute('aria-current', 'true')
          navbar.querySelector('summary img').src = link.querySelector('img').src
          navbar.querySelector('summary span').textContent = link.textContent.trim()
        } else {
          link.removeAttribute('aria-current')
        }
      }
    }
    const prefix = ['react', 'vue', 'svelte', 'angular', 'laravel'].includes(edition) ? '/docs/' + edition + '/' : '/docs/'
    for (const link of guides) {
      link.setAttribute('href', link.getAttribute('href').replace(/^\/docs\/(?:(?:react|vue|svelte|angular|laravel)\/)?/, prefix))
    }
  }
  sync()
  window.addEventListener('pageshow', event => {
    if (event.persisted) sync()
  })
}

// The navbar links to each introduction. Example pickers keep the current section.
export function bindDocsTechnology() {
  const navbar = document.getElementById('docs-library-menu')
  const selector = document.getElementById('example-technology')?.content.querySelector('.docs-technology')
  if (!selector && !navbar) return
  bindDocsEdition(selector, navbar)
  if (navbar) {
    bindDocsPicker(navbar)
    const drawer = document.getElementById('navWrapper')
    const brand = navbar.parentElement
    if (drawer && brand) {
      const desktop = matchMedia('(min-width: 64rem)')
      function position() {
        navbar.open = false
        if (desktop.matches) brand.append(navbar)
        else drawer.prepend(navbar)
      }
      desktop.addEventListener('change', position)
      position()
    }
  }
  if (selector) document.querySelectorAll('.code-example').forEach((card, index) => {
    const controls = card.querySelector('.docs-preview-toolbar > :last-child')
    if (!controls) return
    const copy = document.importNode(selector, true)
    const trigger = copy.querySelector('summary')
    trigger.setAttribute('aria-label', 'Example technology: ' + trigger.textContent.trim())
    const previous = card.previousElementSibling
    const section = previous?.matches('p') ? previous.previousElementSibling : previous
    const heading = section?.matches('h2,h3,h4,h5,h6') && section.querySelector('span[id]')
    if (!heading && !card.id) card.id = 'example-' + (index + 1)
    const anchor = heading?.id || card.id
    for (const link of copy.querySelectorAll('a')) link.hash = anchor
    bindDocsPicker(copy)
    controls.prepend(copy)
    if (location.hash === '#' + anchor) {
      // Early frames can still grow as fonts, images and plugins settle.
      const target = heading || card
      const events = new AbortController()
      const restore = () => target.scrollIntoView({ block: 'start', behavior: 'instant' })
      const observer = new ResizeObserver(restore)
      const stop = () => { observer.disconnect(); events.abort() }
      observer.observe(document.body)
      for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'pagehide', 'hashchange']) {
        window.addEventListener(type, stop, { passive: true, signal: events.signal })
      }
      setTimeout(stop, 5000)
    }
  })
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    const menu = document.querySelector('.docs-picker[open]')
    if (menu) {
      menu.open = false
      menu.querySelector('summary').focus()
    }
  })
  for (const type of ['pointerdown', 'focusin']) {
    document.addEventListener(type, event => {
      const menu = document.querySelector('.docs-picker[open]')
      if (menu && !menu.contains(event.target)) menu.open = false
    })
  }
}
