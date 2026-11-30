<div align="center">

<img src="public/favicon.svg" alt="Logo Ruang ITERA" width="96" height="96" />

<h1>Ruang ITERA</h1>

<p>Aplikasi web ringan dan real-time untuk mengecek ketersediaan aula, ruang kelas, labtek, dan pelataran di Institut Teknologi Sumatera (ITERA).</p>

<p>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7.0-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=0D1117" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8.4-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Live Google Sheets" src="https://img.shields.io/badge/Google_Sheets-Live-34A853?style=flat-square&logo=googlesheets&logoColor=white" />
</p>

</div>

## Features

- **6 Aula Utama** — Aula Gedung C, E, F, GKU 1, GKU 2, dan GSG, lengkap dengan status terisi, menunggu ACC, atau tersedia pada tanggal terpilih.
- **Smart Search bahasa alami** — tulis kebutuhan seperti `besok aula e`, `kelas gk2 hari ini`, `lusa labtek`, atau `13/01/2026 seminar`. Aplikasi mengenali tanggal, kategori lokasi, dan kata kunci dari kalimat biasa.
- **Cek Ruangan per Gedung** — pilih GK1, GK2, Gedung E, Gedung F, Labtek, atau Pelataran & Outdoor, lalu cari nomor ruang tertentu atau lihat semua ruang yang muncul dalam pengajuan.
- **Filter manual** — tanggal, kategori lokasi (aula, kelas, labtek, outdoor), dan kata kunci, lengkap dengan chip pencarian cepat.
- **Sinkronisasi Live CSV Google Sheets** — data perizinan Sarpras dibaca langsung dari ekspor CSV publik di browser, dengan auto-refresh tiap 5 menit dan tombol refresh manual.
- **Tahan gangguan** — data terakhir tetap ditampilkan bila refresh gagal, disertai pesan kesalahan yang menjelaskan penyebabnya.
- **Mobile-first** — layout responsif, dialog dapat digulir, dan tidak ada overflow horizontal pada layar kecil.

## Cara Menjalankan

Butuh Node.js 20.19+ atau 22.12+.

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite, biasanya `http://localhost:5173`.

Perintah lain:

```bash
npm test        # unit test parser, tanggal, pencarian, dan URL
npm run build   # cek TypeScript + build produksi ke dist/
npm run preview # pratinjau hasil build
```

Aplikasi langsung memakai sumber CSV bawaan. Untuk mengganti sumber data, salin `.env.example` menjadi `.env` lalu isi:

```env
VITE_SHEET_CSV_URL=https://docs.google.com/spreadsheets/d/e/.../pub?output=csv
```

Nilai environment ditanam saat build, jadi jalankan ulang `npm run dev` atau `npm run build` setelah mengubahnya.

## Sumber Data

Data perizinan Sarpras dibaca dari **ekspor CSV publik Google Sheets** langsung di browser — tanpa backend, API key, atau database. Sumber bawaan sudah tertanam di `src/hooks/useSheetData.ts`.

Untuk memakai sheet sendiri:

1. Di Google Sheets, buka **File → Bagikan → Publikasikan ke web**.
2. Pilih sheet yang dipakai, ubah format menjadi **CSV**, lalu publikasikan dan salin tautannya.
3. Isi `VITE_SHEET_CSV_URL` di `.env` atau di dashboard deployment, lalu build ulang aplikasi.

Aplikasi juga menerima tautan `/edit` biasa dan mengubahnya menjadi URL ekspor CSV. Sheet harus dapat diakses publik; tautan yang hanya bisa dibuka akun tertentu akan gagal karena browser tidak mengirim kredensial Google.

Data disinkronkan otomatis setiap 5 menit saat tab terlihat, dan bisa diperbarui manual lewat tombol refresh di header.

## Format spreadsheet

Parser mencari baris header dalam 30 baris pertama dan mencocokkan nama kolom secara parsial serta tidak peka huruf besar/kecil. Kolom yang dikenali:

