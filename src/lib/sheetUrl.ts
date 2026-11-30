/**
 * Accepts a Google Sheets share URL or a direct CSV URL and returns a
 * browser-fetchable CSV URL when the source is recognisable.
 */
export function toCsvUrl(rawInput: string): string {
  const raw = rawInput.trim()
  if (!raw) return ''
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) && !/^https?:\/\//i.test(raw)) return raw
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`

  let url: URL
  try {
    url = new URL(withProtocol)
  } catch {
    return raw
  }

  if (url.hostname === 'docs.google.com' || url.hostname === 'sheets.google.com') {
    const publishedMatch = url.pathname.match(/\/spreadsheets\/d\/e\/([^/]+)/)
    const sheetIdMatch = url.pathname.match(/\/spreadsheets\/d\/([^/]+)/)
    const gid = url.searchParams.get('gid') ?? url.hash.match(/gid=(\d+)/)?.[1]

    if (publishedMatch?.[1]) {
      return `https://docs.google.com/spreadsheets/d/e/${publishedMatch[1]}/pub?output=csv${
        gid ? `&gid=${gid}` : ''
      }`
    }

    if (sheetIdMatch?.[1] && !url.pathname.includes('/spreadsheets/d/e/')) {
      return `https://docs.google.com/spreadsheets/d/${sheetIdMatch[1]}/export?format=csv${
        gid ? `&gid=${gid}` : ''
      }`
    }
  }

  if (url.pathname.endsWith('/pubhtml') || url.pathname.endsWith('/pubhtml/')) {
    url.pathname = url.pathname.replace(/pubhtml\/?$/, 'pub')
    url.searchParams.set('output', 'csv')
    return url.toString()
  }

  return withProtocol
}

export function isLikelyCsvSource(rawInput: string): boolean {
  const raw = rawInput.trim()
  if (!raw || /\s/.test(raw)) return false
  try {
    const url = new URL(toCsvUrl(raw))
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false
    const host = url.hostname
    if (!host || host.includes('%')) return false
    if (host === 'localhost' || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return true
    return host.includes('.')
  } catch {
    return false
  }
}
