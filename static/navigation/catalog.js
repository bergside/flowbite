// Keep the two menus in sync on this page. A different page or docs
// edition supplies its own default.
let catalogChoice

function catalogContext() {
  const docsReact = !!document.querySelector('[data-sidebar-item][href^="/docs/react/"]')
  const path = window.location.pathname
  const react = docsReact || /^\/(?:blocks|templates|docs)\/react(?:\/|$)|^\/preview\/react-/.test(path)
  return { key: path + '|' + docsReact, technology: react ? 'react' : 'tailwind' }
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
    const { key, technology } = catalogContext()
    const value = catalogChoice?.key === key ? catalogChoice.technology : technology
    select(tabs.find(tab => tab.dataset.technology === value) || tabs[0])
  }
  function choose(tab) {
    const current = tabs.find(item => item.getAttribute('aria-selected') === 'true')
    if (tab === current) return
    const previous = canMove() && panel.getBoundingClientRect()
    catalogChoice = { key: catalogContext().key, technology: tab.dataset.technology }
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

// Leave the version links inline on narrow screens and without JavaScript.
function bindDocsPicker(menu) {
  const trigger = menu.querySelector('summary')
  const panel = menu.querySelector('div')
  const versions = menu.querySelector('.docs-versions')
  const tailwind = versions?.querySelector('summary')
  let hovered = false
  function closeVersions() {
    hovered = false
    if (versions) versions.open = false
  }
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
    const right = window.innerWidth - rect.right - offset
    const left = rect.left + offset
    const space = rect.width + 16
    if (versions && window.innerWidth >= 768 && Math.max(left, right) >= space) {
      menu.dataset.flyout = right >= space ? 'right' : 'left'
    } else {
      delete menu.dataset.flyout
    }
  }
  menu.addEventListener('toggle', () => {
    if (menu.open) {
      position()
      window.addEventListener('resize', position)
    } else {
      closeVersions()
      window.removeEventListener('resize', position)
    }
  })
  versions?.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && menu.dataset.flyout && !versions.open) {
      hovered = true
      versions.open = true
    }
  })
  versions?.addEventListener('pointerleave', () => {
    if (hovered) closeVersions()
  })
  tailwind?.addEventListener('click', event => {
    // A click on a hovered disclosure should keep it open for selection.
    if (hovered) event.preventDefault()
    hovered = false
  })
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false
  })
  menu.addEventListener('focusin', event => {
    if (versions && !versions.contains(event.target)) closeVersions()
  })
  menu.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' && event.target === tailwind) {
      event.preventDefault()
      hovered = false
      versions.open = true
      versions.querySelector('a').focus()
    } else if (versions?.open && (event.key === 'ArrowLeft' || event.key === 'Escape')) {
      event.preventDefault()
      event.stopPropagation()
      closeVersions()
      tailwind.focus()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      hovered = false
      menu.open = true
      const items = versions?.open && versions.contains(event.target)
        ? [...versions.querySelectorAll('a')]
        : [...panel.querySelectorAll(':scope > a, :scope > .docs-versions > summary')]
      const index = items.indexOf(event.target)
      const next = event.key === 'ArrowDown' ? index + 1 : (index < 0 ? -1 : index - 1)
      items[(next + items.length) % items.length].focus()
    }
  })
}

// Remember the component edition when visiting a shared guide. The version
// picker only changes Flowbite releases, never the technology.
function bindDocsEdition(selector) {
  const key = 'flowbite-docs-technology'
  const current = selector?.querySelector('[aria-current="page"]')?.dataset.tech
  // Only adapt links that originally point to a shared component route.
  // Explicit React links in setup guides must always point to the JSX.
  const guides = current ? [] : [...document.querySelectorAll('a[href^="/docs/"]')].filter(link =>
    !link.closest('#docs-version-menu') && /^\/docs\/(?:components|forms|plugins|typography)\/[\w-]+\/$/.test(link.pathname))

  function sync() {
    try {
      if (current) {
        window.sessionStorage.setItem(key, current)
        return
      }
      const prefix = window.sessionStorage.getItem(key) === 'react' ? '/docs/react/' : '/docs/'
      for (const link of guides) {
        link.setAttribute('href', link.getAttribute('href').replace(/^\/docs\/(?:react\/)?/, prefix))
      }
    } catch { /* Storage is optional. */ }
  }
  sync()
  window.addEventListener('pageshow', event => {
    if (event.persisted) sync()
  })
}

// Share one template across the examples and link to the same section in
// each edition, including the archived HTML docs.
export function bindDocsTechnology() {
  const navbar = document.getElementById('docs-version-menu')
  const selector = document.getElementById('example-technology')?.content.querySelector('.docs-technology')
  if (!selector && !navbar) return
  bindDocsEdition(selector)
  if (navbar) {
    bindDocsPicker(navbar)
    const syncSection = () => {
      for (const link of navbar.querySelectorAll('a:not([data-version-fallback])')) {
        if (link.hash !== location.hash) link.hash = location.hash
      }
    }
    syncSection()
    window.addEventListener('hashchange', syncSection)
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
    for (const link of copy.querySelectorAll('a:not([data-version-fallback])')) link.hash = anchor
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
