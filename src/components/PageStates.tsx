import {
  ArrowsClockwise,
  GoogleLogo,
  WarningCircle,
} from '@phosphor-icons/react'
import { MainHallSkeleton } from './Skeletons'

interface ErrorStateProps {
  error: string
  sourceUrl: string
  onRetry: () => void
}

export function ErrorState({
  error,
  sourceUrl,
  onRetry,
}: ErrorStateProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <section className="surface-card overflow-hidden">
          <div className="border-b border-line bg-[#fff7f5] px-5 py-7 sm:px-8 sm:py-9">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-danger shadow-sm ring-1 ring-[#f0cbc5]">
              <WarningCircle size={24} weight="bold" aria-hidden="true" />
            </span>
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-danger">
              Koneksi data terputus
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-[-0.04em] text-ink sm:text-3xl">
              Sumber data belum bisa dibaca.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              Halaman tetap aman, tetapi jadwal belum dapat ditampilkan. Periksa akses
              Google Sheet.
            </p>
          </div>

          <div className="space-y-5 px-5 py-6 sm:px-8">
            <div className="rounded-xl border border-[#f0cec9] bg-white px-4 py-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-faint">
                Pesan dari pemuat data
              </p>
              <p className="mt-1.5 text-xs leading-5 text-[#8d3b32]">{error}</p>
            </div>

            {sourceUrl ? (
              <div className="rounded-xl border border-line bg-paper px-4 py-3">
                <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-faint">
                  <GoogleLogo size={13} aria-hidden="true" />
                  Sumber aktif
                </p>
                <p className="mt-1.5 break-all font-mono text-[10px] leading-5 text-muted">
                  {sourceUrl}
                </p>
              </div>
            ) : null}

            <div>
              <p className="text-xs font-bold text-ink">Yang bisa dicek:</p>
              <ul className="mt-2 space-y-2 text-xs leading-5 text-muted">
                {[
                  'Pastikan Sheet sudah dipublikasikan ke web sebagai CSV, atau dibagikan ke “Siapa saja yang memiliki tautan”.',
                  'Gunakan URL ekspor CSV yang benar, bukan halaman Google Sheets biasa.',
                  'Pastikan jaringan tidak memblokir permintaan langsung ke Google.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-dark px-4 text-xs font-bold text-white transition hover:bg-brand-strong sm:flex-none"
              >
                <ArrowsClockwise size={15} weight="bold" aria-hidden="true" />
                Coba lagi
              </button>
            </div>
          </div>
        </section>
        <p className="mt-4 text-center text-[10px] leading-5 text-faint">
          Tidak ada data kegiatan yang dikirim ke server aplikasi. Pemrosesan CSV terjadi
          sepenuhnya di browser.
        </p>
      </div>
    </main>
  )
}

export function LoadingState() {
  return (
    <main
      className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-4 sm:px-6 sm:pt-6 lg:px-8"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Memuat data dari Google Sheets…</span>
      <section className="hero-shell overflow-hidden px-5 py-7 sm:px-8 sm:py-9 lg:px-12 lg:py-11">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
          <div>
            <div className="skeleton h-6 w-52 rounded-full opacity-20" />
            <div className="mt-6 space-y-3">
              <div className="skeleton h-14 w-[min(460px,86%)] rounded-xl opacity-20" />
              <div className="skeleton h-14 w-[min(360px,68%)] rounded-xl opacity-20" />
            </div>
            <div className="mt-5 space-y-2">
              <div className="skeleton h-3 w-[min(520px,94%)] rounded opacity-15" />
              <div className="skeleton h-3 w-[min(390px,72%)] rounded opacity-15" />
            </div>
            <div className="mt-7 h-[64px] w-full rounded-2xl border border-white/10 bg-white/[0.06]" />
            <div className="mt-4 flex gap-2">
              {[1, 2, 3].map((item) => (
                <div key={item} className="skeleton h-8 w-24 rounded-full opacity-15" />
              ))}
            </div>
          </div>
          <div className="hidden h-[250px] rounded-2xl border border-white/10 bg-white/[0.04] lg:block" />
        </div>
      </section>

      <div className="mt-8 flex items-center justify-between">
        <div className="skeleton h-5 w-40 rounded" />
        <div className="skeleton h-5 w-28 rounded" />
      </div>
      <div className="mt-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <MainHallSkeleton key={item} />
        ))}
      </div>
      <div className="mt-8 space-y-3">
        <div className="skeleton h-16 w-full rounded-2xl" />
        <div className="skeleton h-40 w-full rounded-2xl" />
      </div>
    </main>
  )
}
