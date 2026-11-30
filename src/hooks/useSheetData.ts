import { useCallback, useEffect, useRef, useState } from 'react'
import type { ParsedSheet, SheetDataState } from '../types'
import { todayJakarta } from '../lib/dates'
import { buildDemoSheet } from '../data/demoData'
import { parseSheetCsv, SheetParseError } from '../lib/sheetParser'
import { isLikelyCsvSource, toCsvUrl } from '../lib/sheetUrl'

const AUTO_REFRESH_MS = 5 * 60 * 1000
const FETCH_TIMEOUT_MS = 30_000

const envSourceUrl = toCsvUrl(
  (import.meta.env.VITE_SHEET_CSV_URL as string | undefined)?.trim() ||
    'https://docs.google.com/spreadsheets/d/1ph0yqa-Yj6O8R2kwTHBMtISiKZHt7hDJfxUg-k1Yqaw/export?format=csv',
)

function readStoredSource(): string {
  return isLikelyCsvSource(envSourceUrl) ? envSourceUrl : ''
}

function demoState(sourceUrl = ''): SheetDataState {
  const parsed = buildDemoSheet(todayJakarta())
  return {
    activities: parsed.activities,
    parsed,
    sourceUrl,
    mode: 'demo',
    phase: 'demo',
    error: null,
    updatedAt: Date.now(),
  }
}

async function fetchAndParse(url: string, signal: AbortSignal): Promise<ParsedSheet> {
  const response = await fetch(url, {
    signal,
    cache: 'no-store',
    redirect: 'follow',
  })

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        'Akses Google Sheets ditolak. Pastikan akses file disetel ke "Siapa saja yang memiliki link" atau publikasikan Sheet ke web.',
      )
    }
    if (response.status === 404) {
      throw new Error('File Google Sheets tidak ditemukan. Periksa kembali URL-nya.')
    }
    throw new Error(
      `Google Sheets mengembalikan respons ${response.status}. Coba beberapa saat lagi.`,
    )
  }

  const text = await response.text()
  if (!text.trim()) {
    throw new Error('Google Sheets mengembalikan respons kosong.')
  }
  return parseSheetCsv(text)
}

function userFacingError(error: unknown): string {
  if (error instanceof SheetParseError) return error.message
  if (error instanceof DOMException && error.name === 'AbortError') {
    return 'Permintaan melewati batas waktu. Periksa koneksi lalu coba lagi.'
  }
  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return 'Permintaan dibatalkan.'
    }
    if (
      error instanceof TypeError ||
      /failed to fetch|networkerror|load failed|cors/i.test(error.message)
    ) {
      return 'Gagal terhubung ke sumber data. Pastikan URL CSV dapat diakses publik dan koneksi internet stabil (kemungkinan diblokir kebijakan CORS).'
    }
    return error.message
  }
  return 'Terjadi kesalahan yang tidak dikenali saat memuat data.'
}

export function useSheetData() {
  const [sourceUrl] = useState<string>(() => readStoredSource())
  const [state, setState] = useState<SheetDataState>(() => {
    const initialUrl = readStoredSource()
    if (!initialUrl) return demoState()
    return {
      activities: [],
      parsed: null,
      sourceUrl: initialUrl,
      mode: 'live',
      phase: 'loading',
      error: null,
      updatedAt: null,
    }
  })
  const abortRef = useRef<AbortController | null>(null)
  const requestIdRef = useRef(0)

  const loadSource = useCallback(async (url: string, isRefresh = false) => {
    if (!url) {
      abortRef.current?.abort()
      requestIdRef.current += 1
      setState(demoState())
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    requestIdRef.current += 1
    const requestId = requestIdRef.current
    const timeout = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

    setState((previous) => {
      const hasData = previous.activities.length > 0 && previous.sourceUrl === url
      return {
        ...previous,
        mode: 'live',
        sourceUrl: url,
        phase: isRefresh && hasData ? 'refreshing' : 'loading',
        error: null,
        activities: hasData ? previous.activities : [],
        parsed: hasData ? previous.parsed : null,
      }
    })

    try {
      const parsed = await fetchAndParse(url, controller.signal)
      if (requestIdRef.current !== requestId) return
      setState({
        activities: parsed.activities,
        parsed,
        sourceUrl: url,
        mode: 'live',
        phase: 'success',
        error: null,
        updatedAt: Date.now(),
      })
    } catch (error) {
      if (requestIdRef.current !== requestId) return
      if (controller.signal.aborted && error instanceof DOMException && error.name === 'AbortError') {
        // A newer request or component unmount superseded this one.
        if (requestIdRef.current !== requestId) return
      }
      setState((previous) => {
        const canKeepData =
          previous.sourceUrl === url &&
          previous.activities.length > 0 &&
          previous.parsed !== null
        return {
          ...previous,
          mode: 'live',
          sourceUrl: url,
          phase: canKeepData ? 'success' : 'error',
          error: userFacingError(error),
          updatedAt: previous.updatedAt,
        }
      })
    } finally {
      window.clearTimeout(timeout)
    }
  }, [])

  useEffect(() => {
    if (!sourceUrl) {
      setState(demoState())
      return
    }
    void loadSource(sourceUrl)
  }, [loadSource, sourceUrl])

  useEffect(() => {
    if (!sourceUrl) return
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadSource(sourceUrl, true)
      }
    }, AUTO_REFRESH_MS)
    return () => window.clearInterval(interval)
  }, [loadSource, sourceUrl])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  const refresh = useCallback(() => {
    if (!sourceUrl) {
      setState(demoState())
      return
    }
    void loadSource(sourceUrl, true)
  }, [loadSource, sourceUrl])

  const isBusy = state.phase === 'loading' || state.phase === 'refreshing'

  return {
    ...state,
    isBusy,
    sourceUrl,
    refresh,
  }
}
