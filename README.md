<p align="center">
  <img src="public/favicon.svg" alt="Logo Ruang ITERA" width="72" height="72" />
</p>

# Ruang ITERA

Aplikasi web ringan untuk mengecek ketersediaan aula dan ruang kelas di Institut Teknologi Sumatera (ITERA). Data perizinan Sarpras dibaca langsung dari ekspor CSV Google Sheets di browser — tanpa backend, API key, atau database.

Demo: buka aplikasi dan data contoh akan langsung tampil.

## Fitur

- **Empat aula utama** — Aula C, E, F, dan GKU 1 dengan status terisi, menunggu ACC, atau tersedia.
- **Cek ruang kelas GK1 & GK2** — cari nomor ruang tertentu atau lihat semua ruang yang muncul dalam pengajuan.
- **Filter tanggal** — semua kegiatan yang aktif pada tanggal terpilih, termasuk kegiatan multi-hari.
- **Pencarian bahasa alami** — misalnya `besok aula e`, `13/01/2026 seminar`, `kelas gk2`, atau `lusa lapangan`.
- **Filter manual** — kategori lokasi dan kata kunci, lengkap dengan chip pencarian cepat.
- **Data live** — refresh manual, auto-refresh tiap 5 menit, dan label “Terakhir diperbarui” dalam WIB.
- **Tahan gangguan** — data terakhir tetap ditampilkan bila refresh gagal; pesan kesalahan menjelaskan penyebabnya.
- **Mobile-first** — layout responsif, dialog dapat digulir, dan tidak ada overflow horizontal pada layar kecil.

## Menjalankan

Butuh Node.js 20.19+ atau 22.12+.

```bash
npm install
npm run dev
```

Perintah lain:

```bash
npm test        # unit test parser, tanggal, pencarian, dan URL
npm run build   # cek TypeScript + build produksi ke dist/
npm run preview # pratinjau hasil build
```

## Menghubungkan Google Sheets

1. Di Google Sheets, buka **File → Bagikan → Publikasikan ke web**.
2. Pilih sheet yang dipakai, ubah format menjadi **CSV**, lalu publikasikan dan salin tautannya.
3. Buka ikon pengaturan di header aplikasi, tempel tautan, lalu klik **Simpan & muat data**.

Aplikasi juga menerima tautan `/edit` biasa dan mengubahnya menjadi URL ekspor CSV. Sheet harus dapat diakses publik; tautan yang hanya bisa dibuka akun tertentu akan gagal karena browser tidak mengirim kredensial Google.

Untuk menjadikan sumber data sebagai bawaan deployment, salin `.env.example` menjadi `.env` dan isi:

```env
VITE_SHEET_CSV_URL=https://docs.google.com/spreadsheets/d/e/.../pub?output=csv
```

URL yang disimpan lewat dialog pengaturan diutamakan pada browser tersebut. Tombol **Gunakan data contoh** menghapus sumber tersimpan dan kembali ke dataset demo.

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
- Data disimpan di memori browser; tidak ada cache server. Refresh otomatis berjalan hanya saat tab terlihat.
- Dataset demo disediakan untuk mencoba antarmuka dan bukan data perizinan resmi.

## Struktur

```text
src/
  components/   antarmuka, kartu, filter, dialog
  data/         aula utama dan dataset demo
  hooks/        pengambilan data, auto-refresh, localStorage
  lib/          parser CSV, tanggal, pencarian, aturan ruang, URL sheet
  App.tsx       komposisi halaman dan perhitungan status
public/         aset statis
```

Tidak ada dependensi runtime di luar React, PapaParse, Phosphor Icons, dan font Plus Jakarta Sans.
