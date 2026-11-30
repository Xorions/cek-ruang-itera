import Papa from 'papaparse'
import type { FieldKey, FieldLabels, HeaderMap, ParsedSheet } from '../types'
import { FIELD_KEYS } from '../types'
import {
  cleanCell,
  createActivity,
  normalizeText,
} from './activity'
import {
  formatMinutes,
  inferDateFormat,
  parseSheetDateFlexible,
  parseTimeToMinutes,
} from './dates'

export const FIELD_LABELS: FieldLabels = {
  startDate: 'Tanggal Mulai Kegiatan',
  endDate: 'Tanggal Berakhir Kegiatan',
  permitType: 'Jenis Perizinan',
  title: 'Judul Kegiatan',
  location: 'Lokasi Kegiatan',
  organizer: 'Penyelenggara Kegiatan',
  personInCharge: 'Penanggung Jawab Kegiatan',
  participants: 'Jumlah Peserta',
  startTime: 'Pukul (Kegiatan Dimulai)',
  endTime: 'Pukul (Kegiatan Berakhir)',
  approval: 'Persetujuan Sarpras',
  approvedRoom: 'Ruangan Yang Disetujui',
  notes: 'Catatan',
}

interface HeaderCandidate {
  field: FieldKey
  index: number
  header: string
  score: number
}

export class SheetParseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SheetParseError'
  }
}

function includesAny(value: string, needles: string[]): boolean {
  return needles.some((needle) => value.includes(needle))
}

function headerScore(field: FieldKey, rawHeader: string): number {
  const header = normalizeText(rawHeader)
  if (!header) return 0
  const hasDate = includesAny(header, ['tanggal', 'tgl', 'date'])
  const hasStart = includesAny(header, ['mulai', 'dimulai', 'awal', 'start'])
  const hasEnd = includesAny(header, ['berakhir', 'selesai', 'akhir', 'end'])

  switch (field) {
    case 'startDate': {
      if (hasDate && hasStart) return 120 - (hasEnd ? 80 : 0)
      return 0
    }
    case 'endDate': {
      if (hasDate && hasEnd) return 120
      return 0
    }
    case 'permitType': {
      if (includesAny(header, ['jenis', 'tipe', 'type']) && includesAny(header, ['perizinan', 'izin', 'permohonan'])) {
        return 100
      }
      return 0
    }
    case 'title': {
      if (includesAny(header, ['judul', 'nama']) && header.includes('kegiatan')) return 120
      if (header === 'kegiatan') return 50
      return 0
    }
    case 'location': {
      if (header.includes('lokasi')) return header.includes('kegiatan') ? 120 : 100
      if (includesAny(header, ['tempat'])) return 80
      if (header.includes('ruangan') && !header.includes('disetujui')) return 20
      return 0
    }
    case 'organizer': {
      if (header.includes('penyelenggara')) return 120
      if (includesAny(header, ['ormawa', 'organisasi', 'himpunan'])) return 70
      return 0
    }
    case 'personInCharge': {
      if (header.includes('penanggung') && header.includes('jawab')) return 120
      if (/\bpj\b/.test(header) && header.includes('kegiatan')) return 90
      return 0
    }
    case 'participants': {
      if (includesAny(header, ['jumlah', 'banyak', 'total']) && header.includes('peserta')) {
        return 120
      }
      if (header.includes('peserta')) return 50
      return 0
    }
    case 'startTime': {
      if (includesAny(header, ['pukul', 'jam', 'waktu']) && hasStart) return 110
      return 0
    }
    case 'endTime': {
      if (includesAny(header, ['pukul', 'jam', 'waktu']) && hasEnd) return 110
      return 0
    }
    case 'approval': {
      if (!header.includes('persetujuan')) return 0
      let score = 100
      if (includesAny(header, ['sarpras', 'infrastruktur', 'fakultas'])) score += 40
      if (includesAny(header, ['kepala', 'pusat', 'pengembangan'])) score += 15
      return score
    }
    case 'approvedRoom': {
      if (header.includes('ruangan') && header.includes('disetujui')) return 140
      if (header.includes('ruang') && includesAny(header, ['disetujui', 'diberikan', 'acc'])) {
        return 130
      }
      if (header.includes('ruangan') && includesAny(header, ['final', 'hasil'])) return 60
      return 0
    }
    case 'notes': {
      if (header.includes('catatan')) return 110
      if (includesAny(header, ['keterangan', 'note'])) return 60
      return 0
    }
    default:
      return 0
  }
}

