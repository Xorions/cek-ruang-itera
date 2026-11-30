export const JAKARTA_TIMEZONE = 'Asia/Jakarta'

export const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const

export const MONTHS_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const

export const DAYS_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const

export const DAYS_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const

const MONTH_ALIASES: Record<string, number> = {
  // Indonesian full names
  januari: 0,
  februari: 1,
  maret: 2,
  april: 3,
  mei: 4,
  juni: 5,
  juli: 6,
  agustus: 7,
  september: 8,
  oktober: 9,
  november: 10,
  desember: 11,
  // Indonesian abbreviations and common typo variants
  jan: 0,
  feb: 1,
  peb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  agu: 7,
  agt: 7,
  ags: 7,
  aug: 7,
  sep: 8,
  sept: 8,
  okt: 9,
  oct: 9,
  nov: 10,
  des: 11,
  dec: 11,
  // English names, in case the spreadsheet mixes locales
  january: 0,
  february: 1,
  march: 2,
  june: 5,
  july: 6,
  august: 7,
  october: 9,
  december: 11,
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/
const NUMERIC_DATE_PATTERN =
  /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})(?:\s+.*)?$/

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function buildIso(year: number, monthIndex: number, day: number): string | null {
  if (!Number.isFinite(year) || !Number.isFinite(monthIndex) || !Number.isFinite(day)) {
    return null
  }
  const normalizedYear = year < 100 ? (year > 50 ? 1900 + year : 2000 + year) : year
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null
  const date = new Date(Date.UTC(normalizedYear, monthIndex, day))
  if (
    date.getUTCFullYear() !== normalizedYear ||
    date.getUTCMonth() !== monthIndex ||
    date.getUTCDate() !== day
  ) {
    return null
  }
  return `${normalizedYear}-${pad2(monthIndex + 1)}-${pad2(day)}`
}

export function parseIsoParts(iso: string): { year: number; month: number; day: number } | null {
  if (!isValidIsoDate(iso)) return null
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month, day }
}

export function isoToUtcDate(iso: string): Date | null {
  const parts = parseIsoParts(iso)
  if (!parts) return null
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12))
}

