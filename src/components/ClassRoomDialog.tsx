import { useEffect, useMemo, useState } from 'react'
import {
  CaretLeft,
  CaretRight,
  CheckCircle,
  Clock,
  ClockCountdown,
  DoorOpen,
  Info,
  MagnifyingGlass,
  MapPin,
  UsersThree,
  XCircle,
} from '@phosphor-icons/react'
import type { Activity, AvailabilityStatus, ClassroomBuilding } from '../types'
import {
  addDaysIso,
  formatIsoLong,
  formatIsoShort,
  relativeDayLabel,
  todayJakarta,
} from '../lib/dates'
import {
  getAvailabilityForQuery,
  getActivitiesForBuilding,
  getRoomGroupsForBuilding,
  normalizeText,
} from '../lib/activity'
import { Dialog } from './Dialog'
import { StatusBadge } from './StatusBadge'

interface ClassRoomDialogProps {
  open: boolean
  date: string
  building: ClassroomBuilding
  activities: Activity[]
  onClose: () => void
  onDateChange: (date: string) => void
  onBuildingChange: (building: ClassroomBuilding) => void
}

const STATUS_COPY: Record<
  AvailabilityStatus,
  { label: string; description: string; tone: string; iconTone: string }
> = {
  occupied: {
    label: 'Terisi',
    description: 'Ada pengajuan yang sudah disetujui Sarpras pada tanggal ini.',
    tone: 'border-[#f0c6c0] bg-danger-soft',
    iconTone: 'bg-white text-danger',
  },
  pending: {
    label: 'Menunggu ACC',
    description: 'Ada pengajuan, tetapi persetujuan Sarpras belum final.',
    tone: 'border-[#efd9a2] bg-warning-soft',
    iconTone: 'bg-white text-[#b57208]',
  },
  available: {
    label: 'Tidak ada pengajuan',
    description: 'Tidak ada pengajuan aktif yang tercatat untuk ruang ini.',
    tone: 'border-[#bae6f5] bg-success-soft',
    iconTone: 'bg-white text-success',
  },
}

function StatusIcon({ status }: { status: AvailabilityStatus }) {
  if (status === 'occupied') return <XCircle size={22} weight="fill" aria-hidden="true" />
  if (status === 'pending') return <ClockCountdown size={22} weight="bold" aria-hidden="true" />
  return <CheckCircle size={22} weight="fill" aria-hidden="true" />
}

function CompactActivity({ activity }: { activity: Activity }) {
  return (
    <div className="flex items-start justify-between gap-3 border-t border-line/80 px-3 py-2.5 first:border-t-0">
      <div className="min-w-0">
        <p className="line-clamp-2 text-[11px] font-bold leading-4 text-ink">
          {activity.title || 'Kegiatan tanpa judul'}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9.5px] text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock size={10} aria-hidden="true" />
            {activity.startTimeLabel || '—'}–{activity.endTimeLabel || '—'}
          </span>
          <span className="text-line-strong" aria-hidden="true">
            •
          </span>
          <span className="truncate">{activity.organizer || 'Tanpa penyelenggara'}</span>
        </p>
      </div>
      <span className="shrink-0 font-mono text-[9px] text-faint">#{activity.rowNumber}</span>
    </div>
  )
}

