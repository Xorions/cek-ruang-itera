import type { AvailabilityStatus, ApprovalStatus } from '../types'

interface StatusBadgeProps {
  status: AvailabilityStatus
  kind?: 'availability' | 'approval'
  approval?: ApprovalStatus
  className?: string
}

const TONE_CLASSES: Record<AvailabilityStatus, { wrap: string; dot: string }> = {
  available: {
    wrap: 'border-[#bae6f5] bg-success-soft text-success',
    dot: 'bg-success',
  },
  pending: {
    wrap: 'border-[#efd9a2] bg-warning-soft text-warning',
    dot: 'bg-[#c78414]',
  },
  occupied: {
    wrap: 'border-[#f0c6c0] bg-danger-soft text-danger',
    dot: 'bg-danger',
  },
}

function getLabel(
  kind: 'availability' | 'approval',
  status: AvailabilityStatus,
  approval?: ApprovalStatus,
): string {
  if (kind === 'approval') {
    if (approval === 'approved') return 'Disetujui · terisi'
    if (approval === 'rejected') return 'Tidak disetujui'
    return 'Menunggu ACC'
  }
  if (status === 'occupied') return 'Terisi'
  if (status === 'pending') return 'Menunggu ACC'
  return 'Tersedia'
}

export function StatusBadge({
  status,
  kind = 'availability',
  approval,
  className = '',
}: StatusBadgeProps) {
  const rejected = kind === 'approval' && approval === 'rejected'
  const tone = rejected
    ? {
        wrap: 'border-line-strong bg-[#f1f5f9] text-muted',
        dot: 'bg-faint',
      }
    : TONE_CLASSES[status]
  const label = getLabel(kind, status, approval)

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold leading-4 tracking-[-0.01em] ${tone.wrap} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
      {label}
    </span>
  )
}
