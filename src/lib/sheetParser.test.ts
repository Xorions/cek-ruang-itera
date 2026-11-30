import { describe, expect, it } from 'vitest'
import { parseSheetCsv, SheetParseError } from './sheetParser'

const HEADER =
  'Tanggal Mulai Kegiatan,Tanggal Berakhir Kegiatan,Jenis Perizinan,Judul Kegiatan,Lokasi Kegiatan,Penyelenggara Kegiatan,Penanggung Jawab Kegiatan,Jumlah Peserta,Pukul (Kegiatan Dimulai),Pukul (Kegiatan Berakhir),Persetujuan Sarpras,Ruangan Yang Disetujui,Catatan'

describe('parseSheetCsv', () => {
  it('maps partial, case-insensitive headers and keeps quoted commas/newlines', () => {
    const csv = [
      'No,TANGGAL MULAI,tgl berakhir,jenis izin,NAMA KEGIATAN,lokasi kegiatan,penyelenggara,PJ Kegiatan,jumlah peserta,jam mulai,jam selesai,persetujuan sarpras,ruangan disetujui,catatan',
      '1,01/12/2026,,Peminjaman Ruang,"Seminar AI, Robotika\\ndan Data",Aula C,HMIF,Raka,180,08.00,12.00,Ya,Aula C,"Pintu lobby, sound system."',
    ].join('\n').replace(/\\n/g, '\n')

    const parsed = parseSheetCsv(csv)
    expect(parsed.activities).toHaveLength(1)
    const activity = parsed.activities[0]
    expect(activity.title).toBe('Seminar AI, Robotika\ndan Data')
    expect(activity.notes).toBe('Pintu lobby, sound system.')
    expect(activity.startDate).toBe('2026-12-01')
    expect(activity.endDate).toBe('2026-12-01')
    expect(activity.organizer).toBe('HMIF')
    expect(activity.personInCharge).toBe('Raka')
    expect(activity.startTimeLabel).toBe('08:00')
    expect(activity.approval).toBe('approved')
    expect(parsed.missingColumns).toEqual([])
  })

  it('finds the header row below a title row and numbers rows from the sheet', () => {
    const csv = [
      'LAPORAN PEMINJAMAN RUANG ITERA',
      '',
      HEADER,
      '01/12/2026,01/12/2026,Peminjaman Ruang,Seminar,Aula C,HMIF,Raka,180,08.00,12.00,Ya,Aula C,',
    ].join('\n')

    const parsed = parseSheetCsv(csv)
    expect(parsed.activities).toHaveLength(1)
    expect(parsed.activities[0].rowNumber).toBe(4)
    expect(parsed.totalRows).toBe(1)
  })

  it('normalizes a missing end date to the start date', () => {
    const parsed = parseSheetCsv(
      `${HEADER}\n01/12/2026,,Peminjaman Ruang,Kegiatan,Aula C,HMIF,Raka,10,08.00,09.00,Ya,,`,
    )
    expect(parsed.activities[0].startDate).toBe('2026-12-01')
    expect(parsed.activities[0].endDate).toBe('2026-12-01')
  })

  it('normalizes an end date before the start date', () => {
    const parsed = parseSheetCsv(
      `${HEADER}\n05/12/2026,04/12/2026,Peminjaman Ruang,Kegiatan,Aula F,HMIF,Raka,10,08.00,09.00,Ya,Aula F,`,
    )
    expect(parsed.activities[0].endDate).toBe('2026-12-05')
  })

  it('reads a sheet mixing DD/MM/YYYY and MM/DD/YYYY rows', () => {
    const csv = [
      HEADER,
      '13/01/2026,13/01/2026,Peminjaman Ruang,Data DMY,Aula C,HMIF,Raka,10,08.00,09.00,Ya,Aula C,',
      '01/13/2026,01/13/2026,Peminjaman Ruang,Data MDY,Aula E,HMIF,Raka,10,08.00,09.00,Ya,Aula E,',
      '01/12/2026,01/12/2026,Peminjaman Ruang,Data Ambigu,Aula F,HMIF,Raka,10,08.00,09.00,Ya,Aula F,',
    ].join('\n')

    const parsed = parseSheetCsv(csv)
    expect(parsed.dateFormat).toBe('DMY')
    expect(parsed.activities.map((activity) => activity.startDate)).toEqual([
      '2026-01-13',
      '2026-01-13',
      '2026-12-01',
    ])
    expect(parsed.skippedRows).toBe(0)
    expect(parsed.ambiguousDates).toBe(2)
  })

  it('skips rows without any recognizable title, location, or organizer', () => {
    const parsed = parseSheetCsv(
      [
        HEADER,
        '01/12/2026,01/12/2026,Peminjaman Ruang,Kegiatan,Aula C,HMIF,Raka,10,08.00,09.00,Ya,Aula C,',
        '01/12/2026,01/12/2026,,,,,,,,,,,',
      ].join('\n'),
    )
    expect(parsed.totalRows).toBe(2)
    expect(parsed.skippedRows).toBe(1)
    expect(parsed.activities).toHaveLength(1)
  })

  it('reports missing optional columns without failing', () => {
    const parsed = parseSheetCsv(
      [
        'Tanggal Mulai Kegiatan,Judul Kegiatan,Lokasi Kegiatan',
        '01/12/2026,Kegiatan,Aula C',
      ].join('\n'),
    )
    expect(parsed.activities).toHaveLength(1)
    expect(parsed.missingColumns).toContain('approval')
    expect(parsed.missingColumns).toContain('endDate')
    expect(parsed.parseWarnings.join(' ')).toContain('Kolom tidak ditemukan')
  })

  it('rejects HTML pages, empty responses, and unknown headers', () => {
    expect(() => parseSheetCsv('<!doctype html><html></html>')).toThrow(SheetParseError)
    expect(() => parseSheetCsv('   ')).toThrow(SheetParseError)
    expect(() => parseSheetCsv('foo,bar\n1,2')).toThrow(SheetParseError)
  })
})
