import {
  Buildings,
  CheckCircle,
  Clock,
  DoorOpen,
} from '@phosphor-icons/react'
import type { RoomAvailability } from '../types'
import { formatTimeRange } from '../lib/dates'
import { activityDurationDays, displayValue, isRoutineActivity, sortByDurationThenTime } from '../lib/activity'
import { StatusBadge } from './StatusBadge'

interface HallCardProps {
  availability: RoomAvailability
}

const ACCENT_CLASS: Record<RoomAvailability['status'], string> = {
  occupied: 'bg-danger',
  pending: 'bg-[#c98a18]',
  available: 'bg-success',
}

export function HallCard({ availability }: HallCardProps) {
  const { room, status, primary, approved, pending } = availability
  const events = [...approved, ...pending].sort(sortByDurationThenTime)
  const visibleEvents = events.slice(0, 3)
  const additionalCount = Math.max(0, events.length - visibleEvents.length)

  return (
    <article
      className="surface-card group relative flex min-h-[254px] flex-col overflow-hidden p-4 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-float sm:p-5"
      aria-label={`${room.name}: ${status === 'occupied' ? 'terisi' : status === 'pending' ? 'menunggu ACC' : 'tersedia'}`}
    >
      <span
        className={`absolute inset-x-0 top-0 h-[3px] ${ACCENT_CLASS[status]}`}
        aria-hidden="true"
      />

      <div className="flex min-w-0 items-start gap-2.5">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-dark text-lime">
          <Buildings size={18} weight="bold" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-faint">
              Aula utama
            </p>
            <StatusBadge status={status} />
          </div>
          <h3 className="mt-1 text-[15px] font-extrabold leading-5 tracking-[-0.025em] text-ink">
            {room.name}
          </h3>
          <p className="mt-0.5 text-[10px] font-semibold text-faint">{room.building}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col border-t border-line pt-3.5">
        {visibleEvents.length > 0 ? (
          <div className="space-y-2">
            {visibleEvents.map((activity) => (
              <div key={activity.id} className="rounded-lg bg-paper/80 px-2.5 py-2">
                <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-faint">
                  <span className={`h-1.5 w-1.5 rounded-full ${activity.approval === 'approved' ? 'bg-danger' : 'bg-[#c98a18]'}`} aria-hidden="true" />
                  {activity.approval === 'approved' ? 'Disetujui' : 'Menunggu ACC'}
                  {isRoutineActivity(activity) ? (
                    <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[8px] normal-case tracking-normal text-slate-700">
                      Rutin · {activityDurationDays(activity)} hari
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 line-clamp-1 text-[11px] font-bold leading-4 text-ink">
                  {displayValue(activity.title, 'Kegiatan tanpa judul')}
                </p>
                <div className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-ink-soft">
                  <Clock size={11} className="shrink-0 text-faint" aria-hidden="true" />
                  {formatTimeRange(activity.startTimeLabel, activity.endTimeLabel)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#bae6f5] bg-success-soft/60 px-3 py-5 text-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-success shadow-sm">
              <CheckCircle size={19} weight="bold" aria-hidden="true" />
            </span>
            <p className="mt-2 text-xs font-bold text-success">Belum ada pengajuan aktif</p>
            <p className="mt-1 max-w-[28ch] text-[10px] leading-4 text-[#4f8569]">
              Aula ini tidak tercatat terisi pada tanggal yang dipilih.
            </p>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/80 pt-2.5 text-[9.5px] font-semibold text-faint">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          {primary ? (
            <>
              <DoorOpen size={12} aria-hidden="true" />
              <span className="truncate">
                Sheet · baris <span className="font-mono text-[10px]">#{primary.rowNumber}</span>
              </span>
            </>
          ) : (
            <span>Tanggal terpilih</span>
          )}
        </span>
        {additionalCount > 0 ? (
          <span
            className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[9px] font-bold text-brand"
          >
            +{additionalCount} lainnya
          </span>
        ) : null}
      </div>
    </article>
  )
}