| Kolom | Wajib | Keterangan |
| --- | --- | --- |
| Tanggal Mulai Kegiatan | Ya | ISO, `DD/MM/YYYY`, `MM/DD/YYYY`, nama bulan, atau serial spreadsheet |
| Tanggal Berakhir Kegiatan | Tidak | Jika kosong, dianggap sama dengan tanggal mulai |
| Jenis Perizinan | Tidak | Ditampilkan di kartu kegiatan |
| Judul Kegiatan | Tidak* | Minimal salah satu dari judul, lokasi, ruangan disetujui, penyelenggara, atau jenis perizinan harus ada |
| Lokasi Kegiatan | Tidak* | Termasuk dalam pencocokan ruang |
| Penyelenggara Kegiatan | Tidak* | |
| Penanggung Jawab Kegiatan | Tidak | |
| Jumlah Peserta | Tidak | |
| Pukul (Kegiatan Dimulai) | Tidak | `08.00`, `08:00`, atau `8:00 AM` |
| Pukul (Kegiatan Berakhir) | Tidak | |
| Persetujuan Sarpras | Tidak | Kosong = menunggu; teks penolakan = tidak disetujui |
| Ruangan Yang Disetujui | Tidak | Termasuk dalam pencocokan ruang |
| Catatan | Tidak | Termasuk dalam pencocokan ruang |

\* Baris dengan seluruh kolom identitas kosong akan dilewati dan dihitung di ringkasan pembacaan.

Format tanggal numerik disimpulkan dari nilai yang tidak ambigu di seluruh sheet. Bila satu sheet mencampur `13/01/2026` dan `01/13/2026`, tiap baris tetap dibaca dengan urutan yang memungkinkan. Nilai ambigu seperti `01/12/2026` mengikuti format dominan sheet (default `DD/MM/YYYY`).

## Aturan status

- **Terisi (merah)** — ada pengajuan yang disetujui Sarpras dan aktif pada tanggal terpilih.
- **Menunggu ACC (kuning)** — belum ada yang disetujui, tetapi ada pengajuan yang masih menunggu.
- **Tersedia (hijau)** — tidak ada pengajuan aktif, atau semua pengajuan aktif sudah ditolak.

Untuk aula, pencocokan memakai gabungan **Lokasi Kegiatan + Ruangan Yang Disetujui + Catatan**. Frasa dicocokkan pada batas kata, sehingga “Aula C Lantai 1” cocok dengan Aula C tetapi “Aula Ceria” tidak. Tanggal mulai dan berakhir bersifat inklusif.

## Deployment

Hasil `npm run build` adalah situs statis di `dist/` dengan base relatif, jadi dapat dipasang di subpath.

- **Vercel** — impor repositori; Vercel mendeteksi Vite. Build command `npm run build`, output `dist`.
- **Netlify** — hubungkan repositori dengan build command `npm run build` dan publish directory `dist`, atau drag-and-drop folder `dist`.
- **GitHub Pages** — build lalu publikasikan isi `dist/` ke branch `gh-pages`. Base relatif sudah mendukung URL project page seperti `username.github.io/nama-repo/`.

Jika memakai environment variable, set `VITE_SHEET_CSV_URL` di dashboard deployment sebelum build. Vite menanam nilainya saat build, bukan saat runtime.

## Batasan

- Google Sheets harus publik dan mengizinkan CORS. Pesan kesalahan akan muncul bila respons berupa HTML, ditolak, atau tidak dapat dijangkau.
- Jadwal kuliah rutin dan penggunaan internal tanpa pengajuan **tidak** tercatat, sehingga status “tersedia” bukan jaminan ruang kosong. Selalu konfirmasi ke Sarpras.
- Status dihitung per tanggal, bukan per jam. Beberapa kegiatan dalam satu hari tetap ditampilkan sebagai satu status ruang.
- Data diproses di memori browser; tidak ada cache server. Refresh otomatis berjalan hanya saat tab terlihat.

## Struktur

```text
src/
  components/   antarmuka, kartu, filter, dialog
  data/         aula utama dan dataset demo
  hooks/        pengambilan data dan auto-refresh
  lib/          parser CSV, tanggal, pencarian, aturan ruang, URL sheet
  App.tsx       komposisi halaman dan perhitungan status
public/         aset statis
```

Tidak ada dependensi runtime di luar React, PapaParse, Phosphor Icons, dan font Plus Jakarta Sans.
