import {
  CheckCircle,
  ClockCountdown,
  DoorOpen,
  Info,
  XCircle,
} from '@phosphor-icons/react'
import { StatusBadge } from './StatusBadge'

const GUIDE = [
  {
    status: 'available' as const,
    title: 'Tersedia',
    description:
      'Belum ada pengajuan aktif, atau semua pengajuan pada ruang tersebut ditolak/revisi.',
    icon: CheckCircle,
  },
  {
    status: 'pending' as const,
    title: 'Menunggu ACC',
    description:
      'Sudah ada pengajuan di tanggal tersebut, tetapi persetujuan Sarpras belum final.',
    icon: ClockCountdown,
  },
  {
    status: 'occupied' as const,
    title: 'Terisi',
    description:
      'Minimal satu pengajuan sudah disetujui Sarpras dan mengunci ruang pada tanggal itu.',
    icon: XCircle,
  },
]

export function GuideSection() {
  return (
    <section
      id="panduan"
      aria-labelledby="guide-title"
      className="mt-10 rounded-[1.5rem] border border-line bg-[#eaf0e6] px-5 py-6 sm:px-7 sm:py-7"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand">
            Panduan singkat
          </p>
          <h2
            id="guide-title"
            className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-ink"
          >
            Cara membaca status
          </h2>
        </div>
        <p className="max-w-lg text-xs leading-5 text-muted lg:text-right">
          Status dihitung per tanggal, bukan per jam. Catatan Sarpras juga dibaca untuk
          menemukan ruangan pengganti.
        </p>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {GUIDE.map((item) => {
          const Icon = item.icon
          return (
            <article
              key={item.title}
              className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-[0_12px_28px_-26px_rgba(19,32,25,0.4)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-muted shadow-sm">
                  <Icon size={17} weight="bold" aria-hidden="true" />
                </span>
                <StatusBadge status={item.status} />
              </div>
              <h3 className="mt-3 text-sm font-bold text-ink">{item.title}</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted">{item.description}</p>
            </article>
          )
        })}
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-white/70 bg-white/50 px-3.5 py-3">
        <Info size={15} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
        <p className="text-[10px] leading-5 text-muted">
          Untuk kegiatan yang disetujui, lokasi awal, ruangan yang disetujui, dan catatan
          Sarpras semuanya diperiksa. Ini penting saat kegiatan dipindahkan ke ruang lain.
          Data ini bukan pengganti persetujuan resmi Sarpras.
        </p>
      </div>
    </section>
  )
}

interface FooterProps {
  sourceUrl: string
  mode: 'demo' | 'live'
}

export function Footer({ sourceUrl, mode }: FooterProps) {
  return (
    <footer className="mt-10 border-t border-line/90 pb-12 pt-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-dark text-lime">
            <DoorOpen size={17} weight="bold" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-extrabold tracking-[-0.03em] text-ink">
              Ruang <span className="text-brand">ITERA</span>
            </p>
            <p className="mt-1 max-w-md text-[10px] leading-5 text-muted">
              Alat bantu pengecekan ruang dari data perizinan Sarpras. Proyek independen,
              bukan situs resmi ITERA. Selalu konfirmasi ketersediaan ke pengelola gedung.
            </p>
            <p className="mt-2 text-[10px] font-semibold text-faint">
              Dibuat oleh{' '}
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-brand-strong underline-offset-2 transition hover:text-brand hover:underline"
              >
                Xorions
              </a>
            </p>
          </div>
        </div>
        <div className="text-[10px] leading-5 text-faint sm:text-right">
          <p className="font-semibold text-muted">
            {mode === 'demo'
              ? 'Mode contoh · data ilustrasi'
              : 'Sumber: Google Sheets · live'}
          </p>
          <p className="mt-0.5">
            Seluruh data diproses di browser. Tanpa login, backend, atau database.
          </p>
          {sourceUrl ? (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-block max-w-full break-words font-semibold text-brand-strong underline-offset-2 transition hover:text-brand hover:underline"
            >
              Lihat Spreadsheet Sarpras ↗
            </a>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
