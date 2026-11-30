import { ArrowsClockwise, Info, WarningCircle } from '@phosphor-icons/react'
import type { SheetDataState } from '../types'
import { formatWibTime } from '../lib/dates'

interface DataBannerProps {
  mode: SheetDataState['mode']
  error: string | null
  hasData: boolean
  updatedAt: number | null
  onRetry: () => void
}

export function DataBanner({
  mode,
  error,
  hasData,
  updatedAt,
  onRetry,
}: DataBannerProps) {
  if (mode === 'demo') {
    return (
      <div
        className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#e8d8a8] bg-[#fff9e8] px-4 py-3.5 text-[#664a12] sm:flex-row sm:items-center sm:gap-4 sm:px-5"
        role="status"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning">
          <Info size={18} weight="bold" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">Mode contoh sedang aktif</p>
          <p className="mt-0.5 text-xs leading-5 text-[#866a30]">
            Kegiatan di halaman ini adalah ilustrasi, bukan jadwal kampus. Hubungkan
            Google Sheet untuk menampilkan data perizinan yang sebenarnya.
          </p>
        </div>
      </div>
    )
  }

  if (!error) return null

  return (
    <div
      className="mb-4 rounded-2xl border border-[#eec5bf] bg-[#fff4f2] px-4 py-3.5 text-[#7e2820] sm:px-5"
      role="alert"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fbe1dc] text-danger">
          <WarningCircle size={19} weight="bold" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">
            {hasData ? 'Pembaruan data gagal' : 'Sumber data belum bisa dibaca'}
          </p>
          <p className="mt-0.5 text-xs leading-5 text-[#9b4b43]">{error}</p>
          <p className="mt-1.5 text-[11px] font-medium text-[#a66a63]">
            {hasData
              ? `Masih menampilkan data terakhir dari ${formatWibTime(updatedAt)}.`
              : 'Sumber data resmi sedang tidak dapat dijangkau. Coba lagi beberapa saat.'}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#e2aaa2] bg-white px-3 text-xs font-bold text-[#8d332a] transition hover:bg-[#fff9f8]"
          >
            <ArrowsClockwise size={14} weight="bold" aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      </div>
    </div>
  )
}
