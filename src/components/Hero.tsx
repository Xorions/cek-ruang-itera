import type { FormEvent } from 'react'
import {
  ArrowRight,
  CalendarBlank,
  ClockCountdown,
  Database,
  DoorOpen,
  MagnifyingGlass,
  MapPin,
  Sparkle,
  X,
} from '@phosphor-icons/react'
import type { SheetDataState, SmartQueryResult } from '../types'
import {
  formatIsoCompact,
  formatNumber,
  formatWibTime,
  relativeDayLabel,
} from '../lib/dates'

interface HeroProps {
  selectedDate: string
  dateActivitiesCount: number
  pendingCount: number
  availableHalls: number
  totalHalls: number
  mode: SheetDataState['mode']
  rowCount: number
  updatedAt: number | null
  searchValue: string
  interpretation: SmartQueryResult | null
  onSearchChange: (value: string) => void
  onSearchSubmit: () => void
  onClearSearch: () => void
  onQuickSearch: (value: string) => void
}

const QUICK_SEARCHES = [
  { label: 'Aula hari ini', query: 'aula hari ini' },
  { label: 'Aula besok', query: 'aula besok' },
  { label: 'Kelas GK2 hari ini', query: 'kelas gk2 hari ini' },
]

function categoryLabel(category: SmartQueryResult['category']): string | null {
  if (category === 'aula') return 'Aula'
  if (category === 'kelas') return 'Ruang kelas'
  if (category === 'labtek') return 'Labtek / Studio / Lab'
  if (category === 'outdoor') return 'Outdoor'
  if (category === 'all') return 'Semua lokasi'
  return null
}