export function ClassRoomDialog({
  open,
  date,
  building,
  activities,
  onClose,
  onDateChange,
  onBuildingChange,
}: ClassRoomDialogProps) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  const groupData = useMemo(
    () => ({
      GK1: getRoomGroupsForBuilding(activities, 'GK1'),
      GK2: getRoomGroupsForBuilding(activities, 'GK2'),
      E: getRoomGroupsForBuilding(activities, 'E'),
      F: getRoomGroupsForBuilding(activities, 'F'),
      Labtek: getRoomGroupsForBuilding(activities, 'Labtek'),
      Outdoor: getRoomGroupsForBuilding(activities, 'Outdoor'),
    }),
    [activities],
  )
  const groups = groupData[building]
  const scopedActivities = useMemo(() => getActivitiesForBuilding(activities, building), [activities, building])
  const buildingLabel = building === 'E' || building === 'F'
    ? `Gedung ${building}`
    : building === 'Outdoor'
      ? 'Pelataran & Outdoor'
      : building
  const today = todayJakarta()
  const dateLabel = formatIsoLong(date)

  const normalizedQuery = normalizeText(query)
  const buildingOnly = /^(?:gedung\s+)?gk\s*[12]$/.test(normalizedQuery)
  const numericRoom = /^\d{2,4}$/.test(normalizedQuery)
  const effectiveQuery = numericRoom ? `${building} ${normalizedQuery}` : query.trim()
  const hasSpecificQuery = query.trim().length > 0 && !buildingOnly
  const result = useMemo(
    () =>
      hasSpecificQuery
        ? getAvailabilityForQuery(scopedActivities, effectiveQuery)
        : null,
    [scopedActivities, effectiveQuery, hasSpecificQuery],
  )

  const resultStatus = result?.status ?? 'available'
  const resultCopy = STATUS_COPY[resultStatus]

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Cek Ruangan & Area ITERA"
      eyebrow="Ruang kelas & lab"
      description="Cari ruang berdasarkan data pengajuan pada tanggal yang dipilih."
    >
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-faint">
              Tanggal
            </span>
            <div className="flex min-h-12 items-center gap-1 rounded-xl border border-line bg-paper p-1 focus-within:border-brand focus-within:bg-white">
              <button
                type="button"
                onClick={() => onDateChange(addDaysIso(date, -1))}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-white hover:text-ink"
                aria-label="Tanggal sebelumnya"
              >
                <CaretLeft size={16} weight="bold" aria-hidden="true" />
              </button>
              <label
                htmlFor="class-date"
                className="relative flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center rounded-lg px-2 py-1 text-center hover:bg-white/70"
              >
                <span className="truncate text-xs font-bold text-ink">{dateLabel}</span>
                <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-faint">
                  {relativeDayLabel(date) || formatIsoShort(date)}
                </span>
                <input
                  id="class-date"
                  type="date"
                  value={date}
                  onChange={(event) => {
                    if (event.target.value) onDateChange(event.target.value)
                  }}
                  className="absolute inset-0 h-full w-full opacity-0"
                  aria-label={`Pilih tanggal. Saat ini ${dateLabel}`}
                />
              </label>
              <button
                type="button"
                onClick={() => onDateChange(addDaysIso(date, 1))}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-white hover:text-ink"
                aria-label="Tanggal berikutnya"
              >
                <CaretRight size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDateChange(today)}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line bg-white px-4 text-xs font-bold text-brand transition hover:border-brand/30 hover:bg-brand-soft"
          >
            Hari ini
          </button>
        </div>

        <div>
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-faint">
              Ruangan & area
          </span>
          <div
            className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-paper p-1 sm:grid-cols-3 lg:grid-cols-6"
            role="group"
            aria-label="Pilih gedung"
          >
            {(['GK1', 'GK2', 'E', 'F', 'Labtek', 'Outdoor'] as const).map((option) => {
              const selected = option === building
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onBuildingChange(option)
                    setQuery('')
                  }}
                  className={`min-h-10 rounded-lg text-xs font-extrabold transition ${
                    selected
                      ? 'bg-white text-brand shadow-sm ring-1 ring-line'
                      : 'text-muted hover:bg-white/60 hover:text-ink'
                  }`}
                >
                  {option === 'E' || option === 'F' ? `Gedung ${option}` : option === 'Outdoor' ? 'Pelataran & Outdoor' : option}
                  <span className="ml-1.5 text-[9px] font-bold text-faint">
                    {groupData[option].length} ruang
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="class-room-query"
            className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-faint"
          >
            Nama atau nomor ruang
          </label>
          <div className="relative">
            <MagnifyingGlass
              size={17}
              weight="bold"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint"
              aria-hidden="true"
            />
            <input
              id="class-room-query"
              data-autofocus="true"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Contoh: ${building}-406`}
              className="min-h-12 w-full rounded-xl border border-line bg-paper py-3 pl-10 pr-3 text-sm font-semibold uppercase text-ink outline-none transition placeholder:normal-case placeholder:font-normal placeholder:text-faint focus:border-brand focus:bg-white focus:shadow-[0_0_0_3px_rgba(2,132,199,0.12)]"
              autoComplete="off"
            />
          </div>
          <p className="mt-1.5 text-[10px] leading-4 text-faint">
            Ketik nomor saja untuk mencari di gedung {building}, misalnya “406”.
          </p>
        </div>

        {hasSpecificQuery && result ? (
          <section aria-label={`Status ruang ${query}`}>
            <div className={`rounded-2xl border p-4 ${resultCopy.tone}`}>
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm ${resultCopy.iconTone}`}
                >
                  <StatusIcon status={resultStatus} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold tracking-[-0.025em] text-ink">
                      {resultCopy.label}
                    </h3>
                    <span className="rounded-full bg-white/70 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-soft ring-1 ring-white">
                      {query.trim().toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-5 text-muted">
                    {result.matches.length > 0
                      ? `${result.matches.length} pengajuan ditemukan pada ${formatIsoShort(date)}. ${resultCopy.description}`
                      : `${resultCopy.description} Konfirmasi tetap diperlukan untuk jadwal kuliah rutin.`}
                  </p>
                </div>
              </div>

              {result.matches.length > 0 ? (
                <div className="mt-3 overflow-hidden rounded-xl border border-white/80 bg-white/70">
                  <div className="flex items-center justify-between border-b border-line/70 bg-white/60 px-3 py-2">
                    <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-faint">
                      Pengajuan terkait
                    </span>
                    <StatusBadge
                      status={resultStatus}
                      kind="approval"
                      approval={
                        result.approved.length > 0
                          ? 'approved'
                          : result.pending.length > 0
                            ? 'pending'
                            : 'rejected'
                      }
                    />
                  </div>
                  {result.matches.map((activity) => (
                    <CompactActivity key={activity.id} activity={activity} />
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ) : (
          <section aria-labelledby="room-list-title">
            <div className="mb-2.5 flex items-end justify-between gap-3">
              <div>
                <h3 id="room-list-title" className="text-xs font-bold text-ink">
                  Ruang yang muncul dalam pengajuan
                </h3>
                <p className="mt-0.5 text-[10px] text-faint">
                  {buildingLabel} · {formatIsoShort(date)}
                </p>
              </div>
              <span className="rounded-full bg-canvas px-2.5 py-1 text-[9px] font-bold text-muted">
                {groups.length} ruang
              </span>
            </div>

            {groups.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {groups.map((group) => {
                  const copy = STATUS_COPY[group.status]
                  return (
                    <button
                      key={`${building}-${group.label}-${group.activities.map((activity) => activity.rowNumber).join('-') || 'empty'}`}
                      type="button"
                      onClick={() => setQuery(group.label)}
                      className="group flex min-h-[86px] flex-col rounded-xl border border-line bg-paper p-3 text-left transition hover:border-line-strong hover:bg-white hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[12px] font-bold tracking-[-0.03em] text-ink">
                          {group.label}
                        </span>
                        <StatusBadge status={group.status} />
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-[10px] font-medium text-muted">
                        {group.activities[0]?.title || 'Pengajuan ruang'}
                      </p>
                      <p className="mt-auto pt-1.5 text-[9px] font-semibold text-faint">
                        {copy.label} · {group.activities.length} pengajuan
                      </p>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-paper px-5 py-9 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-faint">
                  <DoorOpen size={20} aria-hidden="true" />
                </span>
                <p className="mt-2.5 text-xs font-bold text-ink">
                  {`Tidak ada pengajuan di ${buildingLabel} pada tanggal ini`}
                </p>
                <p className="mt-1 max-w-sm text-[10px] leading-4 text-muted">
                  Ketik nomor ruang untuk mengecek. Tidak adanya hasil bukan jaminan ruang
                  kosong karena jadwal kuliah rutin tidak tercatat di data perizinan.
                </p>
              </div>
            )}
          </section>
        )}

        <div className="flex items-start gap-2 rounded-xl border border-line bg-canvas/80 px-3.5 py-3 text-[10px] leading-5 text-muted">
          <Info size={15} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
          <p>
            Status dihitung dari pengajuan yang disetujui atau menunggu ACC. Jadwal kuliah
            rutin dan penggunaan internal tanpa pengajuan tidak termasuk. Selalu konfirmasi
            ke Sarpras sebelum memakai ruang.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-4 text-[10px] font-semibold text-faint">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={12} aria-hidden="true" />
            {formatIsoLong(date)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UsersThree size={12} aria-hidden="true" />
            Data perizinan Sarpras
          </span>
        </div>
      </div>
    </Dialog>
  )
}
