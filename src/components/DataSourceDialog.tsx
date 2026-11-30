import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowSquareOut,
  CheckCircle,
  Database,
  GoogleLogo,
  Info,
  WarningCircle,
} from '@phosphor-icons/react'
import type { ParsedSheet } from '../types'
import { formatNumber } from '../lib/dates'
import { FIELD_LABELS } from '../lib/sheetParser'
import { isLikelyCsvSource, toCsvUrl } from '../lib/sheetUrl'
import { Dialog } from './Dialog'

interface DataSourceDialogProps {
  open: boolean
  currentSource: string
  parsed: ParsedSheet | null
  onClose: () => void
  onSave: (url: string) => boolean
  onUseDemo: () => void
}

export function DataSourceDialog({
  open,
  currentSource,
  parsed,
  onClose,
  onSave,
  onUseDemo,
}: DataSourceDialogProps) {
  const [input, setInput] = useState(currentSource)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setInput(currentSource)
      setError(null)
    }
  }, [currentSource, open])

  const derivedUrl = input.trim() ? toCsvUrl(input) : ''
  const showDerived = Boolean(
    input.trim() &&
      derivedUrl !== input.trim() &&
      /docs\.google\.com|sheets\.google\.com/i.test(input),
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) {
      setError('Masukkan URL CSV atau tautan Google Sheets terlebih dahulu.')
      return
    }
    if (!isLikelyCsvSource(trimmed)) {
      setError('URL harus diawali http:// atau https:// dan mengarah ke file yang valid.')
      return
    }
    const saved = onSave(trimmed)
    if (!saved) {
      setError('URL tidak bisa diproses. Periksa kembali format tautannya.')
      return
    }
    setError(null)
    onClose()
  }

  function handleUseDemo() {
    onUseDemo()
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Hubungkan sumber data"
      eyebrow="Pengaturan data"
      description="Data dibaca langsung di browser dari ekspor CSV Google Sheets. Tidak ada backend, API key, atau database."
    >
      <div className="space-y-5">
        <div
          className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${
            currentSource
              ? 'border-[#bae6f5] bg-success-soft/60'
              : 'border-[#e8d8a8] bg-[#fff9e8]'
          }`}
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              currentSource ? 'bg-white text-success' : 'bg-warning-soft text-warning'
            }`}
          >
            {currentSource ? (
              <CheckCircle size={18} weight="bold" aria-hidden="true" />
            ) : (
              <Info size={18} weight="bold" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink">
              {currentSource ? 'Sumber live tersimpan' : 'Belum ada sumber live'}
            </p>
            <p className="mt-0.5 break-all text-[11px] leading-5 text-muted">
              {currentSource
                ? currentSource
                : 'Saat ini aplikasi menampilkan data contoh. Tempel URL CSV resmi di bawah untuk menggantinya.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div>
            <label
              htmlFor="sheet-url"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.13em] text-faint"
            >
              URL CSV Google Sheets
            </label>
            <div className="relative">
              <GoogleLogo
                size={18}
                weight="bold"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint"
                aria-hidden="true"
              />
              <input
                id="sheet-url"
                data-autofocus="true"
                type="url"
                value={input}
                onChange={(event) => {
                  setInput(event.target.value)
                  setError(null)
                }}
                placeholder="https://docs.google.com/spreadsheets/d/e/.../pub?output=csv"
                className="min-h-12 w-full rounded-xl border border-line bg-paper py-3 pl-10 pr-3 text-sm text-ink outline-none transition placeholder:text-faint focus:border-brand focus:bg-white focus:shadow-[0_0_0_3px_rgba(2,132,199,0.12)]"
                spellCheck={false}
                autoComplete="url"
              />
            </div>
            {error ? (
              <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-danger">
                <WarningCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            ) : null}
            {showDerived ? (
              <div className="mt-2 rounded-lg border border-line bg-canvas/70 px-3 py-2">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-faint">
                  URL CSV yang akan digunakan
                </p>
                <p className="mt-1 break-all font-mono text-[10px] leading-4 text-muted">
                  {derivedUrl}
                </p>
              </div>
            ) : null}
            <p className="mt-2 text-[11px] leading-5 text-muted">
              Boleh tempel tautan <span className="font-semibold">/edit</span> biasa dari
              Google Sheets—aplikasi akan mengubahnya menjadi URL ekspor CSV. Sheet tetap
              harus dapat diakses publik.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleUseDemo}
              className="inline-flex min-h-10 items-center justify-center rounded-xl px-3 text-xs font-bold text-muted transition hover:bg-canvas hover:text-ink"
            >
              Gunakan data contoh
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-line bg-white px-4 text-xs font-bold text-ink transition hover:border-line-strong sm:flex-none"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-dark px-4 text-xs font-bold text-white transition hover:bg-brand-strong sm:flex-none"
              >
                Simpan & muat data
              </button>
            </div>
          </div>
        </form>

        {currentSource && parsed ? (
          <section className="rounded-2xl border border-line bg-paper p-4" aria-label="Ringkasan data terakhir">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-2 text-xs font-bold text-ink">
                <Database size={15} className="text-brand" aria-hidden="true" />
                Hasil pembacaan terakhir
              </p>
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-faint">
                Format tanggal: {parsed.dateFormat === 'DMY' ? 'DD/MM/YYYY' : 'MM/DD/YYYY'}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-white">
              {[
                { label: 'Baris', value: formatNumber(parsed.totalRows) },
                { label: 'Kegiatan', value: formatNumber(parsed.activities.length) },
                { label: 'Dilewati', value: formatNumber(parsed.skippedRows) },
              ].map((item) => (
                <div key={item.label} className="px-2 py-2.5 text-center">
                  <p className="text-base font-extrabold tracking-tight text-ink">
                    {item.value}
                  </p>
                  <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-faint">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
            {parsed.parseWarnings.length > 0 || parsed.missingColumns.length > 0 ? (
              <details className="mt-3 text-[11px] text-muted">
                <summary className="cursor-pointer select-none font-bold text-warning">
                  {parsed.missingColumns.length > 0
                    ? `${parsed.missingColumns.length} kolom tidak ditemukan`
                    : 'Catatan pembacaan data'}
                </summary>
                <ul className="mt-2 space-y-1.5 pl-4">
                  {parsed.missingColumns.map((field) => (
                    <li key={field} className="list-disc">
                      Kolom {FIELD_LABELS[field]} tidak ditemukan.
                    </li>
                  ))}
                  {parsed.parseWarnings.map((warning) => (
                    <li key={warning} className="list-disc">
                      {warning}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
          </section>
        ) : null}

        <section className="rounded-2xl border border-line bg-paper p-4">
          <h3 className="text-xs font-bold text-ink">Cara mendapatkan URL</h3>
          <ol className="mt-2.5 space-y-2.5 text-[11px] leading-5 text-muted">
            <li className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[9px] font-bold text-brand ring-1 ring-line">
                1
              </span>
              <span>
                Di Google Sheets, buka <strong className="text-ink-soft">File → Bagikan → Publikasikan ke web</strong>.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[9px] font-bold text-brand ring-1 ring-line">
                2
              </span>
              <span>
                Pilih sheet yang dipakai, ubah format menjadi <strong className="text-ink-soft">CSV</strong>, lalu klik Publikasikan dan salin tautannya.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[9px] font-bold text-brand ring-1 ring-line">
                3
              </span>
              <span>
                Tempel tautan tersebut di kolom atas. Jika memakai akses “Siapa saja yang memiliki tautan”, tautan biasa juga bisa dikonversi otomatis.
              </span>
            </li>
          </ol>
          <a
            href="https://support.google.com/docs/answer/183965?hl=id"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-brand hover:underline"
          >
            Panduan publikasi Google Sheets
            <ArrowSquareOut size={12} weight="bold" aria-hidden="true" />
          </a>
        </section>

        <details className="group rounded-2xl border border-line bg-white p-4 text-xs text-muted">
          <summary className="cursor-pointer select-none font-bold text-ink">
            Opsi deployment: atur lewat environment variable
          </summary>
          <p className="mt-2 leading-5">
            Untuk menjadikan sumber data sebagai bawaan aplikasi, tambahkan baris berikut
            pada file <code className="rounded bg-canvas px-1 py-0.5 font-mono text-[10px]">.env</code>{' '}
            lalu build ulang:
          </p>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-brand-dark p-3 font-mono text-[10px] leading-5 text-lime">
{`VITE_SHEET_CSV_URL=https://docs.google.com/spreadsheets/d/e/.../pub?output=csv`}
          </pre>
          <p className="mt-2 text-[10px] leading-4 text-faint">
            URL yang disimpan lewat dialog ini akan diutamakan pada browser tersebut.
          </p>
        </details>
      </div>
    </Dialog>
  )
}
