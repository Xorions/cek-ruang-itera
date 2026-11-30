import type { LocationFilter, SmartQueryResult } from '../types'
import {
  addDaysIso,
  MONTHS_ID,
  MONTHS_SHORT_ID,
  todayJakarta,
} from './dates'
import { normalizeText } from './activity'

const ENGLISH_MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
] as const

const MONTH_WORDS = [
  ...MONTHS_ID,
  ...MONTHS_SHORT_ID,
  ...ENGLISH_MONTHS,
  'peb',
  'agt',
  'ags',
  'sept',
  'okt',
  'aug',
  'oct',
  'dec',
].sort((a, b) => b.length - a.length)

const MONTH_PATTERN = MONTH_WORDS.join('|')
const DAY_MONTH_PATTERN = new RegExp(
  String.raw`\b(?:(?:tanggal|tgl)\s+)?(\d{1,2})\s*[-/.\s]\s*(${MONTH_PATTERN})\.?(?:\s*[-/.,\s]\s*(\d{2,4}))?\b`,
  'i',
)
const MONTH_DAY_PATTERN = new RegExp(
  String.raw`\b(?:(?:tanggal|tgl)\s+)?(${MONTH_PATTERN})\s+(\d{1,2})(?:\s*[,/.\s]\s*(\d{2,4}))?\b`,
  'i',
)
const ISO_PATTERN = /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/
const NUMERIC_PATTERN = /\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})\b/g

const STOP_WORDS = new Set([
  'cek',
  'lihat',
  'tampilkan',
  'cari',
  'jadwal',
  'agenda',
  'kegiatan',
  'acara',
  'pada',
  'untuk',
  'di',
  'dari',
  'yang',
  'dan',
  'atau',
  'ini',
  'tersebut',
  'tanggal',
  'tgl',
  'hari',
])

interface DateMatch {
  index: number
  text: string
  iso: string
}

function normalizeYear(rawYear: number | undefined, fallback: number): number {
  if (!rawYear) return fallback
  if (rawYear < 100) return rawYear > 50 ? 1900 + rawYear : 2000 + rawYear
  return rawYear
}

