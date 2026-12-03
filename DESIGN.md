---
name: LolosPTN.AI
description: Kertas Biru, mesin hitung peluang SNBP dan SNBT.
colors:
  biru-kobalt: "#1f45d6"
  biru-tua: "#14289a"
  navy-tinta: "#101a3d"
  kertas: "#ffffff"
  kanvas: "#f4f6fb"
  titik: "#d9dfee"
  garis: "#c9d1e6"
  garis-kontrol: "#6b77a6"
  teks-pudar: "#4a5272"
  aman: "#12925a"
  moderat: "#c77700"
  spekulatif: "#c23a22"
  bahaya: "#a8261a"
typography:
  led:
    fontFamily: "Doto, ui-monospace, monospace"
    fontWeight: 900
  display:
    fontFamily: "Kanit, system-ui, sans-serif"
    fontWeight: 800
  body:
    fontFamily: "Kanit, system-ui, sans-serif"
    fontWeight: 400
rounded:
  control: "10px"
  card: "10px"
  device: "28px"
spacing:
  section: "32px"
  card: "20px"
components:
  button-primary:
    backgroundColor: "{colors.biru-kobalt}"
    textColor: "{colors.kertas}"
    rounded: "{rounded.control}"
    height: "44px"
---

# Design System: LolosPTN.AI

## Overview

**Creative North Star: "Kertas Biru"**

Kertas kebiruan berbintik, tinta navy, biru kobalt, dan angka dot-matrix. Pusatnya sebuah mesin hitung: siswa memasukkan skor, lalu membaca peluang sebagai tinggi menara. Beranda dan /paket bersifat membujuk. Kalkulator, hasil, dan paywall bersifat alat kerja: angka harus terbaca lebih dulu daripada hiasan.

Nilai warna, radius, bayangan, dan font hanya ditulis di `src/styles/tokens.css`.

## Colors

- **Biru kobalt** (#1f45d6): aksi utama, tautan, badan mesin hitung, tab terpilih.
- **Navy** (#101a3d): teks, cincin fokus, pita nama PTN, tombol di dalam mesin hitung.
- **Garis**: `line` untuk tepi kartu, `line-strong` (#6b77a6) untuk tepi kontrol isian (kontras 3:1).
- **Status**: aman (hijau), moderat (kuning tua), spekulatif (bata). Status tidak pernah hanya dibedakan warna.

## Typography

- **h1 dan angka besar**: Doto 900. h1 huruf besar. Doto tidak dipakai untuk teks panjang.
- **h2, judul, dan isi**: Kanit.
- Angka ditulis dengan format Indonesia (`src/lib/format.ts`), `tabular-nums`.

## Layout

- Kontainer `max-w-6xl`. Beranda dua kolom dari `lg` (mesin hitung, lalu contoh menara).
- Kalkulator satu langkah per layar (`max-w-xl`); hasil `max-w-6xl` dengan panel premium di samping pada `lg`.
- SNBT: jalur, nilai, prodi, hasil. SNBP: jalur, syarat, nilai, prestasi, prodi, hasil. Langkah disimpan di `?langkah=`.
- Di HP, tombol lanjut lebih sempit di kanan agar tombol chat tidak menutupinya. Lebar minimum yang diuji: 320px.

## Elevation & Depth

Kartu datar dengan garis 2px. Aksi utama dan mesin hitung punya bayangan padat `--shadow-cta`. `--shadow-popover` untuk popover dan modal.

## Shapes

Radius 10px untuk kartu dan kontrol, 28px untuk badan mesin hitung, bulat penuh untuk badge, chip, dan tombol chat.

## Components

- **Mesin hitung** (`ScoreScreen`, `Keypad`): layar isian dengan tombol −5/+5. Keypad hanya dari `md`; di HP memakai keyboard bawaan.
- **Menara peluang** (`Tower`): SVG isometrik. Tinggi = peluang, garis putus = ambang 50 dan 75, kurung = rentang. `aria-hidden`; angkanya ada sebagai teks di luar.
- **Pencarian prodi** (`Select`, `lib/prodiSearch.ts`): satu pencarian atas nama prodi, kampus, dan singkatan.
- **Placeholder QRIS**: kotak kosong bertuliskan belum dipasang. Tidak boleh ada pola QR palsu.

## Motion

- Menara dan angka bergerak ke nilai baru (`lib/useTween.ts`).
- Kubus hiasan `.bob` naik turun empat kali lalu diam.
- Beranda dan /paket: GSAP + Lenis (`lib/pageMotion.ts`), efek `rise`, `stamp`, `mark`.
- Dengan reduced motion: durasi CSS dinolkan di `tokens.css`, `useTween` langsung ke nilai akhir, `pageMotion` tidak membuat tween maupun Lenis.

## Do's and Don'ts

- Do: tampilkan angka dari hasil hitung nyata.
- Do: sebut bahwa Ringkasan Strategi disusun otomatis, bukan oleh AI.
- Don't: tampilkan rumus di hero.
- Don't: catatan kecil abu-abu di bawah tombol utama.
- Don't: gabungan hitam, emas, dan lampu (mirip situs judi).
- Don't: tulis hex di komponen.
