# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Siswa kelas 12 dan gap year yang mengincar PTN di Jawa Timur lewat SNBP atau SNBT. Pemakaian utama di HP: mengisi skor UTBK atau nilai rapor, memilih sampai dua prodi, lalu membaca hasil. Desktop dipakai untuk demo pitch dan harus tetap rapi.

## Product Purpose

Alat bantu keputusan: memperkirakan peluang diterima untuk pilihan prodi dan menunjukkan alternatif yang lebih realistis. Prinsipnya tidak menjual harapan lolos. MVP dianggap berhasil jika perkiraan konsisten dengan data historis dan laporan anonim, dan ada siswa yang mau membayar kode akses (Rp5.000 sampai Rp20.000).

## Positioning

Angka peluang dihitung deterministik dari rasio daya tampung dan peminat SNPMB (tertimbang 50/30/20), dengan rumus dan batasannya dibuka. Cakupannya khusus 17 PTN dan 740 prodi di Jawa Timur.

## Operating Context

- Gratis tanpa login: peluang, rentang sensitivitas, target skor 75% (SNBT), tren peminat, ringkasan otomatis, 3 alternatif prodi.
- Berbayar lewat kode akses: tabel sampai 10 alternatif, target 60/75/90%, simulator susunan pilihan, dan ringkasan strategi sesuai jatah paket.
- Pembelian manual: kode dikirim admin lewat WhatsApp setelah pembayaran dicek.
- Chatbox "Lolo" menjawab FAQ, memakai Gemini untuk pertanyaan di luar FAQ, dan mengarahkan kendala ke admin WhatsApp.

## Capabilities and Constraints

- Halaman: `/`, `/kalkulator`, `/paket`, `/syarat`.
- Teks tidak boleh menyebut "Beta" atau "AI gratis".
- Gambar QRIS asli belum ada. Hanya placeholder.
- Narasi strategi berbayar (`/api/analyze`) disusun dari template (`src/lib/fallback.ts`), bukan AI. AI hanya dipakai di chatbox. Teks tidak boleh mengklaim sebaliknya.
- Model SNBP belum terkalibrasi. Tidak ada klaim akurasi individual.
- Tidak boleh diubah: `src/lib/prediction.ts`, `src/lib/access.ts`, `src/lib/redis.ts`, `src/app/api/`, semua angka dan rumus.
- Tanpa dependency baru tanpa persetujuan.

## Brand Commitments

- Nama: LolosPTN.AI. Asisten chat bernama Lolo, bersikap ramah.
- Bahasa Indonesia.
- Desain visual sebelumnya tidak mengikat (pemilik: "abaikan desain sebelumnya").

## Evidence on Hand

- Data historis publik SNPMB: `data/index.json`, `public/data/ptn/*.json` (daya tampung dan peminat per tahun).
- Tidak ada testimoni, jumlah pengguna, mitra, atau bukti akurasi. Jangan dibuat-buat.
- Tidak ada foto atau ilustrasi milik produk.

## Product Principles

- Jujur soal ketidakpastian: angka selalu disertai rentang dan batasannya.
- Hasil harus terbaca sekali lihat di HP.
- Bagian gratis berguna tanpa membayar.
- Tidak meminta data identitas.
- Netral: mitra tidak memengaruhi angka atau urutan.

## Accessibility & Inclusion

Keterbacaan di layar HP kecil, navigasi keyboard, kontras WCAG AA, dan dukungan `prefers-reduced-motion`. Sebagian besar pengguna di bawah 18 tahun.
