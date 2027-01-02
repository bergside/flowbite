import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { selectedTechnology, selectedTemplateTechnology } from './catalog.js'
import { prepareSearch, searchForTechnology, searchSite } from './site-search.mjs'

const filters = ['All', 'Docs', 'Blocks', 'Icons', 'Illustrations', 'Blog']
const icons = {
  Docs: 'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
  Blocks: 'M3 9h18v12H3zM5 6h14M7 3h10',
  Icons: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  Illustrations: 'M3 4h18v16H3zM3 16l6-6 7 7m-2-2 3-3 4 4M15 8h.01',
  Blog: 'M5 3h16v16a2 2 0 0 1-2 2H5V3Zm0 18a2 2 0 0 1-2-2V7m6 1h8M9 12h8M9 16h4',
  Pages: 'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h4',
  Search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm4 11-6-6',
  Close: 'M6 6l12 12M6 18 18 6'
}

function SearchIcon({ name, className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={icons[name] || icons.Pages} />
    </svg>
  )
}

const batch = 30
let indexRequest

function loadIndex() {
  // Share the first request between openings, including across client-side routes.
  return indexRequest ||= fetch('/site-search.json').then(response => {
    // Standalone Hugo has the docs sidebar but no website catalog.
    if (response.status === 404 && document.getElementById('docs-navbar')) {
      return Array.from(document.querySelectorAll('a[data-sidebar-item]'), link => ({
        category: 'Docs', title: link.textContent.trim(), href: link.pathname
      }))
    }
    if (!response.ok) throw new Error('Search index unavailable')
    return response.json()
  }).then(prepareSearch).catch(error => {
    indexRequest = null
    throw error
  })
}

function ResultTitle({ title, pattern }) {
  if (!pattern) return title
  return title.split(pattern).map((part, i) => i % 2
    ? <mark key={i} className="bg-transparent font-semibold text-fg-brand-strong">{part}</mark>
    : part)
}

