import { ArrowRight, DoorOpen } from '@phosphor-icons/react'
import type { ClassroomBuilding } from '../types'

interface ClassCheckPanelProps {
  onOpen: (building: ClassroomBuilding) => void
  classActivityCount: number
}

export function ClassCheckPanel({ onOpen, classActivityCount }: ClassCheckPanelProps) {
  return (
    <section
      className="relative mt-4 overflow-hidden rounded-2xl border border-line bg-white px-4 py-4 sm:flex sm:items-center sm:justify-between sm:gap-5 sm:px-5"
      aria-labelledby="class-check-title"
    >
      <div
        className="soft-grid pointer-events-none absolute -right-8 -top-10 h-32 w-40 opacity-[0.6]"
        aria-hidden="true"
      />
      <div className="relative flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-soft text-brand">
          <DoorOpen size={19} weight="bold" aria-hidden="true" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3
              id="class-check-title"
              className="text-sm font-bold tracking-[-0.02em] text-ink"
            >
              Cari ruangan atau area kegiatan lainnya?
            </h3>
            <span className="rounded-full bg-canvas px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-faint">
              {classActivityCount} pengajuan
            </span>
          </div>
          <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
            Cek ketersediaan ruang kelas, labtek, studio, maupun area pelataran di ITERA.
          </p>
        </div>
      </div>
      <div className="relative mt-3 grid grid-cols-2 gap-2 sm:mt-0 sm:flex sm:flex-wrap sm:justify-end">
        {(['GK1', 'GK2', 'E', 'F', 'Labtek', 'Outdoor'] as const).map((building) => (
          <button
            key={building}
            type="button"
            onClick={() => onOpen(building)}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-paper px-3 text-xs font-bold text-ink transition hover:border-brand/25 hover:bg-brand-soft hover:text-brand sm:flex-none"
          >
            {building === 'E' || building === 'F' ? `Gedung ${building}` : building === 'Outdoor' ? 'Pelataran' : building}
            <ArrowRight size={13} weight="bold" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  )
}