function createIso(year: number, monthIndex: number, day: number): string | null {
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null
  const date = new Date(Date.UTC(year, monthIndex, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== monthIndex ||
    date.getUTCDate() !== day
  ) {
    return null
  }
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function monthIndexFromWord(word: string): number | null {
  const normalized = word.toLowerCase()
  const fullIndex = MONTHS_ID.findIndex((month) => month.toLowerCase() === normalized)
  if (fullIndex !== -1) return fullIndex
  const shortIndex = MONTHS_SHORT_ID.findIndex(
    (month) => month.toLowerCase() === normalized,
  )
  if (shortIndex !== -1) return shortIndex
  const englishIndex = ENGLISH_MONTHS.findIndex((month) => month === normalized)
  if (englishIndex !== -1) return englishIndex
  const aliases: Record<string, number> = {
    peb: 1,
    agt: 7,
    ags: 7,
    sept: 8,
    aug: 7,
    oct: 9,
    dec: 11,
  }
  return aliases[normalized] ?? null
}

function collectExplicitDateMatches(input: string, baseDate: string): DateMatch[] {
  const matches: DateMatch[] = []
  const fallbackYear = Number(baseDate.slice(0, 4)) || new Date().getUTCFullYear()

  const isoMatch = ISO_PATTERN.exec(input)
  if (isoMatch?.index !== undefined) {
    const iso = createIso(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))
    if (iso) matches.push({ index: isoMatch.index, text: isoMatch[0], iso })
  }

  for (const regex of [DAY_MONTH_PATTERN, MONTH_DAY_PATTERN]) {
    regex.lastIndex = 0
    const match = regex.exec(input)
    if (!match || match.index === undefined) continue
    let day: number
    let monthWord: string
    let yearRaw: number | undefined
    if (regex === DAY_MONTH_PATTERN) {
      day = Number(match[1])
      monthWord = match[2]
      yearRaw = match[3] ? Number(match[3]) : undefined
    } else {
      monthWord = match[1]
      day = Number(match[2])
      yearRaw = match[3] ? Number(match[3]) : undefined
    }
    const month = monthIndexFromWord(monthWord)
    if (month === null) continue
    const year = normalizeYear(yearRaw, fallbackYear)
    const iso = createIso(year, month, day)
    if (iso) matches.push({ index: match.index, text: match[0], iso })
  }

  NUMERIC_PATTERN.lastIndex = 0
  let numericMatch: RegExpExecArray | null
  while ((numericMatch = NUMERIC_PATTERN.exec(input)) !== null) {
    const first = Number(numericMatch[1])
    const second = Number(numericMatch[2])
    const year = normalizeYear(Number(numericMatch[3]), fallbackYear)
    let day: number
    let month: number
    if (first > 12 && second <= 12) {
      day = first
      month = second
    } else if (second > 12 && first <= 12) {
      day = second
      month = first
    } else {
      day = first
      month = second
    }
    const iso = createIso(year, month - 1, day)
    if (iso) {
      matches.push({ index: numericMatch.index, text: numericMatch[0], iso })
      break
    }
  }

  return matches.sort((a, b) => a.index - b.index)
}

function collectRelativeDateMatches(input: string, today: string): DateMatch[] {
  const matches: DateMatch[] = []
  const patterns: Array<{ regex: RegExp; offset: number }> = [
    { regex: /\bhari ini\b/i, offset: 0 },
    { regex: /\b(?:besok|esok)\b/i, offset: 1 },
    { regex: /\blusa\b/i, offset: 2 },
  ]

  for (const pattern of patterns) {
    const match = pattern.regex.exec(input)
    if (!match || match.index === undefined) continue
    matches.push({
      index: match.index,
      text: match[0],
      iso: addDaysIso(today, pattern.offset),
    })
  }
  return matches.sort((a, b) => a.index - b.index)
}

function detectCategory(input: string): LocationFilter | null {
  const lower = input.toLowerCase()
  const outdoorMatch = /\b(pelataran|parkiran?|lapangan|kebun raya|arboretum|outdoor|taman|plaza|halaman|selasar)\b/.exec(lower)
  if (outdoorMatch) return 'outdoor'
  const candidates: Array<{ index: number; category: LocationFilter }> = []
  const categoryPatterns: Array<{ category: LocationFilter; regex: RegExp }> = [
    { category: 'aula', regex: /\baula\b|\bauditorium\b|\bhall\b/ },
    { category: 'labtek', regex: /\blabtek\b|\blaboratorium\b|\blab\b|\bstudio\b|\bozt\b|\bworkshop\b/ },
    { category: 'kelas', regex: /\bkelas\b|\bruang kuliah\b|\bgk\s*[12]\b|\bgku\s*[12]\b|\bged(?:ung)?\s*[ef]\b|\b[ef]\s*\d{2,4}\b/ },
    {
      category: 'outdoor',
      regex: /\blapangan\b|\bpela?taran\b|\boutdoor\b|\btaman\b|\bplaza\b|\bhalaman\b|\bselasar\b|\bkebun raya\b|\barboretum\b|\bparkiran?\b/,
    },
  ]
  for (const entry of categoryPatterns) {
    const match = entry.regex.exec(lower)
    if (match?.index !== undefined) candidates.push({ index: match.index, category: entry.category })
  }
  if (candidates.length === 0) return null
  return candidates.sort((a, b) => a.index - b.index)[0].category
}

function cleanKeyword(input: string, dateMatch: DateMatch | null): string {
  let value = input
  if (dateMatch) {
    value = `${value.slice(0, dateMatch.index)} ${value.slice(dateMatch.index + dateMatch.text.length)}`
  }

  let words = normalizeText(value).split(' ').filter(Boolean)
  words = words.filter((word) => !STOP_WORDS.has(word))

  // Room letters such as "e" in "aula e" must survive: only drop leftovers
  // from date phrases, not single-letter room identifiers.
  if (words.length === 1 && ['tahun', 'bulan'].includes(words[0])) words = []
  return words.join(' ')
}

export interface SmartSearchOptions {
  baseDate?: string
  today?: string
}

export function parseSmartQuery(
  input: string,
  options: SmartSearchOptions = {},
): SmartQueryResult {
  const baseDate = options.baseDate ?? todayJakarta()
  const today = options.today ?? todayJakarta()
  const trimmed = input.trim()
  if (!trimmed) {
    return {
      date: null,
      category: null,
      keyword: '',
      matchedDateText: null,
    }
  }

  const explicitMatches = collectExplicitDateMatches(trimmed, baseDate)
  const relativeMatches = collectRelativeDateMatches(trimmed, today)
  const allMatches = [...explicitMatches, ...relativeMatches].sort(
    (a, b) => a.index - b.index,
  )
  const dateMatch = allMatches[0] ?? null
  const category = detectCategory(trimmed)
  const keyword = cleanKeyword(trimmed, dateMatch)

  return {
    date: dateMatch?.iso ?? null,
    category,
    keyword,
    matchedDateText: dateMatch?.text ?? null,
  }
}