function detectHeaderMap(row: string[]): HeaderMap {
  const candidates: HeaderCandidate[] = []
  row.forEach((cell, index) => {
    const header = cleanCell(cell)
    if (!header) return
    for (const field of FIELD_KEYS) {
      const score = headerScore(field, header)
      if (score > 0) candidates.push({ field, index, header, score })
    }
  })

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.index - b.index
  })

  const map: HeaderMap = {}
  const usedIndexes = new Set<number>()
  const usedFields = new Set<FieldKey>()
  for (const candidate of candidates) {
    if (usedIndexes.has(candidate.index) || usedFields.has(candidate.field)) continue
    map[candidate.field] = { index: candidate.index, header: candidate.header }
    usedIndexes.add(candidate.index)
    usedFields.add(candidate.field)
  }
  return map
}

function findHeaderRow(rows: string[][]): {
  index: number
  map: HeaderMap
} | null {
  let best: { index: number; map: HeaderMap; score: number } | null = null

  for (let index = 0; index < Math.min(rows.length, 30); index += 1) {
    const row = rows[index]
    if (!row?.some((cell) => cleanCell(cell))) continue
    const map = detectHeaderMap(row)
    const fieldsFound = Object.keys(map).length
    const criticalFound = ['startDate', 'title'].filter((field) => map[field as FieldKey]).length
    const strongAnchor =
      Boolean(map.startDate) && (Boolean(map.title) || Boolean(map.location))
    if (!strongAnchor || fieldsFound < 3) continue
    const score = fieldsFound * 10 + criticalFound * 5
    if (!best || score > best.score) best = { index, map, score }
  }

  return best ? { index: best.index, map: best.map } : null
}

function getCell(row: string[], map: HeaderMap, field: FieldKey): string {
  const header = map[field]
  if (!header) return ''
  return cleanCell(row[header.index])
}

function rowHasContent(row: string[]): boolean {
  return row.some((cell) => cleanCell(cell) !== '')
}