function SearchDialog({ close }) {
  const dialog = useRef(null)
  const input = useRef(null)
  const list = useRef(null)
  const listId = useId()
  const [index, setIndex] = useState(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [active, setActive] = useState(0)
  const [limit, setLimit] = useState(batch)

  function load() {
    setFailed(false)
    loadIndex().then(items => setIndex(searchForTechnology(items, selectedTechnology(), selectedTemplateTechnology())), () => setFailed(true))
  }

  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    element.showModal()
    input.current.focus()
    load()
    return () => {
      element.close()
      previous?.focus({ preventScroll: true })
    }
  }, [])

  const results = useMemo(() => index ? searchSite(index, query, filter) : [], [index, query, filter])
  const terms = query.match(/[\p{L}\d]+/gu)
  const pattern = terms && new RegExp('(' + terms.join('|') + ')', 'iu')
  const quickLinks = filter === 'All' && !query.trim()
  const status = failed ? 'Search could not load.' : !index ? 'Loading search…' : !results.length
    ? 'No results found' : quickLinks ? 'Quick links' : results.length + (results.length === 1 ? ' result' : ' results')

  function update(value, category) {
    setQuery(value)
    setFilter(category)
    setActive(0)
    setLimit(batch)
    list.current.scrollTop = 0
    input.current.focus()
  }

  function navigate(event) {
    if (event.nativeEvent?.isComposing || event.isComposing || !results.length) return
    if (event.key === 'Enter') {
      event.preventDefault()
      list.current.children[active]?.click()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = (active + step + results.length) % results.length
      setLimit(current => Math.max(current, next + 1))
      setActive(next)
      requestAnimationFrame(() => list.current?.children[next]?.scrollIntoView({ block: 'nearest' }))
    }
  }

  return (
    <dialog ref={dialog} aria-label="Search Flowbite" className="site-search-dialog fixed inset-x-0 top-[8dvh] mx-auto my-0 w-[calc(100%-1.5rem)] max-w-xl overflow-hidden rounded-base border border-default bg-neutral-primary-medium p-0 text-body shadow-xl backdrop:bg-gray-950/45 backdrop:backdrop-blur-xs dark:backdrop:bg-black/65 sm:top-[12dvh]"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="flex max-h-[80dvh] flex-col">
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-default px-4 sm:h-16 sm:px-5">
          <SearchIcon name="Search" className="size-5 shrink-0 text-body" />
          <input ref={input} type="text" role="combobox" aria-label="Search Flowbite"
            placeholder="Search docs, blocks, icons…" autoComplete="off" autoCapitalize="off" spellCheck={false}
            aria-autocomplete="list" aria-expanded="true" aria-controls={listId}
            aria-activedescendant={results[active] ? listId + '-' + active : undefined}
            value={query} onChange={event => update(event.target.value, filter)} onKeyDown={navigate}
            className="h-6 min-w-0 flex-1 truncate border-0 bg-transparent p-0 text-base leading-6 text-heading placeholder:text-body" />
          {query && (
            <button type="button" className="shrink-0 rounded px-1 py-1 text-xs font-medium text-body hover:text-heading"
              onClick={() => update('', filter)}>Clear</button>
          )}
          <button type="button" aria-label="Close search" onClick={close}
            className="-me-1.5 grid size-8 shrink-0 place-items-center rounded-base text-body hover:bg-neutral-tertiary hover:text-heading">
            <SearchIcon name="Close" className="size-5" />
          </button>
        </div>
        <div role="group" aria-label="Filter results" className="flex shrink-0 flex-wrap gap-1 px-2 py-2 sm:px-3 sm:py-3">
          {filters.map(category => (
            <button key={category} type="button" aria-pressed={filter === category}
              onClick={() => update(query, category)}
              className="rounded-base px-2 py-1.5 text-xs font-medium text-body hover:bg-neutral-secondary-strong hover:text-heading aria-pressed:bg-neutral-tertiary aria-pressed:text-heading sm:px-3 sm:text-sm">
              {category}
            </button>
          ))}
        </div>
        <div role="status" className={results.length ? 'sr-only' : 'px-4 py-8 text-center text-sm text-body'}>
          {status}
          {failed && <button type="button" className="ms-2 rounded font-medium text-fg-brand-strong underline"
            onClick={() => { input.current.focus(); load() }}>Try again</button>}
          {index && !results.length && <p className="mt-1 text-xs">Try another search or change the filter.</p>}
        </div>
        <div ref={list} id={listId} role="listbox" aria-label="Search results"
          className="min-h-0 max-h-[25rem] space-y-1 overflow-y-auto overscroll-contain px-2 pb-2"
          onScroll={event => {
            const node = event.currentTarget
            if (limit < results.length && node.scrollHeight - node.scrollTop - node.clientHeight < 120) {
              setLimit(limit + batch)
            }
          }}>
          {results.slice(0, limit).map((item, i) => {
            return (
              <a href={item.href} key={item.href} role="option" id={listId + '-' + i}
                aria-selected={active === i} aria-posinset={i + 1} aria-setsize={results.length} tabIndex={-1}
                onPointerMove={event => { if (event.pointerType === 'mouse') setActive(i) }}
                onMouseDown={event => event.preventDefault()}
                onClick={close}
                className="group flex items-center gap-3 rounded-base px-3 py-2 text-body aria-selected:bg-brand-softer">
                {item.logo ? (
                  <img alt="" src={item.logo} width="20" height="20"
                    className={`size-5 shrink-0 object-contain ${item.invert ? 'dark:invert dark:hue-rotate-180' : ''}`} />
                ) : (
                  <SearchIcon name={item.category} className="size-5 shrink-0 group-aria-selected:text-fg-brand-strong" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium leading-5 text-heading">
                    <ResultTitle title={item.title} pattern={pattern} />
                  </span>
                  <span className="mt-0.5 block truncate text-xs leading-4 text-body">
                    {item.category}{item.section && ' · ' + item.section}
                  </span>
                </span>
                {active === i && (
                  <svg aria-hidden="true" className="size-4 shrink-0 text-fg-brand-strong" viewBox="0 0 20 20" fill="none">
                    <path d="M17 4v6a2 2 0 0 1-2 2H3m5-5-5 5 5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </a>
            )
          })}
        </div>
        <div aria-hidden="true" className="hidden shrink-0 items-center gap-4 border-t border-default bg-neutral-secondary-soft px-5 py-3 text-xs text-body sm:flex">
          <span><kbd>↑ ↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span><span><kbd>Esc</kbd> Close</span>
          {results.length > 0 && <span className="ms-auto">{status}</span>}
        </div>
      </div>
    </dialog>
  )
}

export default function SiteSearch({ renderTrigger = button => button }) {
  const [open, setOpen] = useState(false)
  const [apple, setApple] = useState(false)
  useEffect(() => {
    setApple(/Mac|iPhone|iPad/.test(navigator.platform))
    function shortcut(event) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k' || event.defaultPrevented) return
      if (document.querySelector('dialog[open]:not(.site-search-dialog)')) return
      event.preventDefault()
      if (!event.repeat) setOpen(value => !value)
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return (
    <>
      {renderTrigger(<button type="button" aria-label="Search Flowbite" aria-keyshortcuts="Meta+k Control+k"
        aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}
        className="site-search-trigger flex h-10 w-full items-center justify-center gap-1.5 rounded-base border border-transparent bg-transparent text-sm text-body hover:bg-neutral-tertiary md:h-9 md:border-default md:bg-neutral-secondary-soft md:px-3">
        <svg className="size-5 shrink-0 md:size-4" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeLinecap="round">
          <circle cx="9.06" cy="9.06" r="7.53" />
          <path d="m14.386 14.386 4.088 4.088" />
        </svg>
        <span>Search</span>
        <kbd aria-hidden="true" className="ms-auto whitespace-nowrap text-xs">{apple ? '⌘K' : 'Ctrl K'}</kbd>
      </button>)}
      {open && <SearchDialog close={() => setOpen(false)} />}
    </>
  )
}
