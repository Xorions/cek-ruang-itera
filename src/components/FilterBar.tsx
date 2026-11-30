import {
  CalendarBlank,
  CaretDown,
  CaretLeft,
  CaretRight,
  MagnifyingGlass,
  X,
} from '@phosphor-icons/react'
import type { LocationFilter } from '../types'
import { CATEGORY_OPTIONS } from '../data/mainHalls'
import {
  addDaysIso,
  formatIsoCompact,
  relativeDayLabel,
  todayJakarta,
} from '../lib/dates'

interface FilterBarProps {
  selectedDate: string
  category: LocationFilter
  keyword: string
  onDateChange: (date: string) => void
  onCategoryChange: (category: LocationFilter) => void
  onKeywordChange: (keyword: string) => void
  onReset: () => void
}

export function FilterBar({
  selectedDate,
  category,
  keyword,
  onDateChange,
  onCategoryChange,
  onKeywordChange,
  onReset,
}: FilterBarProps) {
  const today = todayJakarta()
  const relative = relativeDayLabel(selectedDate, today)
  const isFiltered =
    selectedDate !== today || category !== 'all' || keyword.trim().length > 0

  return (
    <div className="surface-card p-3.5 sm:p-4" aria-label="Filter jadwal">
      <div className="grid gap-3 lg:grid-cols-[minmax(260px,1.25fr)_minmax(170px,0.8fr)_minmax(230px,1.15fr)_auto] lg:items-end">
        <div>
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-faint">
            Tanggal
          </span>
          <div className="flex min-h-[46px] items-center gap-0.5 rounded-xl border border-line bg-paper p-1 transition focus-within:border-brand focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(2,132,199,0.12)]">
            <button
              type="button"
              onClick={() => onDateChange(addDaysIso(selectedDate, -1))}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-white hover:text-ink disabled:opacity-40"
              aria-label="Tanggal sebelumnya"
            >
              <CaretLeft size={15} weight="bold" aria-hidden="true" />
            </button>
            <label
              htmlFor="filter-date"
              className="relative flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-1.5 py-1 text-center transition hover:bg-white/70"
            >
              <CalendarBlank
                size={16}
                weight="bold"
                className="hidden shrink-0 text-brand sm:block"
                aria-hidden="true"
              />
              <span className="truncate text-[13px] font-bold tracking-[-0.015em] text-ink">
                {formatIsoCompact(selectedDate)}
              </span>
              {relative ? (
                <span className="hidden shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-brand md:inline-block">
                  {relative}
                </span>
              ) : null}
              <input
                id="filter-date"
                type="date"
                value={selectedDate}
                onChange={(event) => {
                  if (event.target.value) onDateChange(event.target.value)
                }}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label={`Pilih tanggal. Saat ini ${formatIsoCompact(selectedDate)}`}
              />
            </label>
            <button
              type="button"
              onClick={() => onDateChange(addDaysIso(selectedDate, 1))}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-white hover:text-ink disabled:opacity-40"
              aria-label="Tanggal berikutnya"
            >
              <CaretRight size={15} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-faint"
          >
            Kategori lokasi
          </label>
          <div className="relative">
            <select
              id="filter-category"
              value={category}
              onChange={(event) => onCategoryChange(event.target.value as LocationFilter)}
              className="filter-control w-full appearance-none pr-9"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <CaretDown
              size={14}
              weight="bold"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-keyword"
            className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-faint"
          >
            Cari teks bebas
          </label>
          <div className="relative">
            <MagnifyingGlass
              size={16}
              weight="bold"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
              aria-hidden="true"
            />
            <input
              id="filter-keyword"
              type="search"
              value={keyword}
              onChange={(event) => onKeywordChange(event.target.value)}
              placeholder="Gedung, ruang, atau nama ormawa"
              className="filter-control w-full pl-9 pr-9 placeholder:text-faint"
              autoComplete="off"
            />
            {keyword ? (
              <button
                type="button"
                onClick={() => onKeywordChange('')}
                aria-label="Hapus kata kunci"
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-faint transition hover:bg-canvas hover:text-ink"
              >
                <X size={14} weight="bold" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onDateChange(today)}
            className={`inline-flex min-h-[46px] flex-1 items-center justify-center rounded-xl border px-3 text-xs font-bold transition lg:flex-none ${
              selectedDate === today
                ? 'border-line bg-paper text-muted'
                : 'border-brand/20 bg-brand-soft text-brand hover:bg-[#c5f2ff]'
            }`}
          >
            Hari ini
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={!isFiltered}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-xl border border-line bg-paper px-3 text-xs font-bold text-muted transition hover:border-line-strong hover:bg-white hover:text-ink disabled:cursor-default disabled:opacity-40 lg:flex-none"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}
