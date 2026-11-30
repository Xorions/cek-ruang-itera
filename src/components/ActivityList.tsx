import { MagnifyingGlass } from '@phosphor-icons/react'
import type { Activity } from '../types'
import { ActivityCard } from './ActivityCard'

interface ActivityListProps {
  activities: Activity[]
  totalCount: number
  hasFilters: boolean
  onReset: () => void
}

export function ActivityList({
  activities,
  totalCount,
  hasFilters,
  onReset,
}: ActivityListProps) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted" aria-live="polite">
          {hasFilters ? (
            <>
              Menampilkan{' '}
              <strong className="font-bold text-ink">{activities.length}</strong> dari{' '}
              {totalCount} pengajuan pada tanggal ini
            </>
          ) : (
            <>
              <strong className="font-bold text-ink">{activities.length}</strong> pengajuan
              tercatat
            </>
          )}
        </p>
        <p className="hidden text-[10px] font-semibold uppercase tracking-[0.12em] text-faint sm:block">
          Diurutkan berdasarkan jam mulai
        </p>
      </div>

      {activities.length > 0 ? (
        <div className="space-y-3">
          {activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
      ) : (
        <div className="surface-card flex flex-col items-center justify-center px-5 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-canvas text-faint">
            <MagnifyingGlass size={22} weight="bold" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-sm font-bold text-ink">Tidak ada pengajuan yang cocok</h3>
          <p className="mt-1 max-w-sm text-xs leading-5 text-muted">
            Coba ubah tanggal, pilih kategori lain, atau hapus kata kunci. Data yang
            berbeda mungkin muncul pada tanggal lain.
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={onReset}
              className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-brand-dark px-4 text-xs font-bold text-white transition hover:bg-brand-strong"
            >
              Reset semua filter
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
