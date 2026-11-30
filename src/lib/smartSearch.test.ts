import { describe, expect, it } from 'vitest'
import { parseSmartQuery } from './smartSearch'

const BASE = { baseDate: '2026-12-01', today: '2026-12-01' }

describe('parseSmartQuery', () => {
  it('returns an empty query for blank input', () => {
    expect(parseSmartQuery('   ', BASE)).toEqual({
      date: null,
      category: null,
      keyword: '',
      matchedDateText: null,
    })
  })

  it('resolves relative dates and keeps the room phrase', () => {
    expect(parseSmartQuery('besok aula e', BASE)).toEqual({
      date: '2026-12-02',
      category: 'aula',
      keyword: 'aula e',
      matchedDateText: 'besok',
    })
    expect(parseSmartQuery('hari ini kelas gk2', BASE)).toEqual({
      date: '2026-12-01',
      category: 'kelas',
      keyword: 'kelas gk2',
      matchedDateText: 'hari ini',
    })
    expect(parseSmartQuery('lusa lapangan', BASE)).toEqual({
      date: '2026-12-03',
      category: 'outdoor',
      keyword: 'lapangan',
      matchedDateText: 'lusa',
    })
  })

  it('reads numeric and ISO dates', () => {
    expect(parseSmartQuery('13/01/2026 seminar', BASE)).toMatchObject({
      date: '2026-01-13',
      keyword: 'seminar',
    })
    expect(parseSmartQuery('01/13/2026 seminar', BASE)).toMatchObject({
      date: '2026-01-13',
    })
    expect(parseSmartQuery('05-06-2026 rapat', BASE)).toMatchObject({
      date: '2026-06-05',
    })
    expect(parseSmartQuery('2026-12-05', BASE)).toMatchObject({
      date: '2026-12-05',
      keyword: '',
    })
  })

  it('reads Indonesian month names in both orders', () => {
    expect(parseSmartQuery('1 Desember 2026 rapat', BASE)).toMatchObject({
      date: '2026-12-01',
      keyword: 'rapat',
      matchedDateText: '1 Desember 2026',
    })
    expect(parseSmartQuery('Desember 5, 2026', BASE)).toMatchObject({
      date: '2026-12-05',
      keyword: '',
    })
    expect(parseSmartQuery('tgl 5 Des', BASE)).toMatchObject({
      date: '2026-12-05',
      keyword: '',
      matchedDateText: 'tgl 5 Des',
    })
  })

  it('detects the first matching category', () => {
    expect(parseSmartQuery('auditorium', BASE).category).toBe('aula')
    expect(parseSmartQuery('ruang kuliah', BASE).category).toBe('kelas')
    expect(parseSmartQuery('laboratorium', BASE).category).toBe('labtek')
    expect(parseSmartQuery('pelataran gedung e', BASE).category).toBe('outdoor')
    expect(parseSmartQuery('parkiran labtek 4', BASE).category).toBe('outdoor')
    expect(parseSmartQuery('labtek 4 pelataran', BASE).category).toBe('outdoor')
    expect(parseSmartQuery('kebun raya arboretum', BASE).category).toBe('outdoor')
    expect(parseSmartQuery('taman', BASE).category).toBe('outdoor')
    expect(parseSmartQuery('hmif', BASE).category).toBeNull()
  })

  it('strips filler words but keeps meaningful keywords', () => {
    expect(parseSmartQuery('tampilkan jadwal aula c', BASE)).toMatchObject({
      category: 'aula',
      keyword: 'aula c',
    })
    expect(parseSmartQuery('cek kegiatan hmif besok', BASE)).toMatchObject({
      date: '2026-12-02',
      keyword: 'hmif',
    })
    expect(parseSmartQuery('cari acara untuk tanggal 1 december', BASE)).toMatchObject({
      date: '2026-12-01',
      keyword: '',
    })
  })

  it('does not leak date leftovers into the keyword', () => {
    expect(parseSmartQuery('seminar 13/01/2026 hmif', BASE)).toEqual({
      date: '2026-01-13',
      category: null,
      keyword: 'seminar hmif',
      matchedDateText: '13/01/2026',
    })
  })
})
