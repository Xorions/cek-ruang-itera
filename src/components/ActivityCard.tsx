import {
  ArrowRight,
  Buildings,
  Clock,
  DoorOpen,
  Info,
  Leaf,
  MapPin,
  UserCircle,
  UsersThree,
} from '@phosphor-icons/react'
import type { Activity, LocationCategory } from '../types'
import {
  displayValue,
  getCategoryLabel,
} from '../lib/activity'
import { formatIsoShort, formatTimeRange } from '../lib/dates'
import { StatusBadge } from './StatusBadge'

interface ActivityCardProps {
  activity: Activity
}

const CATEGORY_STYLES: Record<LocationCategory, string> = {
  aula: 'bg-lime-soft text-brand-strong',
  kelas: 'bg-info-soft text-info',
  labtek: 'bg-info-soft text-info',
  outdoor: 'bg-info-soft text-info',
  other: 'bg-canvas text-muted',
}

function CategoryIcon({ category }: { category: LocationCategory }) {
  const iconProps = { size: 12, weight: 'bold' as const, 'aria-hidden': true as const }
  if (category === 'aula') return <Buildings {...iconProps} />
  if (category === 'kelas') return <DoorOpen {...iconProps} />
  if (category === 'labtek') return <DoorOpen {...iconProps} />
  if (category === 'outdoor') return <Leaf {...iconProps} />
  return <MapPin {...iconProps} />
}

function MetaItem({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <span className="shrink-0 text-faint" aria-hidden="true">
        {icon}
      </span>
      <span className="shrink-0 text-faint">{label}</span>
      <span className="min-w-0 truncate font-semibold text-ink-soft">{children}</span>
    </span>
  )
}

export function ActivityCard({ activity }: ActivityCardProps) {
  const category = activity.categories[0] ?? 'other'
  const titleId = `activity-title-${activity.id}`
  const isMultiDay = activity.startDate !== activity.endDate

  return (
    <article
      className="surface-card overflow-hidden p-4 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-[0_18px_40px_-32px_rgba(19,32,25,0.35)] sm:p-5"
      aria-labelledby={titleId}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
        <div className="flex flex-row items-start justify-between gap-3 sm:w-[106px] sm:shrink-0 sm:flex-col sm:border-r sm:border-line sm:pr-4">
          <div className="flex items-center gap-2 sm:block">
            <span className="flex items-center gap-1.5 font-mono text-[15px] font-bold leading-5 tracking-[-0.03em] text-ink sm:text-base">
              <Clock size={13} className="text-faint sm:hidden" aria-hidden="true" />
              {activity.startTimeLabel || '—'}
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.12em] text-faint sm:my-0.5 sm:block">
              sampai
            </span>
            <span className="font-mono text-[12px] font-semibold leading-5 text-muted sm:text-[13px]">
              {activity.endTimeLabel || 'selesai'}
            </span>
          </div>
          <span
            className={`mt-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] sm:mt-2 ${
              CATEGORY_STYLES[category]
            }`}
          >
            <CategoryIcon category={category} />
            {getCategoryLabel(category)}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                {displayValue(activity.permitType, 'Peminjaman ruang')}
              </p>
              <h3
                id={titleId}
                className="mt-1 text-[15px] font-extrabold leading-[1.35] tracking-[-0.025em] text-ink sm:text-base"
              >
                {displayValue(activity.title, 'Kegiatan tanpa judul')}
              </h3>
            </div>
            <StatusBadge
              status={
                activity.approval === 'approved'
                  ? 'occupied'
                  : activity.approval === 'pending'
                    ? 'pending'
                    : 'available'
              }
              approval={activity.approval}
              kind="approval"
              className="mt-0.5"
            />
          </div>

          <div className="mt-2 flex flex-col gap-1.5 text-[11px] leading-5 sm:flex-row sm:flex-wrap sm:gap-x-4">
            <MetaItem icon={<UsersThree size={13} />} label="Oleh">
              {displayValue(activity.organizer)}
            </MetaItem>
            <MetaItem icon={<UserCircle size={13} />} label="PIC">
              {displayValue(activity.personInCharge)}
            </MetaItem>
            <MetaItem icon={<UsersThree size={13} />} label="Peserta">
              {displayValue(activity.participants)}
            </MetaItem>
          </div>

          <div className="mt-3 flex flex-col gap-2 rounded-xl border border-line/80 bg-paper/80 px-3 py-2.5 text-[11px] leading-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
            <div className="flex min-w-0 items-start gap-1.5">
              <MapPin size={14} className="mt-0.5 shrink-0 text-faint" aria-hidden="true" />
              <div className="min-w-0">
                <span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-faint">
                  Lokasi diajukan
                </span>
                <span className="block break-words font-semibold text-ink-soft">
                  {displayValue(activity.location, 'Tidak dicantumkan')}
                </span>
              </div>
            </div>
            <ArrowRight
              size={13}
              className="hidden shrink-0 text-line-strong sm:block"
              aria-hidden="true"
            />
            <div className="flex min-w-0 items-start gap-1.5">
              <DoorOpen
                size={14}
                className="mt-0.5 shrink-0 text-faint"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-faint">
                  Ruangan disetujui
                </span>
                <span
                  className={`block break-words font-semibold ${
                    activity.approvedRoom ? 'text-brand' : 'text-muted'
                  }`}
                >
                  {displayValue(
                    activity.approvedRoom,
                    activity.approval === 'rejected' ? 'Tidak disetujui' : 'Belum ditentukan',
                  )}
                </span>
              </div>
            </div>
          </div>

          {activity.notes ? (
            <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5">
              <Info size={14} weight="bold" className="mt-0.5 shrink-0 text-sky-700" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#9a6b12]">
                  <span className="text-sky-900">Catatan Sarpras</span>
                </p>
                <p className="mt-0.5 whitespace-pre-line break-words text-[11px] leading-5 text-sky-900">
                  {activity.notes}
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-line/75 pt-2.5 text-[9.5px] font-semibold text-faint">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-line-strong" aria-hidden="true" />
              Google Sheet · baris{' '}
              <span className="font-mono text-[10px] text-muted">#{activity.rowNumber}</span>
            </span>
            {isMultiDay ? (
              <span>
                {formatIsoShort(activity.startDate)} – {formatIsoShort(activity.endDate)}
              </span>
            ) : (
              <span className="sr-only">
                Tanggal kegiatan {formatIsoShort(activity.startDate)}
              </span>
            )}
            <span className="hidden sm:inline">
              {formatTimeRange(activity.startTimeLabel, activity.endTimeLabel)}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}