export function parseSheetCsv(csvText: string): ParsedSheet {
  const cleaned = csvText
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trimStart()

  if (!cleaned.trim()) {
    throw new SheetParseError('Google Sheets mengembalikan data kosong.')
  }
  if (/^<!doctype html/i.test(cleaned) || /^<html/i.test(cleaned)) {
    throw new SheetParseError(
      'URL tersebut mengembalikan halaman HTML, bukan file CSV. Pastikan Sheet sudah dipublikasikan ke web dalam format CSV.',
    )
  }

  const result = Papa.parse<string[]>(cleaned, {
    header: false,
    skipEmptyLines: false,
    dynamicTyping: false,
    delimitersToGuess: [',', '\t', ';', '|'],
    quoteChar: '"',
    escapeChar: '"',
  })

  const rows = result.data
  const headerRow = findHeaderRow(rows)
  if (!headerRow) {
    throw new SheetParseError(
      'Header spreadsheet tidak dikenali. Pastikan baris pertama berisi kolom kegiatan, tanggal, lokasi, dan persetujuan Sarpras.',
    )
  }

  const { map } = headerRow
  const missingColumns = FIELD_KEYS.filter((field) => !map[field])
  if (!map.startDate) {
    throw new SheetParseError('Kolom "Tanggal Mulai Kegiatan" tidak ditemukan.')
  }

  const dataRows = rows.slice(headerRow.index + 1)
  const rawDateValues = dataRows
    .filter(rowHasContent)
    .flatMap((row) => [getCell(row, map, 'startDate'), getCell(row, map, 'endDate')])
    .filter(Boolean)
  const { mode: dateFormat, ambiguous: ambiguousDates } = inferDateFormat(rawDateValues)

  const activities: ParsedSheet['activities'] = []
  let totalRows = 0
  let skippedRows = 0
  let invalidDateRows = 0

  dataRows.forEach((row, localIndex) => {
    if (!rowHasContent(row)) return
    totalRows += 1

    const title = getCell(row, map, 'title')
    const location = getCell(row, map, 'location')
    const approvedRoom = getCell(row, map, 'approvedRoom')
    const organizer = getCell(row, map, 'organizer')
    const permitType = getCell(row, map, 'permitType')
    if (!title && !location && !approvedRoom && !organizer && !permitType) {
      skippedRows += 1
      return
    }

    const rowNumber = headerRow.index + 2 + localIndex
    const rawStartDate = getCell(row, map, 'startDate')
    const rawEndDate = getCell(row, map, 'endDate')
    let startDate = parseSheetDateFlexible(rawStartDate, dateFormat)
    let endDate = parseSheetDateFlexible(rawEndDate, dateFormat)

    if (!startDate && endDate) startDate = endDate
    if (startDate && !endDate) endDate = startDate
    if (startDate && endDate && endDate < startDate) endDate = startDate

    if (!startDate || !endDate) {
      invalidDateRows += 1
      if (rawStartDate || rawEndDate) {
        skippedRows += 1
        return
      }
      return
    }

    const startTimeRaw = getCell(row, map, 'startTime')
    const endTimeRaw = getCell(row, map, 'endTime')
    const startMinutes = parseTimeToMinutes(startTimeRaw)
    const endMinutes = parseTimeToMinutes(endTimeRaw)

    const activity = createActivity({
      rowNumber,
      startDate,
      endDate,
      rawStartDate,
      rawEndDate,
      permitType,
      title,
      location,
      organizer,
      personInCharge: getCell(row, map, 'personInCharge'),
      participants: getCell(row, map, 'participants'),
      startTimeRaw,
      endTimeRaw,
      startMinutes,
      startTimeLabel: startMinutes === null ? startTimeRaw : formatMinutes(startMinutes),
      endMinutes,
      endTimeLabel: endMinutes === null ? endTimeRaw : formatMinutes(endMinutes),
      approvalRaw: getCell(row, map, 'approval'),
      approvedRoom,
      notes: getCell(row, map, 'notes'),
    })
    activities.push(activity)
  })

  const parseWarnings: string[] = []
  if (result.errors.length > 0) {
    const uniqueMessages = [...new Set(result.errors.map((error) => error.message))]
    parseWarnings.push(
      `CSV memiliki ${result.errors.length} peringatan format: ${uniqueMessages
        .slice(0, 2)
        .join('; ')}`,
    )
  }
  if (invalidDateRows > 0) {
    parseWarnings.push(
      `${invalidDateRows} baris dilewati karena tanggal tidak dikenali atau kosong.`,
    )
  }
  if (ambiguousDates > 0) {
    parseWarnings.push(
      `${ambiguousDates} tanggal numerik ambigu dibaca sebagai format ${
        dateFormat === 'DMY' ? 'DD/MM/YYYY' : 'MM/DD/YYYY'
      } berdasarkan pola data.`,
    )
  }
  if (missingColumns.length > 0) {
    parseWarnings.push(
      `Kolom tidak ditemukan: ${missingColumns.map((field) => FIELD_LABELS[field]).join(', ')}.`,
    )
  }

  if (activities.length === 0 && totalRows > 0) {
    throw new SheetParseError(
      'Tidak ada kegiatan yang bisa dibaca. Periksa format tanggal dan nama kolom spreadsheet.',
    )
  }

  return {
    activities,
    headerMap: map,
    totalRows,
    skippedRows,
    invalidDateRows,
    parseWarnings,
    missingColumns,
    dateFormat,
    ambiguousDates,
  }
}

export function buildCsvPreview(rows: string[][]): string {
  return Papa.unparse(rows, { quotes: true })
}
