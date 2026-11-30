import { describe, expect, it } from 'vitest'
import { isLikelyCsvSource, toCsvUrl } from './sheetUrl'

describe('toCsvUrl', () => {
  it('converts a Google Sheets edit URL to a CSV export', () => {
    expect(
      toCsvUrl('https://docs.google.com/spreadsheets/d/ABC123/edit#gid=456'),
    ).toBe('https://docs.google.com/spreadsheets/d/ABC123/export?format=csv&gid=456')
    expect(
      toCsvUrl('https://docs.google.com/spreadsheets/d/ABC123/edit?gid=789'),
    ).toBe('https://docs.google.com/spreadsheets/d/ABC123/export?format=csv&gid=789')
  })

  it('converts a published Google Sheets URL to its CSV output', () => {
    expect(
      toCsvUrl('https://docs.google.com/spreadsheets/d/e/2PACX-abc/pubhtml?gid=42'),
    ).toBe('https://docs.google.com/spreadsheets/d/e/2PACX-abc/pub?output=csv&gid=42')
    expect(
      toCsvUrl('https://docs.google.com/spreadsheets/d/e/2PACX-abc/pub?output=html'),
    ).toBe('https://docs.google.com/spreadsheets/d/e/2PACX-abc/pub?output=csv')
  })

  it('adds the missing protocol to a pasted Sheets URL', () => {
    expect(toCsvUrl('docs.google.com/spreadsheets/d/ABC123/edit#gid=1')).toBe(
      'https://docs.google.com/spreadsheets/d/ABC123/export?format=csv&gid=1',
    )
  })

  it('rewrites a pubhtml path on any host', () => {
    const converted = toCsvUrl('https://example.com/report/pubhtml?foo=bar')
    expect(converted).toContain('/report/pub?')
    expect(converted).toContain('output=csv')
    expect(converted).toContain('foo=bar')
  })

  it('leaves direct CSV and unknown HTTP URLs unchanged', () => {
    expect(toCsvUrl('https://example.com/data.csv')).toBe('https://example.com/data.csv')
    expect(toCsvUrl('http://example.com/data.csv')).toBe('http://example.com/data.csv')
    expect(toCsvUrl('')).toBe('')
  })

  it('does not invent a protocol for non-HTTP schemes', () => {
    expect(toCsvUrl('ftp://example.com/data.csv')).toBe('ftp://example.com/data.csv')
    expect(toCsvUrl('file:///C:/data.csv')).toBe('file:///C:/data.csv')
  })
})

describe('isLikelyCsvSource', () => {
  it('accepts Sheets, CSV, localhost, and IP sources', () => {
    expect(isLikelyCsvSource('https://docs.google.com/spreadsheets/d/ABC123/edit')).toBe(
      true,
    )
    expect(isLikelyCsvSource('https://example.com/data.csv')).toBe(true)
    expect(isLikelyCsvSource('example.com/data.csv')).toBe(true)
    expect(isLikelyCsvSource('http://localhost:4173/tmp-sheet.csv')).toBe(true)
    expect(isLikelyCsvSource('http://127.0.0.1:4173/tmp-sheet.csv')).toBe(true)
  })

  it('rejects empty, malformed, and non-HTTP sources', () => {
    expect(isLikelyCsvSource('')).toBe(false)
    expect(isLikelyCsvSource('   ')).toBe(false)
    expect(isLikelyCsvSource('https://')).toBe(false)
    expect(isLikelyCsvSource('just some words')).toBe(false)
    expect(isLikelyCsvSource('ftp://example.com/data.csv')).toBe(false)
    expect(isLikelyCsvSource('javascript://example.com/data.csv')).toBe(false)
  })

  it('rejects encoded whitespace in the host', () => {
    expect(isLikelyCsvSource('https://bad%20host.com/data.csv')).toBe(false)
  })
})
