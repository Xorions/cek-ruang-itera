import { ArrowsClockwise, WarningCircle } from '@phosphor-icons/react'
import type { SheetDataState } from '../types'
import { formatWibTime } from '../lib/dates'

interface HeaderProps {
  mode: SheetDataState['mode']
  phase: SheetDataState['phase']
  isBusy: boolean
  updatedAt: number | null
  onRefresh: () => void
}

function LogoMark() {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-brand-dark text-lime shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="h-[22px] w-[22px]"
        aria-hidden="true"
      >
        <path
          d="M6.5 25V8.25A1.75 1.75 0 0 1 8.25 6.5H17a5.5 5.5 0 0 1 5.5 5.5v13"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M6.5 25h19M12 25v-7.5h6V25"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22.5" cy="10" r="2.25" fill="currentColor" />
      </svg>
    </span>
  )
}

function SourcePill({
  mode,
  phase,
  updatedAt,
}: Pick<HeaderProps, 'mode' | 'phase' | 'updatedAt'>) {
  const isError = phase === 'error' || (phase === 'success' && mode === 'live' && updatedAt === null)
  const label = mode === 'demo' ? 'Data contoh' : isError ? 'Sumber bermasalah' : 'Live sheet'
  const tone =
    mode === 'demo'
      ? 'border-[#e6d8ab] bg-[#fff9e9] text-[#7d5b13]'
      : isError
        ? 'border-[#efc6bf] bg-danger-soft text-danger'
        : 'border-[#bae6f5] bg-success-soft text-success'
  const dot =
    mode === 'demo' ? 'bg-[#b68522]' : isError ? 'bg-danger' : 'bg-success'

  return (
    <span
      title={`Terakhir diperbarui: ${formatWibTime(updatedAt)}`}
      aria-label={`Status sumber data: ${label}`}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-2 text-[10px] font-bold sm:gap-2 sm:px-3 sm:text-[11px] ${tone}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {label}
    </span>
  )
}

export function Header({
  mode,
  phase,
  isBusy,
  updatedAt,
  onRefresh,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/85 bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-3 px-4 sm:h-[74px] sm:px-6 lg:px-8">
        <a
          href="#top"
          className="group flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-offset-4"
          aria-label="Ruang ITERA, kembali ke atas"
        >
          <LogoMark />
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-base">
              Ruang <span className="text-brand">ITERA</span>
            </span>
            <span className="mt-0.5 hidden text-[10px] font-semibold uppercase tracking-[0.12em] text-faint sm:block">
              Aula & ruang kelas
            </span>
          </span>
        </a>

        <nav
          className="ml-6 hidden items-center gap-1 lg:flex"
          aria-label="Navigasi utama"
        >
          <a
            href="#aula"
            className="rounded-lg px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white hover:text-ink"
          >
            Aula utama
          </a>
          <a
            href="#pengajuan"
            className="rounded-lg px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white hover:text-ink"
          >
            Pengajuan
          </a>
          <a
            href="#panduan"
            className="rounded-lg px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white hover:text-ink"
          >
            Cara baca
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {mode === 'demo' ? (
            <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#e6d8ab] bg-[#fff9e9] px-2.5 text-[10px] font-bold text-[#7d5b13] sm:hidden">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b68522]" aria-hidden="true" />
              Demo
            </span>
          ) : phase === 'error' ? (
            <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#efc6bf] bg-danger-soft px-2.5 text-[10px] font-bold text-danger sm:hidden">
              <WarningCircle size={13} aria-hidden="true" />
              Error
            </span>
          ) : null}

          <SourcePill
            mode={mode}
            phase={phase}
            updatedAt={updatedAt}
          />

          <button
            type="button"
            onClick={onRefresh}
            disabled={isBusy}
            aria-busy={isBusy}
            aria-label={isBusy ? 'Sedang memperbarui data' : 'Refresh data'}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-xs font-bold text-ink shadow-sm transition hover:border-line-strong hover:bg-white disabled:cursor-wait disabled:opacity-65 sm:min-h-11 sm:px-3.5 sm:text-sm"
          >
            <ArrowsClockwise
              size={16}
              weight="bold"
              aria-hidden="true"
              className={isBusy ? 'animate-spin' : ''}
            />
            <span className="hidden sm:inline">{isBusy ? 'Memuat…' : 'Refresh'}</span>
          </button>

        </div>
      </div>
      <div className="sr-only" aria-live="polite">
        {mode === 'demo'
          ? 'Aplikasi sedang memakai data contoh.'
          : `Sumber data live. Terakhir diperbarui ${formatWibTime(updatedAt)}.`}
      </div>
    </header>
  )
}
