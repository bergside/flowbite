export const npmDownloadsMilestone = '44M+'

// The homepage and Pro counters share one request with the footer.
let request
export function getNpmDownloads() {
  return request ??= fetch('https://api.npmjs.org/downloads/point/2021-01-01:2100-01-01/flowbite', {
    credentials: 'omit', referrerPolicy: 'no-referrer'
  }).then(async response => {
    if (!response.ok) return null
    const { downloads } = await response.json()
    return Number.isSafeInteger(downloads) && downloads > 0 ? downloads : null
  }).catch(() => null)
}

// Keep the published milestone if the request is blocked or npm is offline.
export function bindNpmBadge(badge) {
  if (!badge || typeof IntersectionObserver === 'undefined') return
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    getNpmDownloads().then(downloads => {
      if (downloads) badge.textContent = downloads.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 })
    })
  }, { rootMargin: '300px' })
  observer.observe(badge)
  return () => observer.disconnect()
}