export function formatIsoLong(iso: string): string {
  const date = isoToUtcDate(iso)
  if (!date) return iso
  return `${DAYS_ID[date.getUTCDay()]}, ${date.getUTCDate()} ${MONTHS_ID[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

export function formatIsoCompact(iso: string): string {
  const date = isoToUtcDate(iso)
  if (!date) return iso
  return `${DAYS_SHORT_ID[date.getUTCDay()]}, ${date.getUTCDate()} ${MONTHS_SHORT_ID[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

export function formatIsoShort(iso: string): string {
  const date = isoToUtcDate(iso)
  if (!date) return iso
  return `${date.getUTCDate()} ${MONTHS_SHORT_ID[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

export function addDaysIso(iso: string, days: number): string {
  const parts = parseIsoParts(iso)
  if (!parts) return iso
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day))
  date.setUTCDate(date.getUTCDate() + days)
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

export function todayJakarta(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: JAKARTA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${lookup.year}-${lookup.month}-${lookup.day}`
}

export function formatWibTime(timestamp: number | null): string {
  if (!timestamp) return '—'
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: JAKARTA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(timestamp))
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${lookup.hour ?? '00'}:${lookup.minute ?? '00'} WIB`
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value)
}

export function relativeDayLabel(iso: string, today: string = todayJakarta()): string {
  if (iso === today) return 'Hari ini'
  if (iso === addDaysIso(today, 1)) return 'Besok'
  if (iso === addDaysIso(today, -1)) return 'Kemarin'
  const diff = dayDifference(today, iso)
  if (diff > 1 && diff <= 7) return `${diff} hari lagi`
  if (diff < -1 && diff >= -7) return `${Math.abs(diff)} hari lalu`
  return ''
}

export function dayDifference(fromIso: string, toIso: string): number {
  const from = isoToUtcDate(fromIso)
  const to = isoToUtcDate(toIso)
  if (!from || !to) return 0
  return Math.round((to.getTime() - from.getTime()) / 86_400_000)
}

export interface DateToken {
  kind: 'iso' | 'numeric' | 'named' | 'serial' | 'none'
  iso?: string
  firstNumber?: number
  secondNumber?: number
  year?: number
  serial?: number
}

/**
 * Reads a spreadsheet date into a token. Numeric dates keep both possible
 * day/month orders so the parser can infer one format for the whole sheet.
 */
export function readDateToken(rawValue: string): DateToken {
  const value = String(rawValue ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/^['"]|['"]$/g, '')
    .trim()
  if (!value) return { kind: 'none' }

  const isoMatch = value.match(ISO_DATE_PATTERN)
  if (isoMatch) {
    const iso = buildIso(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))
    return iso ? { kind: 'iso', iso } : { kind: 'none' }
  }

  const numericMatch = value.match(NUMERIC_DATE_PATTERN)
  if (numericMatch) {
    const first = Number(numericMatch[1])
    const second = Number(numericMatch[2])
    const year = Number(numericMatch[3])
    return { kind: 'numeric', firstNumber: first, secondNumber: second, year }
  }

  const normalizedWords = value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
  const words = normalizedWords.split(/\s+/).filter(Boolean)
  const monthIndex = words.findIndex((word) => MONTH_ALIASES[word] !== undefined)
  if (monthIndex !== -1) {
    const month = MONTH_ALIASES[words[monthIndex]]
    const numbers = words
      .map((word, index) => ({ value: Number(word), index }))
      .filter(
        (item) =>
          Number.isFinite(item.value) &&
          /^\d{1,4}$/.test(words[item.index]) &&
          item.value > 0,
      )
    const before = numbers.filter((item) => item.index < monthIndex)
    const after = numbers.filter((item) => item.index > monthIndex)
    const dayCandidate = before.length > 0 ? before[before.length - 1] : after[0]
    const yearCandidates = [...numbers].filter((item) => item.value >= 100)
    const yearCandidate =
      yearCandidates.find((item) => item.index !== dayCandidate?.index) ??
      yearCandidates[0]
    if (dayCandidate) {
      const iso = buildIso(
        yearCandidate?.value ?? new Date().getUTCFullYear(),
        month,
        dayCandidate.value,
      )
      if (iso) return { kind: 'named', iso }
    }
  }

  if (/^\d{5}(?:\.\d+)?$/.test(value)) {
    const numeric = Number(value)
    if (numeric > 20_000 && numeric < 80_000) return { kind: 'serial', serial: numeric }
  }

  return { kind: 'none' }
}

export function inferDateFormat(values: string[]): {
  mode: 'DMY' | 'MDY'
  ambiguous: number
} {
  let dmyVotes = 0
  let mdyVotes = 0
  let ambiguous = 0

  for (const value of values) {
    const token = readDateToken(value)
    if (token.kind !== 'numeric') continue
    const first = token.firstNumber ?? 0
    const second = token.secondNumber ?? 0
    if (first > 12 && second <= 12) dmyVotes += 1
    else if (second > 12 && first <= 12) mdyVotes += 1
    else if (first <= 12 && second <= 12) ambiguous += 1
  }

  return {
    mode: mdyVotes > dmyVotes ? 'MDY' : 'DMY',
    ambiguous,
  }
}

export function parseSheetDate(rawValue: string, mode: 'DMY' | 'MDY'): string | null {
  const token = readDateToken(rawValue)
  if (token.kind === 'iso' || token.kind === 'named') return token.iso ?? null
  if (token.kind === 'serial') {
    if (token.serial === undefined) return null
    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(token.serial) * 86_400_000)
    return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
  }
  if (token.kind === 'numeric') {
    const first = token.firstNumber ?? 0
    const second = token.secondNumber ?? 0
    const year = token.year ?? new Date().getUTCFullYear()
    const day = mode === 'DMY' ? first : second
    const month = mode === 'DMY' ? second : first
    return buildIso(year, month - 1, day)
  }
  return null
}

/**
 * Parses a spreadsheet date using the sheet's dominant order, but falls back
 * to the other order when the dominant one is impossible. This keeps a sheet
 * that accidentally mixes 13/01/2026 and 01/13/2026 readable; genuinely
 * ambiguous values still follow the dominant order.
 */
export function parseSheetDateFlexible(
  rawValue: string,
  mode: 'DMY' | 'MDY',
): string | null {
  return (
    parseSheetDate(rawValue, mode) ??
    parseSheetDate(rawValue, mode === 'DMY' ? 'MDY' : 'DMY')
  )
}

/** Parses dates typed into the smart search bar. DMY is the default. */
export function parseFlexibleDate(
  rawValue: string,
  baseDate: string = todayJakarta(),
): string | null {
  const value = rawValue.trim().toLowerCase()
  if (!value) return null

  const baseYear = Number(baseDate.slice(0, 4)) || new Date().getUTCFullYear()
  const token = readDateToken(value)
  if (token.kind === 'iso' || token.kind === 'named') {
    return token.iso ?? null
  }
  if (token.kind === 'numeric') {
    const first = token.firstNumber ?? 0
    const second = token.secondNumber ?? 0
    const explicitYear = token.year && token.year >= 100 ? token.year : baseYear
    // Numeric input written by an Indonesian user is usually DD/MM.
    if (first > 12 && second <= 12) {
      return buildIso(explicitYear, second - 1, first)
    }
    if (second > 12 && first <= 12) {
      return buildIso(explicitYear, first - 1, second)
    }
    return buildIso(explicitYear, second - 1, first)
  }
  return null
}

export function parseTimeToMinutes(rawValue: string): number | null {
  const value = String(rawValue ?? '')
    .replace(/\u00a0/g, ' ')
    .trim()
    .toLowerCase()
  if (!value) return null

  const match = value.match(/(\d{1,2})(?:[:.](\d{1,2}))?\s*(am|pm)?/)
  if (!match) return null
  let hour = Number(match[1])
  const minute = match[2] ? Number(match[2]) : 0
  const meridiem = match[3]

  if (!Number.isFinite(hour) || !Number.isFinite(minute) || minute > 59) return null
  if (meridiem) {
    if (hour < 1 || hour > 12) return null
    if (meridiem === 'pm' && hour !== 12) hour += 12
    if (meridiem === 'am' && hour === 12) hour = 0
  }
  if (hour < 0 || hour > 23) return null
  return hour * 60 + minute
}

export function formatMinutes(minutes: number | null): string {
  if (minutes === null) return '—'
  const hour = Math.floor(minutes / 60) % 24
  const minute = minutes % 60
  return `${pad2(hour)}:${pad2(minute)}`
}

export function formatTimeRange(start: string, end: string): string {
  if (start && end) return `${start} – ${end}`
  return start || end || 'Waktu belum dicantumkan'
}

export function monthFromAlias(word: string): number | undefined {
  return MONTH_ALIASES[word]
}
