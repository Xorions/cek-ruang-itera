import { describe, expect, it } from 'vitest'
import {
  addDaysIso,
  dayDifference,
  formatIsoCompact,
  formatIsoLong,
  formatIsoShort,
  formatMinutes,
  formatTimeRange,
  formatWibTime,
  inferDateFormat,
  isValidIsoDate,
  parseFlexibleDate,
  parseSheetDate,
  parseSheetDateFlexible,
  parseTimeToMinutes,
  readDateToken,
  relativeDayLabel,
  todayJakarta,
} from './dates'

describe('ISO date helpers', () => {
  it('validates real calendar dates only', () => {
    expect(isValidIsoDate('2026-12-01')).toBe(true)
    expect(isValidIsoDate('2024-02-29')).toBe(true)
    expect(isValidIsoDate('2026-02-29')).toBe(false)
    expect(isValidIsoDate('2026-13-01')).toBe(false)
    expect(isValidIsoDate('01/12/2026')).toBe(false)
  })

  it('adds days across month and year boundaries', () => {
    expect(addDaysIso('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysIso('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDaysIso('2024-03-01', -1)).toBe('2024-02-29')
    expect(addDaysIso('not-a-date', 1)).toBe('not-a-date')
  })

  it('computes day differences and relative labels', () => {
    expect(dayDifference('2026-12-01', '2026-12-05')).toBe(4)
    expect(relativeDayLabel('2026-12-01', '2026-12-01')).toBe('Hari ini')
    expect(relativeDayLabel('2026-12-02', '2026-12-01')).toBe('Besok')
    expect(relativeDayLabel('2026-11-30', '2026-12-01')).toBe('Kemarin')
    expect(relativeDayLabel('2026-12-05', '2026-12-01')).toBe('4 hari lagi')
    expect(relativeDayLabel('2026-11-29', '2026-12-01')).toBe('2 hari lalu')
    expect(relativeDayLabel('2026-12-20', '2026-12-01')).toBe('')
  })

  it('formats Indonesian long, compact, and short labels', () => {
    expect(formatIsoLong('2026-12-01')).toBe('Selasa, 1 Desember 2026')
    expect(formatIsoCompact('2026-12-01')).toBe('Sel, 1 Des 2026')
    expect(formatIsoShort('2026-12-01')).toBe('1 Des 2026')
  })

  it('uses the Jakarta date and WIB time regardless of host timezone', () => {
    expect(todayJakarta(new Date(Date.UTC(2026, 11, 1, 17, 30)))).toBe('2026-12-02')
    expect(todayJakarta(new Date(Date.UTC(2026, 11, 1, 16, 59)))).toBe('2026-12-01')
    expect(formatWibTime(Date.UTC(2026, 11, 1, 0, 5))).toBe('07:05 WIB')
    expect(formatWibTime(null)).toBe('—')
  })
})

describe('date token reading', () => {
  it('reads ISO, named, and serial spreadsheet values', () => {
    expect(readDateToken('2026-12-01')).toEqual({ kind: 'iso', iso: '2026-12-01' })
    expect(readDateToken('2026-12-01T08:30:00')).toEqual({
      kind: 'iso',
      iso: '2026-12-01',
    })
    expect(readDateToken('1 Desember 2026')).toEqual({
      kind: 'named',
      iso: '2026-12-01',
    })
    expect(readDateToken('Des 1, 2026')).toEqual({ kind: 'named', iso: '2026-12-01' })
    expect(readDateToken('45658')).toEqual({ kind: 'serial', serial: 45658 })
  })

  it('keeps both orders for numeric values and rejects noise', () => {
    expect(readDateToken('13/01/2026')).toEqual({
      kind: 'numeric',
      firstNumber: 13,
      secondNumber: 1,
      year: 2026,
    })
    expect(readDateToken('01.13.26')).toEqual({
      kind: 'numeric',
      firstNumber: 1,
      secondNumber: 13,
      year: 26,
    })
    expect(readDateToken('')).toEqual({ kind: 'none' })
    expect(readDateToken('besok')).toEqual({ kind: 'none' })
    expect(readDateToken('31/02/2026').kind).toBe('numeric')
  })
})

describe('sheet date parsing', () => {
  it('infers the sheet order from unambiguous values', () => {
    expect(inferDateFormat(['13/01/2026', '05/06/2026']).mode).toBe('DMY')
    expect(inferDateFormat(['01/13/2026', '02/14/2026']).mode).toBe('MDY')
    expect(inferDateFormat(['13/01/2026', '01/13/2026']).mode).toBe('DMY')
    expect(inferDateFormat(['13/01/2026', '01/13/2026', '05/06/2026'])).toEqual({
      mode: 'DMY',
      ambiguous: 1,
    })
  })

  it('parses numeric values according to the selected order', () => {
    expect(parseSheetDate('13/01/2026', 'DMY')).toBe('2026-01-13')
    expect(parseSheetDate('13/01/2026', 'MDY')).toBeNull()
    expect(parseSheetDate('01/13/2026', 'MDY')).toBe('2026-01-13')
    expect(parseSheetDate('01/13/2026', 'DMY')).toBeNull()
    expect(parseSheetDate('01/12/2026', 'DMY')).toBe('2026-12-01')
    expect(parseSheetDate('01/12/2026', 'MDY')).toBe('2026-01-12')
  })

  it('normalizes two-digit years, serial numbers, and named months', () => {
    expect(parseSheetDate('01/12/26', 'DMY')).toBe('2026-12-01')
    expect(parseSheetDate('45658', 'DMY')).toBe('2025-01-01')
    expect(parseSheetDate('1 Desember 2026', 'MDY')).toBe('2026-12-01')
    expect(parseSheetDate('n/a', 'DMY')).toBeNull()
  })

  it('falls back to the other order only when the dominant one is impossible', () => {
    expect(parseSheetDateFlexible('13/01/2026', 'DMY')).toBe('2026-01-13')
    expect(parseSheetDateFlexible('01/13/2026', 'DMY')).toBe('2026-01-13')
    expect(parseSheetDateFlexible('01/12/2026', 'DMY')).toBe('2026-12-01')
    expect(parseSheetDateFlexible('01/12/2026', 'MDY')).toBe('2026-01-12')
    expect(parseSheetDateFlexible('31/31/2026', 'DMY')).toBeNull()
  })
})

describe('smart-search date parsing', () => {
  it('defaults ambiguous numeric input to day/month', () => {
    expect(parseFlexibleDate('05/06/2026', '2026-12-01')).toBe('2026-06-05')
    expect(parseFlexibleDate('13/01/2026', '2026-12-01')).toBe('2026-01-13')
    expect(parseFlexibleDate('01/13/2026', '2026-12-01')).toBe('2026-01-13')
  })

  it('uses the base year when the year is omitted', () => {
    expect(parseFlexibleDate('5 Desember', '2026-12-01')).toBe('2026-12-05')
    expect(parseFlexibleDate('5 Des', '2026-12-01')).toBe('2026-12-05')
  })

  it('rejects empty and non-date input', () => {
    expect(parseFlexibleDate('')).toBeNull()
    expect(parseFlexibleDate('aula c')).toBeNull()
  })
})

describe('time helpers', () => {
  it('parses 24-hour, dot-separated, and meridiem times', () => {
    expect(parseTimeToMinutes('08.00')).toBe(480)
    expect(parseTimeToMinutes('8:05')).toBe(485)
    expect(parseTimeToMinutes('23:59')).toBe(1439)
    expect(parseTimeToMinutes('12:00 PM')).toBe(720)
    expect(parseTimeToMinutes('12:00 AM')).toBe(0)
    expect(parseTimeToMinutes('1:30 pm')).toBe(810)
  })

  it('rejects invalid times', () => {
    expect(parseTimeToMinutes('')).toBeNull()
    expect(parseTimeToMinutes('25:00')).toBeNull()
    expect(parseTimeToMinutes('10:75')).toBeNull()
    expect(parseTimeToMinutes('13:00 PM')).toBeNull()
  })

  it('formats minutes and ranges', () => {
    expect(formatMinutes(485)).toBe('08:05')
    expect(formatMinutes(null)).toBe('—')
    expect(formatTimeRange('08:00', '12:00')).toBe('08:00 – 12:00')
    expect(formatTimeRange('', '12:00')).toBe('12:00')
    expect(formatTimeRange('', '')).toBe('Waktu belum dicantumkan')
  })
})