export function Hero({
  selectedDate,
  dateActivitiesCount,
  pendingCount,
  availableHalls,
  totalHalls,
  mode,
  rowCount,
  updatedAt,
  searchValue,
  interpretation,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  onQuickSearch,
}: HeroProps) {
  const availabilityPercent = totalHalls > 0 ? (availableHalls / totalHalls) * 100 : 0
  const relativeLabel = relativeDayLabel(selectedDate)
  const interpretationCategory = interpretation
    ? categoryLabel(interpretation.category)
    : null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearchSubmit()
  }

  return (
    <section className="pt-4 pb-5 sm:pt-6 sm:pb-7" aria-labelledby="hero-title">
      <div className="hero-shell px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10 xl:px-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center lg:gap-12">
          <div className="animate-fade-up">
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    mode === 'demo' ? 'bg-lime' : 'animate-soft-pulse bg-lime'
                  }`}
                  aria-hidden="true"
                />
                {mode === 'demo' ? 'Mode contoh' : 'Data perizinan Sarpras'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/45">
                <MapPin size={13} weight="bold" aria-hidden="true" />
                Institut Teknologi Sumatera
              </span>
            </div>

            <h1
              id="hero-title"
              className="max-w-[13ch] text-[clamp(2.45rem,8.8vw,4.55rem)] font-extrabold leading-[0.97] tracking-[-0.06em] text-white"
            >
              Ruang kosong,
              <span className="mt-1 block text-lime">langsung tahu.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-6 text-white/62 sm:text-[15px] sm:leading-7">
              Cek ketersediaan aula dan ruang kelas ITERA langsung dari data perizinan
              Sarpras. Cukup tulis kebutuhanmu dengan kalimat biasa.
            </p>
          </div>

          <aside className="hidden animate-fade-up delay-100 lg:block" aria-label="Ringkasan ketersediaan">
            <div className="glass-panel rounded-[1.35rem] p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-white/50">
                  Ringkasan
                </p>
                <span className="rounded-full bg-white/[0.08] px-2.5 py-1 text-[10px] font-bold text-white/75">
                  {relativeLabel || formatIsoCompact(selectedDate)}
                </span>
              </div>

              <div className="mt-5 flex items-center gap-5">
                <div
                  className="relative h-[92px] w-[92px] shrink-0 rounded-full p-[6px]"
                  style={{
                    background: `conic-gradient(var(--color-lime) ${availabilityPercent}%, rgba(255,255,255,0.1) 0)`,
                  }}
                  aria-hidden="true"
                >
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#0d1117]">
                    <span className="text-[28px] font-extrabold leading-none tracking-[-0.05em] text-white">
                      {availableHalls}
                      <span className="text-sm font-semibold text-white/35">/{totalHalls}</span>
                    </span>
                    <span className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.13em] text-white/42">
                      tersedia
                    </span>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-xl font-bold leading-tight tracking-[-0.03em] text-white">
                    Aula utama
                  </p>
                  <p className="mt-1 text-xs leading-5 text-white/50">
                    {availableHalls > 0
                      ? `${availableHalls} dari ${totalHalls} aula masih bisa dipakai.`
                      : 'Semua aula utama sudah terisi pada tanggal ini.'}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-white/52">
                    <CalendarBlank size={14} aria-hidden="true" />
                    Kegiatan aktif
                  </span>
                  <span className="font-bold text-white/85">
                    {formatNumber(dateActivitiesCount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-white/52">
                    <ClockCountdown size={14} aria-hidden="true" />
                    Menunggu ACC
                  </span>
                  <span className="font-bold text-[#f3d792]">
                    {formatNumber(pendingCount)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-7 animate-fade-up delay-100 sm:mt-8">
          <form onSubmit={handleSubmit} role="search" aria-label="Pencarian jadwal ruang">
            <div className="smart-search">
              <MagnifyingGlass
                size={20}
                weight="bold"
                className="shrink-0 text-brand"
                aria-hidden="true"
              />
              <label htmlFor="smart-search" className="sr-only">
                Cari ruang dengan tanggal, kategori, atau nama kegiatan
              </label>
              <input
                id="smart-search"
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Coba: besok aula e"
                autoComplete="off"
                enterKeyHint="search"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm font-medium text-ink outline-none placeholder:text-faint sm:text-[15px]"
              />
              {searchValue ? (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Bersihkan pencarian"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-faint transition hover:bg-canvas hover:text-ink"
                >
                  <X size={16} weight="bold" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="submit"
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-brand-dark px-4 text-sm font-bold text-white transition hover:bg-brand-strong sm:px-5"
              >
                Cari
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </form>

          <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/38">
              <Sparkle size={13} weight="fill" aria-hidden="true" />
              Coba cepat
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_SEARCHES.map((item) => (
                <button
                  key={item.query}
                  type="button"
                  onClick={() => onQuickSearch(item.query)}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.055] px-3 text-[11px] font-semibold text-white/72 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {interpretation &&
          (interpretation.matchedDateText ||
            interpretation.category ||
            interpretation.keyword) ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-white/58">
              <span className="font-semibold text-white/40">Dipahami sebagai</span>
              {interpretation.date ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 font-semibold text-white/75">
                  <CalendarBlank size={12} weight="bold" aria-hidden="true" />
                  {formatIsoCompact(interpretation.date)}
                </span>
              ) : null}
              {interpretationCategory ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 font-semibold text-white/75">
                  <DoorOpen size={12} weight="bold" aria-hidden="true" />
                  {interpretationCategory}
                </span>
              ) : null}
              {interpretation.keyword ? (
                <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 font-semibold text-white/75">
                  “{interpretation.keyword}”
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex animate-fade-up flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-[11px] font-medium text-white/46 delay-200 sm:mt-7">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden="true" />
            Terakhir diperbarui:{' '}
            <strong className="font-bold text-white/72">{formatWibTime(updatedAt)}</strong>
          </span>
          <span className="hidden h-3 w-px bg-white/15 sm:block" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5">
            <Database size={13} aria-hidden="true" />
            {formatNumber(rowCount)} baris data
          </span>
          <span className="hidden h-3 w-px bg-white/15 sm:block" aria-hidden="true" />
          <span>
            {mode === 'demo' ? 'Data ilustrasi' : 'Sinkron otomatis tiap 5 menit'}
          </span>
          <span className="ml-auto hidden items-center gap-1.5 text-white/32 lg:inline-flex">
            Sumber: Google Sheets
          </span>
        </div>
      </div>
    </section>
  )
}
