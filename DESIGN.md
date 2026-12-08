---
name: LolosPTN.AI
description: Kertas Biru, mesin hitung peluang SNBP dan SNBT.
colors:
  biru-kobalt: "#1f45d6"
  biru-tua: "#14289a"
  navy-tinta: "#101a3d"
  kertas: "#ebeef6"
  kanvas: "#dce1ee"
  titik: "#c3cae0"
  garis: "#b9c2dc"
  garis-kontrol: "#5f6b9a"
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
    textColor: "#ffffff"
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
- **Garis**: `line` untuk tepi kartu, `line-strong` (#5f6b9a) untuk tepi kontrol isian (kontras 3:1).
- **Kertas** tidak putih penuh: mode terang sengaja diredupkan agar tidak menyilaukan.
- **Status**: aman (hijau), moderat (kuning tua), spekulatif (bata). Status tidak pernah hanya dibedakan warna.

### Mode gelap

Kertas Biru malam: blok `:root[data-theme="dark"]` di `tokens.css` hanya mengganti warna dan bayangan. Mesin hitung tetap kobalt.

- `fg` untuk teks. Isian navy memakai `ink` + `ink-fg`, karena `fg` menjadi terang di mode gelap.
- `brand` untuk isian. Biru sebagai teks atau penanda memakai `link`.
- Pilihan dari tombol "Mode gelap" di footer disimpan di browser; tanpa pilihan, ikut sistem (`config/themeScript.ts`).

## Typography

- **h1 dan angka besar**: Doto 900. h1 huruf besar. Doto tidak dipakai untuk teks panjang.
- **h2, judul, dan isi**: Kanit.
- **Chat Lolo**: Nunito (`font-chat`). Huruf bulat dan lapang agar balasan panjang enak dibaca di HP. Emoji memakai Noto Color Emoji (`font-emoji`).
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
- **Pemilih prodi** (`Select`, `lib/prodiSearch.ts`): kampus dulu (cari nama atau singkatan), lalu prodi di kampus itu.
- **Placeholder QRIS**: kotak kosong bertuliskan belum dipasang. Tidak boleh ada pola QR palsu.

## Motion

- Menara dan angka bergerak ke nilai baru (`lib/useTween.ts`).
- Tombol chat: biru kobalt dengan maskot dot-matrix yang berkedip; dari `sm` lonjong bertuliskan "Tanya Lolo!", di HP bulat agar tidak menutupi tombol lanjut. Sampai chat dibuka atau sapaan ditutup (`lolosptn:lolo-seen`): melayang, bertanda seru, dan di beranda ada gelembung sapaan.
- Emoji chat melompat atau melambai (👋) tiga kali saat muncul (`.emoji`), lalu diam.
- Latar beranda ala space shooter (`SpaceField`, `lib/spaceField.ts`): kapal dot-matrix menembak kubus isometrik; gelap berlatar bintang, terang berupa tanda plus samar seperti coretan di kertas. Ada tombol jeda; diam saat reduced motion atau di luar layar.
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
